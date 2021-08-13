<?php

namespace App\Http\Controllers;

use App\Constants\Endpoints;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LocationGroups\ProductLocation;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\ResidentialSettings;
use App\Models\Store;
use App\Models\StoreAddons;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Psy\Util\Str;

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
    public $itemsPackaging = [];
    public $packagingEnabled = false;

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
        // If No Store Found
        if (blank($this->shopId)) {
            Log::info('No Shop Found');
            return [];
        }
        // Getting Destination from payload
        $this->destination = $this->requestPayload['rate']['destination'] ?? [];
        $this->items = $this->requestPayload['rate']['items'] ?? [];

        // Getting Installed Providers and there Quote Settings and Connection Settings
        $this->installedProviders = optional(InstalledProviders::getStoreInstalledProvidersById($this->shopId))->toArray();
        // If No Provider Found
        if (blank($this->installedProviders)) {
            Log::info('No installed Providers Found');
            return [];
        }

        // TODO: Will be dynamic when we add addons
        $this->installedAddons = [];

        // Setting address residential flafg and residential settings
        $this->setAddressResidentialSettingsAndResFlag();

        // Setting Location Groups and Hazardous shipment
        $this->setItemsLocationGroupsAndHazFlag();

        if (blank($this->originWithItems)) {
            Log::info('Empty origin and items array');
            return [];
        }

        // Setting Instore And Local Delivery Details
        $this->setInstoreAndLocDelDet();

        if ($this->suppressRates) {
            Log::info('Suppressed Rates');
            return $this->suppressedRates();
        }

        /*Pacakging From 3d Bin*/
        $this->setItemsPackaging();

        if ($this->packagingEnabled && (isset($this->itemsPackaging['error']) || blank($this->itemsPackaging))) {
            Log::info('Packaging was enabled and some error occured on packaging ' . jsonEncode($this->itemsPackaging));
            return [];
        }

        // Setting all carriers request for Ws
        $this->setProvidersRequest();
        // Getting All Carrieir Request Response From WS
        $this->getQuotesFromWs();

        // Applying Quote Settings and getting responses
        $this->getFinalRatesResponse();


        return response()->json($this->finalRatesResponse);
    }


    /**
     * Will Set Location Groups and Hazmat Detail
     */

    public function setItemsLocationGroupsAndHazFlag()
    {
        $locationGroupsAndHaz = ProductLocation::groupProductsLocation(getObjectData($this, []));
        $this->originWithItems = $locationGroupsAndHaz;
    }


    public function setItemsPackaging()
    {
        $this->setPackagingEnabled();
        if ($this->packagingEnabled) {
            $this->itemsPackaging = (new Boxing())->packedItems(getObjectData($this, []));
        }

    }


    public function setPackagingEnabled()
    {
        $this->packagingEnabled = StoreAddons::isSbsAddonEnabled($this->shopId);
    }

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
            //Fedex-1[32550]
            //Fedex-1[32555]
            $providerRequestArr = $providerClass::getProviderQuoteRequest($provider, getObjectData($this, []));
            if (!empty($providerRequestArr)) {
                $this->quotesRequest[$providerName . '-' . $installedProvId] = $providerRequestArr;
            }
        }

    }
    /*    public function setProvidersRequest()
        {
            foreach ($this->originWithItems as $locId => $itemDetails) {
                foreach ($this->installedProviders as $provider) {
                    $providerName = $provider['route'];
                    $installedProvId = $provider['installed_provider_id'];
                    $providerClass = SettingsController::getProviderClass($providerName);
                    if (!class_exists($providerClass)) {
                        Log::info('Class Not Found Providers Request' . $providerClass);
                        continue;
                    }
                    //Fedex-1[32550]
                    //Fedex-1[32555]
                    //Fedex-2[32550]
                    //Fedex-2[32555]
                    $providerRequestArr = $providerClass::getProviderQuoteRequest($provider, getObjectData($this, []), $itemDetails);
                    if (!empty($providerRequestArr)) {
                        $this->quotesRequest[$providerName . '-' . $installedProvId][$locId] = $providerRequestArr;
                    }
                }
            }


        }*/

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
    public function getFinalRatesResponse()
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
        if (!empty($ratesResponse)) {
            $ratesResponse = ProvidersHelperTrait::convertAmountToCents($ratesResponse);
            // Saving all services in db for Order Widget
            OrderWidgetService::saveOrderWidgetServices($ratesResponse, $this->shopId, $this->requestPayload);
        }

        // Removing Unwanted indes e.g Order Wdget Data
        $ratesResponse = ProvidersHelperTrait::removeUnwantedIndexFromRates($ratesResponse);
        $this->finalRatesResponse['rates'] = array_merge($this->locDelRates, $this->inStoreRates, $ratesResponse);
    }

    /**
     * Will Get Residential Settings against store and set residential flag from smarty
     */
    public function setAddressResidentialSettingsAndResFlag()
    {
        $this->isDestResidential = false;
        $residentialSettings = ResidentialSettings::getSettings($this->shopId);
        if (blank($residentialSettings)) {
            return false;
        }
        // Setting Residential Settings
        $this->residentialSettings = jsonDecode($residentialSettings['settings'], true);

        if ($this->residentialSettings['always_quote_residential_delivery']) {
            $this->isDestResidential = true;
            return true;
        }
        // Setting Residential Flag
        $this->isDestResidential = $this->autoResidential = ResidentialSettings::autoDetectResidential($this->residentialSettings, $this->destination, $this->shop);
    }

    public function suppressedRates()
    {
        $rates = array_merge($this->inStoreRates, $this->locDelRates);
        return response()->json(['rates' => $rates]);
    }


    public function testRatesResponse()
    {
        return ProvidersHelperTrait::testRatesResponse();
    }


    public function importCustomerData(Request $request)
    {
        $productVariants = [];
        $data = DB::table('product_settings_shop')->where('user_id', $request->shop)->get();
        $data = $data->chunk(500);
        foreach ($data as $chunkKey => $productsChunk) {
            foreach ($productsChunk as $key => $product) {
                $filtArr['name'] = "";
                $filtArr['variant_id'] = $product->variant_id;
                $filtArr['source_product_id'] = $product->product_id;
                $filtArr['sku'] = $product->product_sku ?? null;
                $filtArr['nmfc'] = $product->nmfc ?? null;
                $filtArr['length'] = $product->product_length ?? null;
                $filtArr['width'] = $product->product_widht ?? null;
                $filtArr['height'] = $product->product_height ?? null;
                $filtArr['weight'] = $product->product_weight ?? null;
                $filtArr['quote_as_ltl'] = $product->freight_enable ?? 0;
                $filtArr['quote_as_parcel'] = $product->small_enable ?? 0;
                $filtArr['freight_class'] = $product->product_freight_class ?? null;
                $filtArr['dropship_enabled'] = $product->dropship_enable ?? 0;
                if (!empty($product->dropship_location) && $product->dropship_location != 0) {
                    $filtArr['dropship_location'] = $product->dropship_location ?? null;
                }
                $filtArr['hazardous_enabled'] = $product->hazardous_enable ?? 0;
                $filtArr['insurance'] = 0;
                // TODO: Will Change Accordingly
                $filtArr['store_id'] = 2;
                $filtArr['settings'] = jsonEncode([]);
                $productVariants[] = $filtArr;
            }
        }
        $noOfRowsAffected = DB::table('product_settings')->upsert($productVariants, 'variant_id');
        dd(123, $noOfRowsAffected);
    }
}
