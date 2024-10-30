<?php


namespace App\CustomClasses\TmsLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TmsLogisticsCompileQuotes extends LtlCompileQuotes
{
    public function __construct()
    {
        parent::__construct();
    }

//    /**
//     * @param $settings
//     * @param $objectData
//     * @return array
//     */
//    public function getQuotesRequest($settings, $objectData)
//    {
//        $this->setObjectDetails($objectData);
//        $originWithItems = $objectData['originWithItems'] ?? [];
//        self::$provRequestArray = [];
//
//        $installedProviderID = $settings['installed_provider_id'];
//        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
//        //Installed provider fall in hide method by cart rule
//        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
//            Log::info('TMS logistics with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//
//             //Checking if shipment level rule applied, then moving to next shipment
//             if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('TMS logistics with installed provider ' . $installedProviderID . " fall in shipment level filter");
//                continue;
//            }
//
//            // Checking if shipment is ltl or fall in weight threshold then setting the request
//            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
//                continue;
//            }
//            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
//        }
//        return self::$provRequestArray;
//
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
        $endPoint = self::$protocol . Endpoints::getTmsLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        $enabledCarriers = !empty($settings['installed_carriers']) ? jsonDecode($settings['installed_carriers'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $requestData = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'logisticallyTMS',
            'carrier_mode' => 'pro', // test, pro, getCarriers
            // ------------------------- Logistically TMS Api required parameters ----------------
            'apiKey' => $connectionSettings['apiKey'] ?? '',
            //    'apiKey' => 'h0j4l8a7tptk321zo', // wrong
            // customer carriers with ids will collect from get carriers API call
            'carrierIds' => self::getEnabledCarriers($enabledCarriers),

            //------------------------------------------------
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            //    'shipmentTerm' => 'third_party', //prepaid, third_party, dropship (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)
            'shipmentTerm' => 'third_party', //prepaid, third_party (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)

            'accessorial' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,
            'handlingUnitWeight' => isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit']) ? self::$quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit']) ? self::$quoteSettings['max_weight_per_handling_unit'] : '',

        ];

        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForLTL($itemsArr, $requestData);
        //Here we are setting carrier API request curl timeout limit for WS
        $requestData = self::setAdditionalCommonParams($requestData);

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);


    }

    /**
     * Setting Crrier Values as index and value of array
     * @param $enabledCarriers
     * @return array
     */
    public static function getEnabledCarriers($enabledCarriers): array
    {
        $enabledCarrierArr = [];
        foreach ($enabledCarriers as $carrier) {
            $enabledCarrierArr[$carrier['value']] = $carrier['value'];
        }
        return $enabledCarrierArr;
    }

    /**
     * @return array
     */
    public static function getAccessorialArray(): array
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr[] = 'delivery_liftgate_service';
        }
        if (self::$isResidential) {
            $accsArr[] = 'delivery_residential';
        }
        return $accsArr;
    }

    /**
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
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['isHazmat'] = !empty($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) ? '1' : '0';

            // $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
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
            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $packedItemsInBoxes[$key]['lineItemPalletFlag'] = 1;
            $packedItemsInBoxes[$key]['lineItemDescription'] = '';
            $packedItemsInBoxes[$key]['lineItemClass'] = $boxDetail['freight_class'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            [$totalLineItemPriceInBox, $insuranceEnabled, $hazardousEnabled] = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            if (!self::$insurance) {
                self::$insurance = $insuranceEnabled;
            }
            if (!self::$isHazardous) {
                self::$isHazardous = $hazardousEnabled ? 'Y' : 'N';
            }
            $packedItemsInBoxes[$key]['price'] = $totalLineItemPriceInBox;
            $packedItemsInBoxes[$key]['isHazmat'] = $hazardousEnabled ? '1' : '0';

        }
        return $packedItemsInBoxes;
    }

}
