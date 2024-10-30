<?php


namespace App\CustomClasses\Saia;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class SaiaCompileQuotes extends LtlCompileQuotes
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
//            Log::info('SAIA with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//
//            //Checking if shipment level rule applied, then moving to next shipment
//            if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('SAIA with installed provider ' . $installedProviderID . " fall in shipment level filter");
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
        $endPoint = self::$protocol . Endpoints::getSaiaEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $appType = !empty($connectionSettings['third_party_account_number']) ? 'ThirdParty' : 'Outbound';
        $requestData = array(
            'requestKey' => md5(time()),
            'carrierName' => 'saia',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'application' => $appType, // Inbound, Outbound, ThirdParty
            'accountNumber' => $connectionSettings['account_number'],
            'userID' => $connectionSettings['username'],
            'password' => $connectionSettings['password'],
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            'accessorial' => self::getAccessorialArray($locationInfo),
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


    /**
     * @param $locationInfo
     * @return array
     */
    public static function getAccessorialArray($locationInfo): array
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LIFT'] = 'LiftgateService';
        }
        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'ResidentialDelivery';
        }
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == true) {
            $accsArr['HAZ'] = 'Hazardous';
        }
        return array_values($accsArr);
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
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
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

        }
        return $packedItemsInBoxes;
    }
}
