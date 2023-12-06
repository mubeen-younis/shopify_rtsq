<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\CustomClasses\Cache\RequestCache;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LocationGroups\ProductLocation;
use App\CustomClasses\PalletPackaging\PalletPackaging;
use App\CustomClasses\Smarty\CheckAddress;
use App\CustomClasses\Webhooks\Webhooks;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\AddonTransactions;
use App\Models\Billing;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\PackagingDetail;
use App\Models\ResidentialSettings;
use App\Models\ShippingRule;
use App\Models\Store;
use App\Models\StoreAddons;
use App\Models\StoreQuoteRequest;
use App\StoreDateTime;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class QuoteController extends Controller
{
    public $shop;
    public $shopId;
    public $items = [];
    public $currency = 'USD';

    public $destination = [];
    public $originWithItems = [];
    public $isDestinationPoBox = false;
    public $noRatesIfAdrPoBox = false;
    public $installedAddons = [];
    public $requestPayload;
    public $installedProviders;

    public $quotesRequest = [];
    public $quotesResponse = [];
    public $finalRatesResponse = [];

    public $isDestResidential = false;
    public $autoResidential = false;
    public $residentialSettings = [];

    public $isInstoreEnabled = false;
    public $isLocDelEnabled = false;
    public $inStoreRates = [];
    public $locDelRates = [];
    public $suppressRates = false;
    /* For Small package*/
    public $itemsPackaging = [];
    public $packagingEnabled = false;

    /* For LTL Pallets*/
    public $itemsPalletPackaging = [];
    public $palletPackagingEnabled = false;


    public $isBothLtlAndSmallShipment = false;
    public $storeRequestId = null;
    public $storeDateTime = null;
    public $shippingOriginIdsAndType = [];

    public $shippingRulesFiltersDetail = [];
    public $shippingRulesByType = [];


    /**
     * @param Request $request
     * @return array|\Illuminate\Http\JsonResponse
     */
    public function getQuote(Request $request)
    {
        Log::info('Quote Request Payload' . jsonEncode($request->all()));
        $this->requestPayload = $request->all();
        $this->shop = $this->requestPayload['shop'];
        $this->shopId = Store::getStoreIdFromShop($this->shop);
        $this->currency = $this->requestPayload['rate']['currency'] ?? 'USD';
        Log::info('Quoting request currency ' . $this->currency);

        // If No Store Found
        if (blank($this->shopId)) {
            Log::info('No Shop Found');
            return [];
        }

        // Added for dev check condition
        if (!isset($request->dev)) {
            $getResponseFromCache = RequestCache::cachedResponse($this->requestPayload, $this->shopId);
            if (!blank($getResponseFromCache)) {
                Log::info('Returned response from Cache' . jsonEncode($getResponseFromCache));
                return response()->json($getResponseFromCache);
            }
        }


        // Getting Destination from payload
        $this->destination = $this->requestPayload['rate']['destination'] ?? [];
        $this->items = $this->convertItemsPriceToDols($this->requestPayload['rate']['items'] ?? []);
        // Settings Store Request Id From DB
        $this->setStoreRequestId();
        // Setting Store Date and Time for cutoff and shipment offset days functionality
        $this->setStoreDateTime();

        // Getting Installed Providers and there Quote Settings and Connection Settings
        $this->installedProviders = optional(InstalledProviders::getStoreInstalledProvidersById($this->shopId))->toArray();
        // If No Provider Found
        if (blank($this->installedProviders)) {
            Log::info('No installed Providers Found');
            return [];
        }

        // Setting address residential flag and residential settings
        $this->setAddressResidentialSettingsAndResFlag($this->installedProviders);
        $this->isDestinationPoBox = $this->destinationIsPOBox();
        // Setting Location Groups and Hazardous shipment
        $this->setItemsLocationGroupsAndHazFlag();

        if (blank($this->originWithItems)) {
            Log::info('Empty origin and items array: ' . $this->shopId);
            return [];
        }


        $this->shippingOriginIdsAndType = ProvidersHelperTrait::setOriginIdsAndTypes($this->originWithItems);

        // Setting Instore And Local Delivery Details
        $this->setInstoreAndLocDelDet();
        if ($this->suppressRates && !empty($this->locDelRates)) {
            Log::info('Suppressed Rates : ' . $this->shopId);
            return $this->suppressedRates();
        }

        // Shipping Rules implementation
        $this->setShippingRulesSettings();

        if (!empty($this->shippingRulesByType['hidemethods'])) {
            Log::info('Hiding method because of filters fall for hide method rule ' . jsonEncode($this->shippingRulesFiltersDetail));
            return [];
        }

        if (!empty($this->shippingRulesByType['suppressRates']['cart']) &&
            !empty($this->shippingRulesByType['overriderates']['cart'])) {

            $rates = array_merge($this->inStoreRates, $this->locDelRates,
                ShippingRule::convertCartOverideRatesToCents($this->shippingRulesByType['overriderates']['cart']));
            return response()->json(['rates' => $rates]);
        }
        //------------------------///


        /*Charge Transactions
          Usage Base Charge From SHopify
          Will Process All Pending transactions of yesterday
               */
        $this->processStorePendingTransactions();
        /*Pacakging From 3d Bin
        Sets Packaging If SBs is ENabled and small Carrier is Enabled
        */
        $this->setItemsPackaging();

        if ($this->returnOnPackagingError()) {
            return [];
        }

        // Setting all carriers request for Ws
        $this->setProvidersRequest();
        // Getting All Carrieir Request Response From WS
        $this->getQuotesFromWs();
        // Applying Quote Settings and getting responses
        $this->setFinalRatesResponse();

        Log::info('Final rates response ' . jsonEncode($this->finalRatesResponse));
        // Logging Response
        $this->logQuotesResponse();
        return response()->json($this->finalRatesResponse);
    }


    /**
     * It converts the price of each item in an array of items from cents to dollars.
     *
     * @param items array of items
     *
     * @return The items array with the price converted to dollars.
     */
    public function convertItemsPriceToDols($items)
    {
        foreach ($items as $key => $item) {
            $items[$key]['price'] = convertCentsToDols($item['price']);
        }

        return $items;
    }


    /**
     * Will Set Location Groups and Hazmat Detail
     */
    public function setItemsLocationGroupsAndHazFlag()
    {
        $locationGroupsAndHaz = ProductLocation::groupProductsLocation(getObjectData($this, []));
        $this->originWithItems = $locationGroupsAndHaz;
        $this->setIsBothLtlAndSmallShipment();
    }


    public function setShippingRulesSettings()
    {
        foreach ($this->originWithItems as $locID => $itemDetails) {
            $this->shippingRulesFiltersDetail['shipment'][$locID] = ShippingRule::shippingRulesShipmentDetail($itemDetails['items']);
        }
        $this->shippingRulesFiltersDetail['cart'] = ShippingRule::shippingRulesCartDetail($this->shippingRulesFiltersDetail['shipment']);

        $this->shippingRulesByType = ShippingRule::groupShippingRulesByType($this->shippingRulesFiltersDetail, $this->originWithItems, $this->shopId);


    }


    /**
     * Sets Packaging Flag And Items Packaging
     */
    public function setItemsPackaging()
    {
        // Checks for sbs packaging enabled
        $this->setPackagingEnabled();
        if ($this->packagingEnabled) {
            $this->itemsPackaging = (new Boxing())->getItemsPackaging(getObjectData($this, []));
        }
        // Checks for pallet packaging enabled
        $this->setPalletPackagingEnabled();
        if ($this->palletPackagingEnabled) {
            $this->itemsPalletPackaging = (new PalletPackaging())->getItemsPackaging(getObjectData($this, []));
        }

    }


    /**
     * Sets Packaging Flag
     */
    public function setPackagingEnabled()
    {
        $sbsDetails = StoreAddons::getSbsAddonDetails($this->shopId);
        if (blank($sbsDetails)) {
            $this->packagingEnabled = false;
            return null;
        }
        if ($sbsDetails['status'] == 0) {
            $this->packagingEnabled = false;
            return null;
        }
        $billingDetails = optional(Billing::getStoreBillingDetails($this->shopId))->toArray();
        if (blank($billingDetails) || !Boxing::canGetPackagingFrom3dBin($sbsDetails['usage_charge'], $billingDetails['capped_amount_balance_remaining'])) {
            $this->packagingEnabled = false;
            return null;
        }
        $activeSmallCarrier = InstalledProviders::isSmallProviderEnabled($this->shopId);
        if (blank($activeSmallCarrier)) {
            $this->packagingEnabled = false;
            return null;
        }
        $orig = collect($this->originWithItems);
        $smallShipmentExist = $orig->where('is_shipment_parcel', 1)->first();
        if (blank($smallShipmentExist)) {
            $this->packagingEnabled = false;
            return null;
        }
        $this->packagingEnabled = true;
        $this->installedAddons['sbs'] = $sbsDetails;
    }


    /**
     * Sets Pallet Packaging and Installed Addons
     * @return void
     */
    public function setPalletPackagingEnabled()
    {
        $details = PalletPackaging::setPalletPackStatusAndDetails($this->shopId, $this->originWithItems);
        $this->palletPackagingEnabled = $details['pallet_pack_enabled'];
        $this->installedAddons['pallet'] = $details['pallet_packaging'];
    }

    /**
     * Checks for error in packaging
     * @return bool
     */
    public function returnOnPackagingError()
    {
        if ($this->packagingEnabled && ((isset($this->itemsPackaging['error']) && $this->itemsPackaging['error'] == Constant::SEVERE_BOXING_ERROR))) {
            Log::info('Packaging was enabled and some error occured on packaging ' . jsonEncode($this->itemsPackaging));
            return true;
        }
        return false;
    }


    /**
     * @return false|void
     */
    public function setInstoreAndLocDelDet()
    {
        if (!empty($this->originWithItems) && count($this->originWithItems) == 1) {
            $originWithItems = array_values($this->originWithItems);
            $wareHouseDistanceInMiles = $originWithItems[0]['location_info']['miles'] ?? '';
            $locationInfo = $originWithItems[0]['location_info']['additionals'] ?? [];
            if (empty($locationInfo)) {
                return false;
            }
            $locationInfo = jsonDecode($locationInfo, true);
            $this->suppressRates = $locationInfo['suppress_rates'] ?? false;

            if (isset($locationInfo['instore_pickup']) && $locationInfo['instore_pickup']) {
                $this->setInStoreData($locationInfo, $wareHouseDistanceInMiles);
            }

            if (isset($locationInfo['local_delivery']) && $locationInfo['local_delivery']) {
                $this->setLocDelData($locationInfo, $wareHouseDistanceInMiles);
            }

            /* Custom Work DOne For Global Fitness Customer
            If Warehouse distance is less then 50 miles
            Appending Inside Delivery option and amount of inside delivery on checkout rates

            */
            if (in_array($this->shop, ['dev-zeeshan-1.myshopify.com', 'gfiwebmaster.myshopify.com', 'qa-mahnoor-8.myshopify.com'])) {
                if ($wareHouseDistanceInMiles < 50) {
                    $this->locDelRates[] = shopifyServicesArray('Inside Delivery', 200, $this->currency, '');
                }
            }

        }
    }


    /**
     * @param $locationInfo
     * @param $wareHouseDistanceInMiles
     */
    public function setInStoreData($locationInfo, $wareHouseDistanceInMiles)
    {
        $inStorePostalCodes = $locationInfo['instore_pickup_data']['postalCodes'] ?? [];
        if (!empty($inStorePostalCodes)) {
            $inStorePostalCodesArr = explode(',', $inStorePostalCodes);
            if (in_array($this->destination['postal_code'], $inStorePostalCodesArr)) {
                $this->isInstoreEnabled = true;
            }
        }
        $inStoreMiles = $locationInfo['instore_pickup_data']['miles'] ?? '';
        if ((!empty($inStoreMiles) && !empty($wareHouseDistanceInMiles)) &&
            ($inStoreMiles > $wareHouseDistanceInMiles)
        ) {
            $this->isInstoreEnabled = true;
        }
        if ($this->isInstoreEnabled) {
            $checkoutHeading = $locationInfo['instore_pickup_data']['checkout_description'] ?? 'In-Store Pickup';
            $this->inStoreRates[] = shopifyServicesArray($checkoutHeading, 0, $this->currency, '');
        }
    }


    /**
     * @param $locationInfo
     * @param $wareHouseDistanceInMiles
     */
    public function setLocDelData($locationInfo, $wareHouseDistanceInMiles)
    {
        $locDelPostalCodes = $locationInfo['local_delivery_data']['postalCodes'] ?? [];
        if (!empty($locDelPostalCodes)) {
            $locDelPostalCodesArr = explode(',', $locDelPostalCodes);
            if (in_array($this->destination['postal_code'], $locDelPostalCodesArr)) {
                $this->isLocDelEnabled = true;
            }
        }
        $locDelMiles = $locationInfo['local_delivery_data']['miles'] ?? '';

        if ((!empty($locDelMiles) && !empty($wareHouseDistanceInMiles)) &&
            ($locDelMiles > $wareHouseDistanceInMiles)
        ) {
            $this->isLocDelEnabled = true;
        }
        if ($this->isLocDelEnabled) {
            $checkoutHeading = $locationInfo['local_delivery_data']['checkout_description'] ?? 'Local Delivery';
            $locDelFee = $locationInfo['local_delivery_data']['local_delivery_fee'] ?? 0;
            $this->locDelRates[] = shopifyServicesArray($checkoutHeading, $locDelFee, $this->currency, '');
        }
    }


    /**
     * Will Set All Providers Request For Ws to get Quotes
     */
    public function setProvidersRequest()
    {

        foreach ($this->installedProviders as $provider) {
            $providerName = $provider['route'];
            $installedProvId = $provider['installed_provider_id'];
            $providerClass = SettingsController::getProviderClass($providerName);
            if (!class_exists($providerClass)) {
                Log::info('Class Not Found Providers Request' . $providerClass);
                continue;
            }
            /*Added this condition to exclude USPS from no rates on po box address*/
            // Ticket#
            if (($this->noRatesIfAdrPoBox && $this->isDestinationPoBox) && $providerName != "Usps") {
                continue;
            }
            //Fedex-1[32550]
            //Fedex-1[32555]
            $providerRequestArr = $providerClass::getProviderQuoteRequest($provider, getObjectData($this, []));
            if (!empty($providerRequestArr)) {
                $this->quotesRequest[$providerName . '-' . $installedProvId] = $providerRequestArr;
            }
        }

    }


    /**
     * Will Send All Providers Request To Ws and will set quotes response
     */
    public function getQuotesFromWs()
    {
        $this->quotesResponse = CarrierProviders::getQuotesFromWs($this->quotesRequest);
    }


    public function logQuotesResponse()
    {
        StoreQuoteRequest::updateQuotesResponse($this->storeRequestId, $this->quotesResponse, $this->finalRatesResponse);
    }


    /**
     * Will Send responses of respective providers to there classes and will get compiled rates responses
     */
    public function setFinalRatesResponse()
    {
        $ratesResponse = [];
        foreach ($this->quotesResponse as $providerWithId => $response) {
            $providerWithId = explode('-', $providerWithId);
            // $providerWithId[0]= Provider Name
            // $providerWithId[1]= Provider Id
            $providerName = $providerWithId[0];
            $providerId = $providerWithId[1];
            $providerClass = SettingsController::getProviderClass($providerName);
            if (!class_exists($providerClass)) {
                Log::info('Class Not Found Providers Response ' . $providerClass);
                continue;
            }
            $ratesResponse = array_merge($ratesResponse, $providerClass::getProviderRatesResponse($response, $providerId, getObjectData($this, [])
            ));

        }
        /*Saving Order detail Widget , Packaging ANd Formatting Response
          */
        $ratesResponse = $this->saveOrdWidPackDetAndFormResp($ratesResponse);

        $this->finalRatesResponse['rates'] = array_merge($this->locDelRates, $this->inStoreRates, $ratesResponse);
    }


    /**
     * @param $ratesResponse
     * @return array
     */
    public function saveOrdWidPackDetAndFormResp($ratesResponse)
    {
        // it means both small and ltl type of shipments exists
        if (count($this->shippingOriginIdsAndType) > 1 && count(array_unique($this->shippingOriginIdsAndType)) > 1) {
            $ratesResponse = CarrierProviders::getSmallAndLtlMultiShip($this->shippingOriginIdsAndType, $ratesResponse);
        } else if (count($this->shippingOriginIdsAndType) > 1) {
            Log::info('Simple Multi Rates response ' . jsonEncode($ratesResponse));
            $ratesResponse = CarrierProviders::getSimpleMultiShipmentRates($ratesResponse);
            Log::info('Simple Multi Rates response After compiling' . jsonEncode($ratesResponse));

        }

        /*Applying shipping rules to rates*/
        $ratesResponse = $this->applyShippingRulesToRates($ratesResponse);


        if (!empty($ratesResponse)) {
            $packagingId = null;
            $ratesResponse = CarrierProviders::removeMultiPrefix($ratesResponse);
            $ratesResponse = ProvidersHelperTrait::convertAmountToCents($ratesResponse);
            if ($this->packagingEnabled && !blank($this->itemsPackaging)) {
                $packagingId = PackagingDetail::savePackagingDetails($this->itemsPackaging, $this->shopId, $this->requestPayload);
            }
            if ($this->palletPackagingEnabled && !blank($this->itemsPalletPackaging)) {
                $packagingId = PackagingDetail::savePalletPackagingDetails($this->itemsPalletPackaging, $this->shopId, $this->requestPayload, $packagingId);
            }
            // Saving all services in db for Order Widget
            OrderWidgetService::saveOrderWidgetServices($ratesResponse, $this->shopId, $this->storeRequestId, $packagingId);
            // Removing Unwanted indes e.g Order Wdget Data
            $ratesResponse = ProvidersHelperTrait::removeUnwantedIndexFromRates($ratesResponse);
            return $ratesResponse;
        }
        return [];
    }


    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyShippingRulesToRates($ratesResponse)
    {
        $ratesResponse = $this->applyShipmentLevelRules($ratesResponse);
        return $this->applyCartLevelRules($ratesResponse);
    }


    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyShipmentLevelRules($ratesResponse)
    {

        // Applying surcharge

        if (!empty($this->shippingRulesByType['surcharge']['shipment'])) {
            foreach ($ratesResponse as $key => $rate) {
                $surchargeOverallPrice = 0;
                if (!empty($rate['order_widget_details'])) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $surchargePriceArr = $this->shippingRulesByType['surcharge']['shipment'][$locID] ?? [];
                        if (blank($surchargePriceArr)) {
                            continue;
                        }
                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $surchargePrice = ShippingRule::getSurchargeOrDiscPriceFromArr($totalPrice, $surchargePriceArr);


                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice + $surchargePrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['surcharge_price'] = $surchargePrice;

                        $surchargeOverallPrice += $surchargePrice;

                    }
                }

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] + $surchargeOverallPrice;

            }
        }


        // Applying Shipment level discount
        if (!empty($this->shippingRulesByType['discount']['shipment'])) {
            foreach ($ratesResponse as $key => $rate) {
                $discountOverallPrice = 0;
                if (!empty($rate['order_widget_details'])) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {
                        $discountPriceArr = $this->shippingRulesByType['discount']['shipment'][$locID] ?? null;
                        if (blank($discountPriceArr)) {
                            continue;
                        }
                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $discountPrice = ShippingRule::getSurchargeOrDiscPriceFromArr($totalPrice, $discountPriceArr);

                        $price = $totalPrice - $discountPrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $price < 0 ? 0 : $price;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['discount_price'] = $discountPrice;
                        $discountOverallPrice += $discountPrice;

                    }

                }
                $price = $ratesResponse[$key]['total_price'] - $discountOverallPrice;
                $ratesResponse[$key]['total_price'] = $price;

                if ($price < 0) {
                    unset($ratesResponse[$key]);
                }


            }
        }


        // Implementing override rates
        $ratesResponse = array_values($ratesResponse);
        $isMulti = $ratesResponse[0]['is_multi_shipment'] ?? false;
        $overrideRates = !empty($this->shippingRulesByType['overriderates']['shipment']) ? array_values($this->shippingRulesByType['overriderates']['shipment']) : [];


        if (!$isMulti && !empty($overrideRates[0])) {
            $ratesResponse = array_merge($ratesResponse, $overrideRates[0]);
        }


        $suppressRates = !empty($this->shippingRulesByType['suppressRates']['shipment']) ? array_values($this->shippingRulesByType['suppressRates']['shipment']) : [];

        if (!$isMulti && !empty($suppressRates[0]) && !empty($overrideRates[0])) {
            $ratesResponse = $overrideRates[0];
        }


        return $ratesResponse;

    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyCartLevelRules($ratesResponse)
    {

        //Applying cart level surcharge
        if (!empty($this->shippingRulesByType['surcharge']['cart']) && $this->shippingRulesByType['surcharge']['cart'] > 0) {
            $surchargePriceArr = $this->shippingRulesByType['surcharge']['cart'];

            foreach ($ratesResponse as $key => $rate) {
                $surchargePrice = ShippingRule::getSurchargeOrDiscPriceFromArr($ratesResponse[$key]['total_price'], $surchargePriceArr);

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] + $surchargePrice;

                if (!$rate['is_multi_shipment']) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice + $surchargePrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['surcharge_price'] = $surchargePrice;

                    }
                }


            }


        }


        // Applying Cart level discount
        if (!empty($this->shippingRulesByType['discount']['cart']) && $this->shippingRulesByType['discount']['cart'] > 0) {

            $discountPriceArr = $this->shippingRulesByType['discount']['cart'];

            foreach ($ratesResponse as $key => $rate) {
                $discountPrice = ShippingRule::getSurchargeOrDiscPriceFromArr($ratesResponse[$key]['total_price'], $discountPriceArr);

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] - $discountPrice;

                if ($ratesResponse[$key]['total_price'] < 0) {
                    unset($ratesResponse[$key]);
                    continue;
                }

                if (!$rate['is_multi_shipment']) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice - $discountPrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['discount_price'] = $discountPrice;

                    }
                }


            }


        }


        // Implementing override rates

        if (!empty($this->shippingRulesByType['overriderates']['cart'])) {
            $ratesResponse = array_merge($ratesResponse, $this->shippingRulesByType['overriderates']['cart']);
        }

        if (!empty($this->shippingRulesByType['suppressRates']['cart']) && !empty($this->shippingRulesByType['overriderates']['cart'])) {
            $ratesResponse = $this->shippingRulesByType['overriderates']['cart'];
        }


        return $ratesResponse;

    }


    /**
     * @return void
     */
    public function setStoreRequestId()
    {
        $this->storeRequestId = StoreQuoteRequest::saveRequestPayload($this->requestPayload, $this->shopId);
    }

    /**
     * @return void
     */
    public function setStoreDateTime()
    {
        $this->storeDateTime = StoreDateTime::getStoreDateTime($this->shop);
    }


    /**
     * Will Get Residential Settings against store and set residential flag from smarty
     */
    public function setAddressResidentialSettingsAndResFlag($installedProviders)
    {
        $this->isDestResidential = false;
        $residentialSettings = ResidentialSettings::getSettings($this->shopId);
        if (blank($residentialSettings)) {
            return false;
        }
        // Setting Residential Settings
        $this->residentialSettings = jsonDecode($residentialSettings['settings'], true);
        if (isset($this->residentialSettings['return_rates_if_post_office_address']) && $this->residentialSettings['return_rates_if_post_office_address']) {
            $this->noRatesIfAdrPoBox = true;
        }

        if (isset($this->residentialSettings['always_quote_residential_delivery']) && $this->residentialSettings['always_quote_residential_delivery']) {
            $this->isDestResidential = true;
            return true;
        }

        // Residential check for TrinetGQL
        if (count($installedProviders) == 1) {
            $insProvider = $installedProviders[0];
            if ($insProvider['type'] == 1 && $insProvider['slug'] == Constant::TRINET_GQL_NAME) {
                $this->isDestResidential = $this->autoResidential = false;
                return false;
            }
        }

        // Setting Residential Flag
        $this->isDestResidential = $this->autoResidential = ResidentialSettings::autoDetectResidential($this->residentialSettings, $this->destination, $this->shop);
    }

    /**
     * Checks for destination is post office
     * @return bool
     */
    public function destinationIsPOBox()
    {
        if ($this->destination['country'] == "US") {

            $smartStreetObj = new CheckAddress();
            $arrangedAddress = $smartStreetObj->setAddress($this->destination['address1'],
                $this->destination['city'], $this->destination['province'], $this->destination['postal_code']);

            [$type, $zipTypePOBox] = $smartStreetObj->validateAddress($arrangedAddress);
            return $zipTypePOBox;

        } else {

            return strpos(strtolower($this->destination['address1']), 'po box') !== false
                || strpos(strtolower($this->destination['address1']), 'post office box') !== false
                || strpos(strtolower($this->destination['address1']), 'p.o. box') !== false
                || strpos(strtolower($this->destination['address2']), 'po box') !== false
                || strpos(strtolower($this->destination['address2']), 'post office box') !== false
                || strpos(strtolower($this->destination['address2']), 'po box') !== false;
            
        }

    }


    /**
     * Checks both Ltl and small shipment
     * @return void
     */
    public function setIsBothLtlAndSmallShipment()
    {
        $originWithItems = collect($this->originWithItems);
        $ltlShipment = $originWithItems->where('is_ltl', 1)->first();
        $smallShipment = $originWithItems->where('is_shipment_parcel', 1)->first();
        if (!blank($ltlShipment) && !blank($smallShipment)) {
            $this->isBothLtlAndSmallShipment = true;
        } else {
            $this->isBothLtlAndSmallShipment = false;
        }
        Log::info('Is Both SMall And Ltl SHipment : ' . $this->isBothLtlAndSmallShipment);
    }


    /**
     * @return bool
     */
    public function isErrorInPackaging()
    {
        return isset($this->itemsPackaging['error']) && $this->itemsPackaging['error'] != Constant::SEVERE_BOXING_ERROR ? false : (!isset($this->itemsPackaging['error']) ? false : true);

    }


    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function suppressedRates()
    {
        $rates = array_merge($this->inStoreRates, $this->locDelRates);
        return response()->json(['rates' => $rates]);
    }

    /**
     * Process store pending transactions
     * @return void
     */
    public function processStorePendingTransactions()
    {
        AddonTransactions::processPendingTransactions($this->shopId, $this->shop);
    }


    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function testRatesResponse()
    {
        return ProvidersHelperTrait::testRatesResponse();
    }


}
