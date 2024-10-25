<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\CustomClasses\Cache\RequestCache;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LocationGroups\ProductLocation;
use App\CustomClasses\PalletPackaging\PalletPackaging;
use App\CustomClasses\ShippingRule\ApplyShippingRule;
use App\CustomClasses\Smarty\CheckAddress;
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
use App\Models\StoreGlobalSettings;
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
    public $freeShipRuleExist = false;
    public $currency = 'USD';

    public $destination = [];
    public $storeGlobalSettings = [];
    public $originWithItems = [];
    public $isDestinationPoBox = false;
    public $noRatesIfAdrPoBox = false;
    public $installedAddons = [];
    public $requestPayload;
    public $installedProviders;
    public $activeProvidersCount;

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

        $this->setActiveProvidersCount();

        $this->setStoreGlobalSettings();

        // Setting address residential flag and residential settings
        $this->setAddressResidentialSettingsAndResFlag($this->installedProviders);
        $this->isDestinationPoBox = $this->destinationIsPOBox();

        // Setting Location Groups and Hazardous shipment
        $this->setItemsLocationGroupsAndHazFlag();

        if (blank($this->originWithItems)) {
            //Checking if empty origin and items due to free shipping rule exists and items are empty due to that
            if ($this->freeShipRuleExist) {
                Log::info('Empty origin and items due to free shipping rule : ' . $this->shopId);
                $freeShipRates = shopifyServicesArray(Constant::FREE_SHIPPING, 0, $this->currency, '');
                return response()->json(['rates' => $freeShipRates]);
            }
            ///////////////----------///////////////////////////////////

            Log::info('Empty origin and items array: ' . $this->shopId);
            return [];
        }


        // Setting Instore And Local Delivery Details
        $this->setInstoreAndLocDelDet();
        if ($this->suppressRates && !empty($this->locDelRates)) {
            Log::info('Suppressed Rates : ' . $this->shopId);
            return $this->suppressedRates();
        }

        // Shipping Rules implementation
        $this->setShippingRulesSettings();

        /* For Cart level Hide Methods
         * If the cart falls in any of the hide method shipment rule we are sending empty response
         * */
        if (!empty($this->shippingRulesByType['hidemethods'])) {
            Log::info('Hiding method because of filters fall for hide method rule ' . jsonEncode($this->shippingRulesFiltersDetail));
            return [];
        }

        /*For Hide Methods at shipment level
        * We are unsetting if any of the shipment falls in hide method by shipment
        */
        if (!empty($this->shippingRulesByType['hide_method_by_shipment'])) {
            foreach ($this->originWithItems as $locID => $itemDetails) {
                if (isset($this->shippingRulesByType['hide_method_by_shipment'][$locID])) {
                    unset($this->originWithItems[$locID]);
                }
            }
        }

        if (empty($this->originWithItems)) {
            Log::info('Empty origin with items due to shipment level hide methods rule applied');
            return [];
        }

        $this->shippingOriginIdsAndType = ProvidersHelperTrait::setOriginIdsAndTypes($this->originWithItems);

        //If override rates at cart level and also need to suppress carrier provided rates
        if (!empty($this->shippingRulesByType['suppressRates']['cart']) &&
            !empty($this->shippingRulesByType['overriderates']['cart'])) {

            $rates = array_merge($this->inStoreRates, $this->locDelRates,
                ShippingRule::convertCartOverideRatesToCents($this->shippingRulesByType['overriderates']['cart']));
            return response()->json(['rates' => $rates]);
        }
        //------------------------///

        //Will Process All Pending transactions of yesterday
        $this->processStorePendingTransactions();

        // Sets Packaging
        $this->setItemsPackaging();

        // Setting all carriers request for Ws
        $this->setProvidersRequest();

        // Getting All Carrier Request Response From WS
        $this->getQuotesFromWs();

        // Applying Quote Settings and getting responses
        $this->setFinalRatesResponse();

        Log::info('Final rates response ' . jsonEncode($this->finalRatesResponse));
        // Logging Response
        $this->logQuotesResponse();

        return response()->json($this->finalRatesResponse);
    }


    /**
     * @param $items
     * @return array
     */
    public function convertItemsPriceToDols($items)
    {
        foreach ($items as $key => $item) {
            $items[$key]['price'] = convertCentsToDols($item['price']);
        }

        return $items;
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
     * Sets active providers count
     * @return void
     */
    public function setActiveProvidersCount()
    {
        $this->activeProvidersCount = is_countable($this->installedProviders) ? count($this->installedProviders) : 0;
    }

    /**
     * Setting global settings of store
     * @return void
     */
    public function setStoreGlobalSettings()
    {
        $this->storeGlobalSettings['weightThresholdSettings'] = StoreGlobalSettings::getWeightThresholdSetting($this->shopId);
        $this->storeGlobalSettings['errorManagementSettings'] = StoreGlobalSettings::getErrorManagementSettings($this->shopId);
    }

    /**
     * Will Get Residential Settings against store and set residential flag from smarty
     */
    public function setAddressResidentialSettingsAndResFlag($installedProviders)
    {
        if (is_countable($installedProviders) && count($installedProviders) < 1) {
            $this->isDestResidential = $this->autoResidential = false;
            return null;
        }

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
        $this->isDestResidential = $this->autoResidential = ResidentialSettings::autoDetectResidential($this->residentialSettings,
            $this->destination, $this->shop);
    }

    /**
     * Checks for destination is post office
     * @return bool
     */
    public function destinationIsPOBox()
    {
        try {
            if ($this->destination['country'] == "US") {
                if (is_countable($this->installedProviders) && count($this->installedProviders) < 1) {
                    return false;
                }

                $smartStreetObj = new CheckAddress();
                $arrangedAddress = $smartStreetObj->setAddress($this->destination['address1'],
                    $this->destination['city'], $this->destination['province'], $this->destination['postal_code'],
                    $this->destination['address2'] ?? "");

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
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception in destinationIsPOBox func ' . jsonEncode(getExceptionLogArr($exception)));
            return false;
        }


    }

    /**
     * Will Set Location Groups and Hazmat Detail
     */
    public function setItemsLocationGroupsAndHazFlag()
    {
        $locationGroupsAndHaz = ProductLocation::groupProductsLocation(getObjectData($this, []));
        Log::info('Location groups response ' . jsonEncode($locationGroupsAndHaz));
        $this->originWithItems = $locationGroupsAndHaz['groupedItems'] ?? [];
        $this->freeShipRuleExist = $locationGroupsAndHaz['freeShipAppliedOnAnyProd'] ?? false;
        $this->setIsBothLtlAndSmallShipment();
    }

    /**
     * Checks both Ltl and small shipment
     * @return void
     */
    public function setIsBothLtlAndSmallShipment()
    {
        if (!empty($this->originWithItems)) {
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
            $addressInfo = $originWithItems[0]['location_info'] ?? [];
            if (empty($locationInfo)) {
                return false;
            }
            $locationInfo = jsonDecode($locationInfo, true);
            $this->suppressRates = $locationInfo['suppress_rates'] ?? false;

            if (isset($locationInfo['instore_pickup']) && $locationInfo['instore_pickup']) {
                $this->setInStoreData($locationInfo, $wareHouseDistanceInMiles, $addressInfo);
            }

            if (isset($locationInfo['local_delivery']) && $locationInfo['local_delivery']) {
                $this->setLocDelData($locationInfo, $wareHouseDistanceInMiles);
            }

            /* Custom Work Done For Global Fitness Customer
            If Warehouse distance is less than 50 miles
            Appending Inside Delivery option and amount of inside delivery on checkout rates
            */
            if (in_array($this->shop,
                ['dev-zeeshan-1.myshopify.com', 'gfiwebmaster.myshopify.com'])) {
                if (!empty($wareHouseDistanceInMiles) && $wareHouseDistanceInMiles < 50) {
                    $this->locDelRates[] = shopifyServicesArray('Inside Delivery', 200, $this->currency, '');
                }
            }

        }
    }

    /**
     * @param $locationInfo
     * @param $wareHouseDistanceInMiles
     */
    public function setInStoreData($locationInfo, $wareHouseDistanceInMiles, $addressInfo = [])
    {

        $inStoreMiles = $locationInfo['instore_pickup_data']['miles'] ?? '';

        $checkoutDescription = "";

        try {
            if (!blank($wareHouseDistanceInMiles)) {
                $checkoutDescription = $wareHouseDistanceInMiles . " miles away | " . $addressInfo['city'] . ', ' . $addressInfo['state'] . ' ' . $addressInfo['zip_code'];
            }
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on appending instore description ' . jsonEncode(getExceptionLogArr($exception)));
        }

        $inStorePostalCodes = $locationInfo['instore_pickup_data']['postalCodes'] ?? [];
        if (!empty($inStorePostalCodes)) {
            $inStorePostalCodesArr = explode(',', $inStorePostalCodes);
            if (in_array($this->destination['postal_code'], $inStorePostalCodesArr)) {
                $this->isInstoreEnabled = true;
            }
        }


        if ((!empty($inStoreMiles) && !empty($wareHouseDistanceInMiles)) &&
            ($inStoreMiles > $wareHouseDistanceInMiles)
        ) {
            $this->isInstoreEnabled = true;
        }


        if ($this->isInstoreEnabled) {
            $checkoutHeading = $locationInfo['instore_pickup_data']['checkout_description'] ?? 'In-Store Pickup';
            $this->inStoreRates[] = shopifyServicesArray($checkoutHeading, 0, $this->currency, $checkoutDescription);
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
     * @return \Illuminate\Http\JsonResponse
     */
    public function suppressedRates()
    {
        $rates = array_merge($this->inStoreRates, $this->locDelRates);
        return response()->json(['rates' => $rates]);
    }

    /**
     * @return void
     */
    public function setShippingRulesSettings()
    {

        foreach ($this->originWithItems as $locID => $itemDetails) {
            $this->shippingRulesFiltersDetail['shipment'][$locID] = ShippingRule::shippingRulesShipmentDetail($itemDetails['items']);
        }

        $this->shippingRulesFiltersDetail['cart'] = ShippingRule::shippingRulesCartDetail($this->shippingRulesFiltersDetail['shipment']);

        $this->shippingRulesByType = ShippingRule::groupShippingRulesByType($this->shippingRulesFiltersDetail,
            $this->originWithItems, $this->shopId);
        Log::info('$this->shippingRulesByType' . jsonEncode($this->shippingRulesByType));
        Log::info('$this->shippingRulesFiltersDetail' . jsonEncode($this->shippingRulesFiltersDetail));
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
     * Sets Packaging Flag And Items Packaging
     */
    public function setItemsPackaging()
    {
        // Checks for sbs packaging enabled
        $this->setPackagingEnabledAndCheckForLCS();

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
     * Sets Packaging Flag and checks for large cart settings rule
     * if their it will add an index of large_cart_items parallel to items
     * which we use in small carriers request
     */
    public function setPackagingEnabledAndCheckForLCS()
    {
        $sbsDetails = StoreAddons::getSbsAddonDetails($this->shopId);

        $this->installedAddons['sbs'] = $sbsDetails;

        if (blank($sbsDetails) || (isset($sbsDetails['status']) && !$sbsDetails['status'])) {
            $this->packagingEnabled = false;
            return null;
        }

        $billingDetails = optional(Billing::getStoreBillingDetails($this->shopId))->toArray();
        if (blank($billingDetails) || !Boxing::canGetPackagingFrom3dBin($sbsDetails['usage_charge'],
                $billingDetails['capped_amount_balance_remaining'])) {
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

        /*Checking if customer added a large cart settings shipping rule,
        and it falls in that rule,
        so we will not do sbs packaging
        */
        [$largeCartApplied, $originWithItems] = ShippingRule::doNotUseSbsForLargeCart($this->originWithItems,
            $this->shopId, $this->items);

        if ($largeCartApplied) {
            $this->originWithItems = $originWithItems;
            $this->packagingEnabled = false;
            return null;
        }

        $this->packagingEnabled = true;
    }

    /**
     * Sets Pallet Packaging and Installed Addons
     * @return void
     */
    public function setPalletPackagingEnabled()
    {
        try {
            $details = PalletPackaging::setPalletPackStatusAndDetails($this->shopId, $this->originWithItems);
            $this->palletPackagingEnabled = $details['pallet_pack_enabled'];
            $this->installedAddons['pallet'] = $details['pallet_packaging'];
        } catch (\Exception|\Throwable $exception) {
            $this->palletPackagingEnabled = false;
            $this->installedAddons['pallet'] = [];
            Log::info('Exception on setting pallet detail ' . jsonEncode(getExceptionLogArr($exception)));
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
            $ratesResponse = array_merge($ratesResponse,
                $providerClass::getProviderRatesResponse($response, $providerId, getObjectData($this, [])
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
        } else {
            if (count($this->shippingOriginIdsAndType) > 1) {
                Log::info('Simple Multi Rates response ' . jsonEncode($ratesResponse));
                $ratesResponse = CarrierProviders::getSimpleMultiShipmentRates($ratesResponse);
                Log::info('Simple Multi Rates response After compiling' . jsonEncode($ratesResponse));

            }
        }

        /*Applying shipping rules to rates*/
        $ratesResponse = $this->applyShippingRulesToRates($ratesResponse);


        if (!empty($ratesResponse)) {
            $packagingId = null;
            $ratesResponse = CarrierProviders::removeMultiPrefix($ratesResponse);
            $ratesResponse = ProvidersHelperTrait::convertAmountToCents($ratesResponse);
            if ($this->packagingEnabled && !blank($this->itemsPackaging)) {
                $packagingId = PackagingDetail::savePackagingDetails($this->itemsPackaging, $this->shopId,
                    $this->requestPayload);
            }
            if ($this->palletPackagingEnabled && !blank($this->itemsPalletPackaging)) {
                $packagingId = PackagingDetail::savePalletPackagingDetails($this->itemsPalletPackaging, $this->shopId,
                    $this->requestPayload, $packagingId);
            }
            // Saving all services in db for Order Widget
            OrderWidgetService::saveOrderWidgetServices($ratesResponse, $this->shopId, $this->storeRequestId,
                $packagingId);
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
        $applyRules = new ApplyShippingRule($this->shippingRulesByType);
        $ratesResponse = $applyRules->applyShipmentLevelRules($ratesResponse);
        $ratesResponse = $applyRules->applyCartLevelRules($ratesResponse);
        return $applyRules->applyCheapestRules($ratesResponse, $this->shopId);
    }

    public function logQuotesResponse()
    {
        StoreQuoteRequest::updateQuotesResponse($this->storeRequestId, $this->quotesResponse,
            $this->finalRatesResponse);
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
     * @return bool
     */
    public function isErrorInPackaging()
    {
        return isset($this->itemsPackaging['error']) && $this->itemsPackaging['error'] != Constant::SEVERE_BOXING_ERROR ? false : (!isset($this->itemsPackaging['error']) ? false : true);

    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function testRatesResponse()
    {
        return ProvidersHelperTrait::testRatesResponse();
    }


}
