<?php


namespace App\CustomClasses\RANDL;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

class RANDLCompileQuotes extends LtlCompileQuotes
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
//
//        $installedProviderID = $settings['installed_provider_id'];
//        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
//        //Installed provider fall in hide method by cart rule
//        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
//            Log::info('RANDL with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//            //Checking if shipment level rule applied, then moving to next shipment
//            if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('RANDL with installed provider ' . $installedProviderID . " fall in shipment level filter");
//                continue;
//            }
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
     * @param $params
     * @return array
     */
    public function getRequest($settings, $items, $locId): array
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery']) ||
        (self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        self::$insideDeliveryAsOption = !empty(self::$quoteSettings['inside_delivery_as_option']) && self::$quoteSettings['inside_delivery_as_option'];

        $holdAtTerminal = (isset(self::$quoteSettings['hold_at_terminal']) && self::$quoteSettings['hold_at_terminal']) ||
            (isset(self::$quoteSettings['randl_standard_service_htm']) && self::$quoteSettings['randl_standard_service_htm']) ||
            (isset(self::$quoteSettings['randl_guaranteed_am_htm']) && self::$quoteSettings['randl_guaranteed_am_htm']) ||
            (isset(self::$quoteSettings['randl_guaranteed_pm_htm']) && self::$quoteSettings['randl_guaranteed_pm_htm']) ||
            (isset(self::$quoteSettings['randl_hourly_window_htm']) && self::$quoteSettings['randl_hourly_window_htm']);

        $endPoint = self::$protocol . Endpoints::getRANDLEndpoint();
        $requestData = array(
            'UserName' => $connectionSettings['username'] ?? '',
            'Password' => $connectionSettings['password'] ?? '',
            'APIKey' => $connectionSettings['authentication_key'] ?? '',
            'AccountNumber' => $connectionSettings['randl_account_number'] ?? '',
            'dont_auth' => '1',
            'ApiVersion' => '2.0',
            'platform' => 'shopify',
            'carrierName' => 'rnl',
            'carrier_mode' => 'pro',
            'QuoteType' => 'Domestic',
            'collectOnDeliveryAmount' => '0',
            'DeclaredValue' => '0',
            'overDimensionPcs' => '0',
            'residentialDelivery' => self::$isResidential ? 'Y' : 'N',
            'liftgateDelivery' => self::$isLiftgateEnabled ? 'Y' : 'N',
            'insideDelAsAnOption' => self::$insideDeliveryAsOption ? '1' : '0',
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => !empty($locationInfo['country']) ? self::getCountryCode($locationInfo['country']) : '',
            // pallet parameters from settings.
            'palletCode' => self::$quoteSettings['selected_pallet'] ?? '',
            'palletWeight' => self::$quoteSettings['max_weight_per_pallet'] ?? '',
            //----------------------------

            'requestKey' => md5(time()),
            'receiverLineAddress' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => !empty(self::$destination['country']) ? self::getCountryCode(self::$destination['country']) : '',
            'shipmentDate' => date("d/m/Y"),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
            'hazmat' => self::$isHazardous ? 'Y' : 'N',
            'holdAtTerminal' => $holdAtTerminal
        );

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
        Log::info('RandL Request ' . jsonEncode($requestData));
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);


    }


    /**
     * Returns Line Item Details
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getCommodityDetails($items, $locId): array
    {
        /*IF Pallet Packging is Enabled*/
        if (self::isPackagingExist(self::$itemsPalletPackaging, $locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['piecesOfLineItem'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            if (!self::$isHazardous) {
                if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                    self::$isHazardous = true;
                }
            }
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
    public static function packagedItemsFrom3dBin($locId, $items): array
    {
        $packedItemsInBoxes = [];
        foreach (self::$itemsPalletPackaging[$locId]['boxes'] as $key => $box) {
            $boxDetail = $box['pallet_data'];
            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $packedItemsInBoxes[$key]['lineItemPalletFlag'] = 1;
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
                self::$isHazardous = $hazardousEnabled;
            }
            $packedItemsInBoxes[$key]['price'] = $totalLineItemPriceInBox;
        }
        $wsItemInfo['handlingUnitDetails'] = $packedItemsInBoxes;
        return $wsItemInfo;
    }

    /**
     * @param $country
     * @return string
     */
    public static function getCountryCode($country): string
    {
        $country = strtolower($country);
        switch ($country) {
            case 'us':
                $countryCode = 'USA';
                break;
            case 'canada':
            case 'can':
                $countryCode = 'CA';
                break;
            default:
                $countryCode = strtoupper($country);
                break;
        }
        return $countryCode;
    }

}
