<?php


namespace App\CustomClasses\Estes;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class EstesCompileQuotes extends LtlCompileQuotes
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
    public function getQuotesRequest($settings, $objectData): array
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails)) {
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
        $endPoint = self::$protocol . Endpoints::getEstesEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
            (self::$quoteSettings['always_quote_lift_gate_delivery'] ||
                self::$quoteSettings['offer_lift_gate_delivery'] ||
                self::$isAutoResidential &&
                self::$quoteSettings['auto_detected_residential_addresses_Lfg']);
        $requestData = array(
            'requestKey' => md5(time()),
            'carrierName' => 'estes',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'version' => '2.0',
            'platform' => 'shopify',
            'Role' => 'S', //S= Shipper, C=  Consignee, T= ThirdParty
            'PaymentType' => 'P',


            'CUSTNMBR' => $connectionSettings['customer_number'],
            'UserName' => $connectionSettings['username'],
            'Password' => $connectionSettings['password'],
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',


            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'accessorials' => self::getAccessorialArray(),

            'handlingUnitWeight' => isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit']) ? self::$quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit']) ? self::$quoteSettings['max_weight_per_handling_unit'] : '',
            'unique_key' => md5(time()),
            'serverName' => self::$shop,

            'holdAtTerminal' => self::$quoteSettings['hold_at_terminal'] ?? false
        );
        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false && self::$quoteSettings['delivery_estimate_options'] != 1) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }
        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        /*Added this condition to replace product level offset days with quote settings offset days*/
        $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
        $cutOffDetails = ProvidersHelperTrait::shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays);

        $requestData = array_merge($requestData, $cutOffDetails);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);

    }


    /**
     * @return array
     */
    public static function getAccessorialArray(): array
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LGATE'] = 'LGATE';
        }
        if (self::$isResidential) {
            $accsArr['HD'] = 'HD';
        }
        if (self::$isHazardous) {
            $accsArr['HAZ'] = 'HAZ';
        }
        return array_values($accsArr);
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
            $lineItems[$key]['lineItemPieceType'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['lineItemPackageType'] = 'Pallet';
            if (!self::$isHazardous) {
                if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                    self::$isHazardous = true;
                }
            }
        }
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'][0]['lineItemDetails']['wsLineItem'] = $lineItems;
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
            $packedItemsInBoxes[$key]['lineItemPieceType'] = '';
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
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'][0]['lineItemDetails']['wsLineItem'] = $packedItemsInBoxes;
        return $wsItemInfo;
    }

    /**
     * Sets SHip days of orders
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


    /**
     * Get Store Datetime
     * @param $settings
     * @return array
     */
    public static function getShipDateTime($settings): array
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }
}
