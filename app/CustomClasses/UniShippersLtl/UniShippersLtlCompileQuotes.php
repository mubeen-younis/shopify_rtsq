<?php

namespace App\CustomClasses\UniShippersLtl;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class UniShippersLtlCompileQuotes extends LtlCompileQuotes
{

    /**
     * If the parent class has a constructor, call it, otherwise do nothing.
     */
    public function __construct()
    {
        parent::__construct();
        self::$isHazardous = 'N';
    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequest($settings, $objectData): array
    {
        $this->setObjectDetails($objectData);
        self::setQuoteSettings($settings);
        self::setAccessorials();

        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];

        $installedProviderID = $settings['installed_provider_id'];
        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
        //Installed provider fall in hide method by cart rule
        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
            Log::info('Uni shippers ltl with installed provider ' . $installedProviderID . " fall in cart level filter");
            return [];
        }

        foreach ($originWithItems as $locId => $itemDetails) {

             //Checking if shipment level rule applied, then moving to next shipment
             if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
                Log::info('SAIA with installed provider ' . $installedProviderID . " fall in shipment level filter");
                continue;
            }

            // Checking if shipment is ltl or fall in weight threshold then setting the request
            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
                continue;
            }

            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }

        return self::$provRequestArray;
    }

    /**
     * @param $settings
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getRequest($settings, $items, $locId): array
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getUniShippersLtlEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];

        $requestData = [
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'plugin_domain_name' => self::$shop,

            // ---------------- Carrrier Type --------------
            'plateform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'WWE LTL',
            'carrier_mode' => 'pro',
            'ApiVersion' => '2.0',
            'requestFromUnishippersLTL' => '1',


            // ------------ Carrier Credentials -------------
            'clientId' => $connectionSettings['client_id'] ?? '',
            'clientSecret' => $connectionSettings['uniship_client_secret'] ?? '',
            'speed_freight_username' => $connectionSettings['uniship_username'] ?? '',
            'speed_freight_password' => $connectionSettings['uniship_password'] ?? '',

            // ---------------- Sender Address ---------------
            'speed_freight_senderCity' => $locationInfo['city'] ?? '',
            'speed_freight_senderState' => $locationInfo['state'] ?? '',
            'speed_freight_senderZip' => $locationInfo['zip_code'] ?? '',
            'speed_freight_senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),

            // ---------------- Receiver Address --------------
            'freight_reciver_city' => self::$destination['city'] ?? '',
            'freight_receiver_state' => self::$destination['province'] ?? '',
            'freight_receiver_zip_code' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),

            // ---------------- Accessosial and Commodity Details --------------
            'speed_freight_residential_delivery' => self::$isResidential ? 'Y' : 'N',
            'speed_freight_lift_gate_delivery' => self::$isLiftgateEnabled ? 'Y' : 'N',
            'speed_freight_lift_inside_delivery' => self::$insideDeliveryAsOption ? 'Y' : 'N',
        ];

        //Adding NMFC number required check in request
        $requestData = UniShippersLtl::addNMFCRequiredCheck($connectionSettings, $requestData);

        //Setting Commodity Details
        $requestData = array_merge($requestData, self::getCommodityDetails($itemsArr, $locId));
        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForLTL($itemsArr, $requestData);
        //Here we are setting carrier API request curl timeout limit for WS
        $requestData = self::setAdditionalCommonParams($requestData);
        // Setting Handling Unit Settings
        $requestData = self::setHandlingUnitSettings($requestData);

        //Setting final request array
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    /**
     * Returns Commodity Details of line items.
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getCommodityDetails($items, $locId): array
    {
        if (self::isPackagingExist(self::$itemsPalletPackaging, $locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }

        $lineItems = [];

        foreach ($items as $key => $item) {

            $lineItems['speed_freight_post_quantity_array'][$key] = $item['quantity'] ?? '';
            $lineItems['product_name'][$key] = $item['name'] ?? '';
            $lineItems['speed_freight_class'][$key] = $item['freight_class'] ?? '';

            $lineItems['product_length_array'][$key] = $item['length'] ?? '';
            $lineItems['product_width_array'][$key] = $item['width'] ?? '';
            $lineItems['product_height_array'][$key] = $item['height'] ?? '';
            $lineItems['speed_freight_product_weight'][$key] = $item['weight'] ?? '';

            $lineItems['speed_freight_ship_as_pallet'][$key] = 0;

        }

        return $lineItems;
    }

    /**
     * Returns packaged Items From 3dbin Pallet Packaging
     * @param $locId
     * @param $items
     * @return array
     */
    public static function packagedItemsFrom3dBin($locId, $items): array
    {
        $packedItemsInBoxes = [];

        foreach (self::$itemsPalletPackaging[$locId]['boxes'] as $key => $box) {

            $boxDetail = $box['pallet_data'];

            [$totalLineItemPriceInBox, $insuranceEnabled, $hazardousEnabled] = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);


            $packedItemsInBoxes['speed_freight_post_quantity_array'][$key] = 1;
            $packedItemsInBoxes['lineItemPalletFlag'][$key] = 1;
            $packedItemsInBoxes['lineItemDescription'][$key] = '';
            $packedItemsInBoxes['speed_freight_class'][$key] = '';

            $packedItemsInBoxes['product_length_array'][$key] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['product_width_array'][$key] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['product_height_array'][$key] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['speed_freight_product_weight'][$key] = $boxDetail['comulative_weight'] ?? '';

            $packedItemsInBoxes['speed_freight_ship_as_pallet'][$key] = 1;

            $packedItemsInBoxes['speed_freight_product_price_array'][$key] = $totalLineItemPriceInBox;
        }

        return $packedItemsInBoxes;
    }

}
