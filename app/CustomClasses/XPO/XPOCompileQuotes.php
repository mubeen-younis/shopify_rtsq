<?php


namespace App\CustomClasses\XPO;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Facades\Log;

class XPOCompileQuotes extends LtlCompileQuotes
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
    public function getQuotesRequest($settings, $objectData)
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];
        $quoteSettings = jsonDecode($settings['quote_settings'], true);
        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, $quoteSettings['weight_threshold_limit'] ?? "")) {
                continue;
            }
            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }
        return self::$provRequestArray;

    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];

        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery']) ||
        (self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        self::$insideDeliveryAsOption = !empty(self::$quoteSettings) &&
        self::$quoteSettings['inside_delivery_as_option'] ? true : false;
        $endPoint = self::$protocol . Endpoints::getXPOEndpoint();
        $data = array(
            'UserName' => $connectionSettings['username'],
            'Password' => $connectionSettings['password'],
            'CUSTNMBR' => $connectionSettings['customer_account_number'],
            'thirdPartyAccountNumber' => $connectionSettings['bill_to_account_number'],
            'requestType' => $locationInfo['zip_code'] !== $connectionSettings['billing_postal_code'] ? "thirdParty" : "shipper",
            'physicalZipCode' => $connectionSettings['billing_postal_code'],
            'dont_auth' => '1',
            'platform' => 'shopify',
            'carrierName' => 'xpoLogistics',
            'carrier_mode' => 'pro',
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => !empty($locationInfo['country']) ? self::getCountryCode($locationInfo['country']) : '',
            'requestKey' => md5(time()),
            'receiverLineAddress' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => !empty(self::$destination['country']) ? self::getCountryCode(self::$destination['country']) : '',
            'shipmentDate' => date("d/m/Y"),
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'Accessorial' => self::getAccessorialArray(),
            'unique_key' => md5(time()),
            'sever_name' => self::$shop,
            'holdAtTerminal' => self::$quoteSettings['hold_at_terminal'] ?? false
        );

        if (!empty($connectionSettings['api_key'])) {
            $data['basicAccessToken'] = $connectionSettings['api_key'];
            $data['xpoApiVersion'] = '1.0';

        }

        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $data['shipmentWeekDays'] = self::$shipDays;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        /*Added this to replace quote settings offset days with product level offset days*/
        $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
        $cutOffDetails = ProvidersHelperTrait::shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays);

        $data = array_merge($data, $cutOffDetails);

        if (isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit'])) {
            $data['handlingUnitWeight'] = self::$quoteSettings['weight_of_handling_unit'];
        }
        if (isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit'])) {
            $data['maxWeightPerHandlingUnit'] = self::$quoteSettings['max_weight_per_handling_unit'];
        }

        Log::info('XPO Request ' . jsonEncode($data));
        return CarrierProviders::getRequestArray($endPoint, $data, []);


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
            $lineItems[$key]['lineItemQuantity'] = $item['quantity'] ?? '';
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
            $packedItemsInBoxes[$key]['lineItemQuantity'] = 1;
            $packedItemsInBoxes[$key]['lineItemClass'] = '';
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
     * @return array
     */
    public static function getAccessorialArray(): array
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['DLG'] = "DLG";
        }
        if (self::$insideDeliveryAsOption) {
            $accsArr['DID'] = "DID";

        }
        if (self::$isResidential) {
            $accsArr['RSD'] = "RSD";

        }

        if (self::$isHazardous) {
            $accsArr['ZHM'] = "ZHM";

        }
        return $accsArr;
    }

    /**
     * @param $country
     * @return string
     */
    public static function getCountryCode($country)
    {
        $country = strtolower($country);
        switch ($country) {
            case 'can':
                $countryCode = 'CA';
                break;
            case 'canada':
                $countryCode = 'CA';
                break;
            default:
                $countryCode = strtoupper($country);
                break;
        }
        return $countryCode;
    }


    /**
     * @param $settings
     * @return array
     */
    public static function getShipDateTime($settings): array
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }


    /**
     * @return void
     */
    public static function whatDaysStoreShipOrder()
    {
        if (isset(self::$quoteSettings['all_week_days_select']) && self::$quoteSettings['all_week_days_select'] == true) {
            self::$shipAllDays = true;
        } else {
            self::$shipDays = self::$quoteSettings['week_days'] ?? [];
            if (!blank(self::$shipDays)) {
                self::$shipAllDays = false;
            } else {
                self::$shipAllDays = true;
            }
        }
    }


}
