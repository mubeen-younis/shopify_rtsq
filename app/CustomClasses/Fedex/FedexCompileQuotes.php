<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

class FedexCompileQuotes extends LtlCompileQuotes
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
//
//        $installedProviderID = $settings['installed_provider_id'];
//        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
//        //Installed provider fall in hide method by cart rule
//        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
//            Log::info('Fedex freight with installed provider ' . $installedProviderID . " fall in cart level filter");
//            return [];
//        }
//
//
//        foreach ($originWithItems as $locId => $itemDetails) {
//
//              //Checking if shipment level rule applied, then moving to next shipment
//              if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
//                Log::info('Fedex freight with installed provider ' . $installedProviderID . " fall in shipment level filter");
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
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $endPoint = self::$protocol . Endpoints::getFedexEndpoint();
        $billingCountry = $connectionSettings['billing_address']['country'] ?? null;
        $physicalCountry = $locationInfo['country'] ?? null;

        $holdAtTerminal = (isset(self::$quoteSettings['hold_at_terminal']) && self::$quoteSettings['hold_at_terminal']) ||
            (isset(self::$quoteSettings['fedex_freight_economy_htm']) && self::$quoteSettings['fedex_freight_economy_htm']) ||
            (isset(self::$quoteSettings['fedex_freight_priority_htm']) && self::$quoteSettings['fedex_freight_priority_htm']);

        $requestData = array(
            'requestKey' => md5(time()),
            'carrierName' => 'fedex',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'billingLineAddress' => $connectionSettings['billing_address']['address'] ?? '',
            'billingCity' => $connectionSettings['billing_address']['city'] ?? '',
            'billingState' => $connectionSettings['billing_address']['state'] ?? '',
            'billingZip' => $connectionSettings['billing_address']['zip_code'] ?? '',
            'billingCountry' => $billingCountry,
            'receiverLineAddress' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            'shippingChargesBy' => 'SENDER',
            'shippingChargesAccount' => $connectionSettings['shipper_account_number'] ?? '',
            'third_party_account' => $connectionSettings['third_party_account_number'] ?? '',
            'freightAccountType' => 'SENDER',
            'physicalAddress' => $locationInfo['address'] ?? '',
            'physicalCity' => $locationInfo['city'] ?? '',
            'physicalStateOrProvinceCode' => $locationInfo['state'] ?? '',
            'physicalPostalCode' => $locationInfo['zip_code'] ?? '',
            'physicalCountry' => $physicalCountry,
            'accountType' => self::checkIsShipper($locationInfo, $connectionSettings) ? 'shipper' : 'thirdParty', // thirdParty / shipper
            'shipmentDate' => date("d/m/Y"),
            'transactionId' => '1620844508',
            'role' => 'SHIPPER',
            'paymentType' => 'PREPAID',
            'CollectTermsType' => 'STANDARD',
            'Version' => self::getVersion(),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'accessorials' => self::getAccessorials(),
            'RESIDENTIAL_DELIVERY' => self::$isResidential ? 'Y' : 'N', // 'Y' or 'N'
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
            'holdAtTerminal' => $holdAtTerminal
        );

        if (isset($connectionSettings['api_type']) && $connectionSettings['api_type'] == 'new') {
            $requestData['clientId'] = $connectionSettings['fedex_auth_key'] ?? '';
            $requestData['clientSecret'] = $connectionSettings['fedex_secret_key'] ?? '';
            $requestData['requestForNewAPI'] = 1;
        } else {

            $requestData['key'] = $connectionSettings['authentication_key'] ?? '';
            $requestData['password'] = $connectionSettings['password'] ?? '';
            $requestData['AccountNumber'] = $connectionSettings['billing_account_number'] ?? '';
            $requestData['MeterNumber'] = $connectionSettings['meter_number'] ?? '';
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

        $discountEnable = (isset(self::$quoteSettings['account_discount']) && self::$quoteSettings['account_discount'] == 2) ? 1 : 0;
        $percentDiscount = isset(self::$quoteSettings['incentive_discount_percentage']) ? self::$quoteSettings['incentive_discount_percentage'] : '';

        if ($discountEnable == 1 && !blank($percentDiscount)) {
            $requestData['percentDiscount'] = $percentDiscount;
        }

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);


    }

    /**
     * Returns Version of API
     * @return string[]
     */
    public static function getVersion(): array
    {
        return [
            'ServiceId' => 'crs',
            'Major' => '18',
            'Intermediate' => '0',
            'Minor' => '0',
        ];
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
            $lineItems[$key]['lineItemPiece'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
            if (!self::$isHazardous) {
                if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                    self::$isHazardous = true;
                }
            }
        }
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'] = $lineItems;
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
            $packedItemsInBoxes[$key]['lineItemPiece'] = 1;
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
                self::$isHazardous = $hazardousEnabled;
            }
            $packedItemsInBoxes[$key]['price'] = $totalLineItemPriceInBox;
        }
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'] = $packedItemsInBoxes;
        return $wsItemInfo;
    }

    /**
     * @return array
     */
    public static function getAccessorials(): array
    {
        $accessorials = [];
        if (self::$isLiftgateEnabled) {
            $accessorials[] = 'LIFTGATE_DELIVERY';
        }
        if (self::$isHazardous) {
            $accessorials[] = 'DANGEROUS_GOODS';
        }
        return $accessorials;
    }

    /**
     * @param $locationInfo
     * @param $connectionSettings
     * @return bool
     */
    public static function checkIsShipper($locationInfo, $connectionSettings): bool
    {
        if (strtolower($locationInfo['zip_code']) == strtolower($connectionSettings['physical_address']['zip_code']) &&
            strtolower($locationInfo['city']) == strtolower($connectionSettings['physical_address']['city']) &&
            strtolower($locationInfo['state']) == strtolower($connectionSettings['physical_address']['state'])) {
            return true;
        }
        return false;
    }

}
