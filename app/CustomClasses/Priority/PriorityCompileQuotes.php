<?php

namespace App\CustomClasses\Priority;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class PriorityCompileQuotes extends LtlCompileQuotes
{
    public function __construct()
    {
        parent::__construct();
        self::$isHazardous = 'N';
    }

    /**
     * If the shipment is not LTL and the shipment is not eligible for LTL, then continue.
     *
     * @param settings array of settings for the provider
     * @param objectData
     *
     * @return an array of arrays.
     */
    public function getQuotesRequest($settings, $objectData)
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
     * It takes in a bunch of data, and returns a request array for WS
     *
     * @param settings This is the quote settings array.
     * @param items This is the array of items in the cart.
     * @param locId The location ID of the origin.
     */
    public static function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getPriorityEndPoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];

        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;

        $requestData = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'priority1',
            'carrier_mode' => 'pro',

            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,

            // -------------------------Carrier Credentials----------------

            'apiKey' => $connectionSettings['api_key'] ?? '',

            // -------------Sender Address------------- //

            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),

            // -------------Receiver Address------------- //

            'addressLine' => '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),

            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'accessorial' => self::getAccessorialArray(),

            'handlingUnitWeight' => isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit']) ? self::$quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit']) ? self::$quoteSettings['max_weight_per_handling_unit'] : '',
        ];

        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);

        Log::info('Priority Quotes Request ' . jsonEncode($requestData));

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    /**
     * If the value of the variable is true, then add the value to the array.
     *
     * @return An array of accessorials.
     */
    public static function getAccessorialArray()
    {
        $accsArr = [];

        if (self::$isLiftgateEnabled) {
            $accsArr['LGDEL'] = 'LGDEL';
        }

        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'RESDEL';
        }

        if (self::$isHazardous == 'Y') {
            $accsArr['HAZM'] = 'HAZM';
        }

        if (!blank($accsArr)) {
            return array_values($accsArr);
        }

        return $accsArr;
    }

    /**
     * If the location has a pallet packaging, then return the packaged items from the 3d bin
     * otherwise returs the normal items array
     *
     * @param items array of items
     * @param locId The location ID of the warehouse
     */
    public static function getCommodityDetails($items, $locId)
    {
        if (self::isPackagingExist(self::$itemsPalletPackaging, $locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }

        $lineItems = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['piecesOfLineItem'] = $item['quantity'] ?? '';

            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';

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
            $packedItemsInBoxes[$key]['lineItemClass'] = '';

            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            [$totalLineItemPriceInBox, $insuranceEnabled, $hazardousEnabled] = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);

            if (!self::$isHazardous) {
                self::$isHazardous = $hazardousEnabled ? 'Y' : 'N';
            }

            $packedItemsInBoxes[$key]['price'] = $totalLineItemPriceInBox;
        }

        return $packedItemsInBoxes;
    }

    /**
     * If the user has selected all days of the week, then set the variable  to true. Otherwise, set the
     * variable  to the days of the week the user has selected, and if the user has selected any days of the week,
     * set the variable  to false.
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
     * Gets Country Code
     * @param $country
     * @return string
     */
    public static function getCountryCode($country)
    {
        $country = strtolower($country);

        switch ($country) {
            case 'usa':
                $countryCode = 'USA';
                break;
            case 'us':
                $countryCode = 'USA';
                break;
            case 'ca':
                $countryCode = 'CAN';
                break;
            case 'can':
                $countryCode = 'CAN';
                break;
            default:
                $countryCode = strtoupper($country);
                break;
        }

        return $countryCode;
    }

}
