<?php

namespace App\CustomClasses\FreightQuoteChr;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class FreightQuoteChrCompileQuotes extends LtlCompileQuotes
{
    private static $truckloadCarriers;

    /**
     * If the parent class has a constructor, call it, otherwise do nothing.
     */
    public function __construct()
    {
        parent::__construct();
        self::$isHazardous = 'N';
        self::$truckloadCarriers = ['VAN' => 'Van', 'FLATBED' => 'Flatbed', 'REFG' => 'Reefer'];
    }


//    /**
//     * @param $settings
//     * @param $objectData
//     * @return array
//     */
//    public function getQuotesRequest($settings, $objectData): array
//    {
//        $this->setObjectDetails($objectData);
//        $originWithItems = $objectData['originWithItems'] ?? [];
//        self::$provRequestArray = [];
//
//        $installedProviderID = $settings['installed_provider_id'];
//        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
//        //Installed provider fall in hide method by cart rule
//        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
//            Log::info('Freight quote CHR with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//
//             //Checking if shipment level rule applied, then moving to next shipment
//             if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('Freight quote CHR with installed provider ' . $installedProviderID . " fall in shipment level filter");
//                continue;
//            }
//
//            // Checking if shipment is ltl or fall in weight threshold then setting the request
//            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
//                continue;
//            }
//
//            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
//        }
//
//        return self::$provRequestArray;
//    }

    /**
     * @param $settings
     * @param $items
     * @param $locId
     * @return array
     */
    public function getRequest($settings, $items, $locId): array
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getFreightQuoteChrEndPoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];

        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        $enabledCarriers = !empty($settings['installed_carriers']) ? jsonDecode($settings['installed_carriers'], true) : [];
        $isEnabled = self::isTruckLoadCarrierEnabled($enabledCarriers);

        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;

        $requestData = [
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,

            // ---------------- Carrrier Type --------------

            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'b2b',
            'carrier_mode' => 'pro', // test, pro
            'b2bApiVersion' => '2.0',

            'doNesting' => '0',

            // ------------ Carrier Credentials -------------

            'customer_code' => $connectionSettings['customer_code'] ?? '',

            // ---------------- Sender Address ---------------

            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),

            // ---------------- Receiver Address --------------

            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),

            // ---------------- Accessosial and Commodity Details --------------

            'accessorial' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'hazmat' => self::$isHazardous, // Y / N ,

        ];

        if ($isEnabled) {
            $requestData['TLWeightThreshold'] = self::$quoteSettings['truckload_weight_threshold'] ?? '';
            $requestData['TLEquipmentType'] = self::getTruckLoadServiceType(self::$quoteSettings['truckload_option']) ?? 'Van';
            $requestData['quoteLTLAboveThreshold'] = isset(self::$quoteSettings['quote_ltl_above_threshold']) && self::$quoteSettings['quote_ltl_above_threshold'] ? '1' : '0';

            /*
             * Date Jun 10,2024*/
            //Truckload volume threshold settings
            $requestData['TLVolumeThreshold'] = self::$quoteSettings['truckload_cubic_volume_threshold'] ?? '';
            $requestData['quoteLTLAboveVolumeThreshold'] = self::$quoteSettings['quote_ltl_above_cubic_volume_threshold'] ?? false;

        }

        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForLTL($itemsArr, $requestData);

        //Here we are setting carrier API request curl timeout limit for WS
        $requestData = self::setAdditionalCommonParams($requestData);

        if (isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit'])) {
            $requestData['handlingUnitWeight'] = self::$quoteSettings['weight_of_handling_unit'];
        }
        if (isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit'])) {
            $requestData['maxWeightPerHandlingUnit'] = self::$quoteSettings['max_weight_per_handling_unit'];
        }

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    /**
     * It checks and set the accessorials for quotes request.
     *
     * @return array array of values.
     */
    public static function getAccessorialArray(): array
    {
        $accsArr = [];

        if (self::$isLiftgateEnabled) {
            $accsArr['LIFTGAT'] = 'LIFTGAT';
        }

        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'RESDEL';
        }

        if (!blank($accsArr)) {
            return array_values($accsArr);
        }

        return $accsArr;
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

            $lineItems[$key]['piecesOfLineItem'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';

            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';

            if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                self::$isHazardous = 'Y';
            }
        }

        return $lineItems;
    }

    /**
     * Returns packaged Items From 3dbin Pallet Packaging
     * @param $locId
     * @param $items
     * @return array
     */
    public static function packagedItemsFrom3dBin($locId, $items)
    {
        $packedItemsInBoxes = [];

        foreach (self::$itemsPalletPackaging[$locId]['boxes'] as $key => $box) {
            $boxDetail = $box['pallet_data'];

            $packedItemsInBoxes[$key]['lineItemPalletFlag'] = 1;
            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $packedItemsInBoxes[$key]['lineItemDescription'] = '';
            $packedItemsInBoxes[$key]['lineItemClass'] = $boxDetail['freight_class'] ?? '';

            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';

            [$totalLineItemPriceInBox, $insuranceEnabled, $hazardousEnabled] = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);

            if (!self::$insurance) {
                self::$insurance = $insuranceEnabled;
            }

            if (!self::$isHazardous) {
                self::$isHazardous = $hazardousEnabled ? 'Y' : 'N';
            }

            $packedItemsInBoxes[$key]['price'] = $totalLineItemPriceInBox;
        }

        return $packedItemsInBoxes;
    }


    /**
     * @param $enabledCarriers
     * @return bool
     */
    public static function isTruckLoadCarrierEnabled($enabledCarriers): bool
    {
        $isEnabled = false;
        $servicesCodes = array_keys(self::$truckloadCarriers);

        foreach ($enabledCarriers as $value) {
            if (in_array($value['value'], $servicesCodes)) {
                $isEnabled = true;
                break;
            }
        }

        return $isEnabled;
    }

    /**
     * @param $serviceType
     * @return string|null
     */
    public static function getTruckLoadServiceType($serviceType): ?string
    {
        return self::$truckloadCarriers[$serviceType] ?? null;
    }
}
