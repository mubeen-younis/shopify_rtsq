<?php


namespace App\CustomClasses\CdnLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CdnLogisticsCompileQuotes extends LtlCompileQuotes
{
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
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
//            Log::info('CDN logistics with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//
//            //Checking if shipment level rule applied, then moving to next shipment
//            if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('CDN logistics with installed provider ' . $installedProviderID . " fall in shipment level filter");
//                continue;
//            }
//
//            // Checking if shipment is ltl or fall in weight threshold then setting the request
//            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
//                continue;
//            }
//
//            self::$provRequestArray[$locId] = $this->getRequest($settings, $itemDetails, $locId);
//        }
//        return self::$provRequestArray;
//
//    }


    public function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getCdnLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $requestData = array(
            'requestKey' => md5(time()),
            'carrierName' => 'cdnLogistics',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            /*'userName' => '94487',
            'password' => 'blazer13',
            'proNumber' => '94487',*/
            'userName' => $connectionSettings['username'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'proNumber' => $connectionSettings['account_number'] ?? '',
            /*  'senderCity' => 'Gardena',
              'senderState' => 'CA',
              'senderZip' => '90249',
              'senderCountryCode' => 'US',*/
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            'Accessorial' => self::getAccessorialArray($locationInfo),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'handlingUnitWeight' => isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit']) ? self::$quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit']) ? self::$quoteSettings['max_weight_per_handling_unit'] : '',
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
        );

        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForLTL($itemsArr, $requestData);
        //Here we are setting carrier API request curl timeout limit for WS
        $requestData = self::setAdditionalCommonParams($requestData);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);

    }

    public static function getAccessorialArray($locationInfo)
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LIFT'] = 'Lift Gate Service';
        }
        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'RESIDENTIAL DELIVERY';
        }
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == true) {
            $accsArr['HAZ'] = 'HAZARDOUS MATERIAL';
        }
        return $accsArr;
    }

    public static function getCommodityDetails($items, $locId)
    {
        if (self::isPackagingExist(self::$itemsPalletPackaging, $locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemQuantity'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        $wsItemInfo['handlingUnitDetails'] = $lineItems;
        return $wsItemInfo;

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
            $packedItemsInBoxes[$key]['lineItemQuantity'] = 1;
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

        }
        $wsItemInfo['handlingUnitDetails'] = $packedItemsInBoxes;
        return $wsItemInfo;
    }


}
