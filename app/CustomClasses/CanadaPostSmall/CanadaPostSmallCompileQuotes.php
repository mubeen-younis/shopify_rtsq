<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\SmallCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Arr;

class CanadaPostSmallCompileQuotes extends SmallCompileQuotes
{

    public function __construct()
    {
        parent::__construct();
    }

    /**
     * It returns the result of the function getQuotesRequestArray()
     *
     * @param settings
     * @param objectData
     *
     * @return An instance of the class.
     */
    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }

    /**
     * If the shipment is not parcel, continue. Otherwise, set the request array.
     *
     * @param settings array of settings for the carrier
     * @param objectData
     *
     * @return an array of arrays.
     */
    public function getQuotesRequestArray($settings, $objectData)
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];

        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_shipment_parcel']) {
                continue;
            }

            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }

        return self::$provRequestArray;
    }

    /**
     * I'm trying to get the value of the variable ['commdityDetails'] and I'm not sure how to do it
     *
     * @param settings This is the settings array that is saved in the database.
     * @param items This is the array of items that are being shipped.
     * @param locId The location ID of the store.
     */
    public static function getRequest($settings, $items, $locId)
    {

        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::setHazardousFlag($locationInfo);
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];

        $endPoint = self::$protocol . Endpoints::getCanadaPostEndPoint();
        $requestData = array(
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),

            // -------------Carrier type and Status------------- //

            'username' => self::$connectionSettings['username'] ?? '', // Required
            'password' => self::$connectionSettings['password'] ?? '', // Required

            'customerNumber' => self::$connectionSettings['customer_number'] ?? '', // Required
            'contractId' => self::$connectionSettings['contract_id'] ?? '', // Optional
            // 'test' for sandbox key number(username & password) or 'pro' production for key number(username & password)
            // production endpoint will be used if this is not provided
            'accessLevel' => 'pro',

            // -------------Carrier type and Status------------- //

            'carrierName' => 'canadaPost',
            'carrier_mode' => 'pro', // use test / pro
            'serverName' => self::$shop, // use test / pro

            /*
            comment "dont_auth" if you want Authentication.
            Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',

            // -------------Sender Address------------- //

            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => str_replace(' ', '', $locationInfo['zip_code']) ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //

            'addressLine' => '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => str_replace(' ', '', self::$destination['postal_code']) ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            // ------------commdityDetails-------------- //
            'commdityDetails' => self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId),
        );

        $requestData = array_merge($requestData, self::getCredentialDetails());

        if (self::$insuranceEnabled) {
            $requestData['prefferedCurrency'] = self::$currency; //'USD';
            $requestData['includeDeclaredValue'] = 1;
        }

        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }

        if (!self::$packagingEnabled) {
            $requestData['packagesType'] = self::$packagingDisabledMode;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);

        /*Added this condition to replace product level offset days with quote settings offset days*/
        $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
        if (!empty($cutOffDetails) && $productLevelOffsetDays > 0) {
            $cutOffDetails['shipmentOffsetDays'] = $productLevelOffsetDays;
        }
        
        $requestData = array_merge($requestData, $cutOffDetails);

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    /**
     * If the connection settings are not set, return an empty array. Otherwise, return the connection settings.
     *
     * @return An array of credentials.
     */
    public static function getCredentialDetails()
    {
        $cred = [];

        // -------------Carrier Credentials------------- //
        $cred['username'] = self::$connectionSettings['username'] ?? '';
        $cred['password'] = self::$connectionSettings['password'] ?? '';
        $cred['customer_number'] = self::$connectionSettings['customer_number'] ?? '';

        return $cred;
    }

    /**
     * If the user has selected all days of the week, then set the variable  to true. Otherwise, set the
     * variable  to the days of the week selected by the user. If the user has selected no days of the week, then
     * set the variable  to true.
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
     * It takes an array of items, and returns an array of items
     *
     * @param items array of items
     * @param locId The location ID of the warehouse
     */
    public static function getLineItemsAndSetInsuranceDetails($items, $locId)
    {
        if (self::isPackagingExist($locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }

        $lineItems = [];
        self::$girth = 0;
        self::$shipmentWeight = 0;
        self::$insuredItems = [];

        foreach ($items as $key => $item) {
            $length = $item['length'] ?? 0;
            $width = $item['width'] ?? 0;
            $height = $item['height'] ?? 0;
            $weight = $item['weight'] ?? 0;

            $lineItems[$key]['lineItemHeight'] = strval($height);
            $lineItems[$key]['lineItemWidth'] = strval($width);
            $lineItems[$key]['lineItemLength'] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            $lineItems[$key]['lineItemWeight'] = $weight;
            $lineItems[$key]['piecesOfLineItem'] = strval($item['quantity']);
            $lineItems[$key]['lineItemPrice'] = $item['price'];

            $lineItems[$key]['ship_item_alone'] = 0;
            $lineItems[$key]['vertical_rotation'] = 0;
            $lineItems[$key]['shipBinAlone'] = 0;

        }

        return $lineItems;
    }

    /**
     * If the variable  is true and the array  has a key of  and the array
     * [] has a key of 'canada_post' and the array []['canada_post'] has a key of
     * 'boxes' and the array []['canada_post']['boxes'] is not blank, then return true. Otherwise,
     * return false.
     *
     * @param locId The location ID of the item.
     */
    public static function isPackagingExist($locId)
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['canada_post']['boxes']) && !blank(self::$itemsPackaging[$locId]['canada_post']['boxes']))) {
            return true;
        }
        return false;
    }

    /**
     * It takes an array of items and returns an array of items that have been packaged into boxes
     *
     * @param locId The location ID of the warehouse where the order is being shipped from.
     * @param items array of items in the order
     */
    public static function packagedItemsFrom3dBin($locId, $items)
    {
        self::$shipmentWeight = 0;
        $packedItemsInBoxes = [];

        $itemsPackedInBoxes = self::$itemsPackaging[$locId]['canada_post']['boxes'] ?? [];

        foreach ($itemsPackedInBoxes as $key => $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];

            $packedItemsInBoxes[$key]['ship_item_alone'] = 1;
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            self::$shipmentWeight += $boxDetail['comulative_weight'];
            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes[$key]['lineItemPrice'] = $totalLineItemPriceInBox;
        }

        return $packedItemsInBoxes;
    }

    /**
     * It takes a box and a list of items, and returns the sum of the prices of the items in the box.
     *
     * @param box This is the box that we're currently working with.
     * @param items
     */
    public static function sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items)
    {
        $sum = 0;
        $items = collect($items);
        $packedItems = $box['items'];

        foreach ($packedItems as $packedItem) {
            $itemDetail = $items->where('id', $packedItem['id'])->first();

            if (isset($itemDetail['price'])) {
                $sum += $itemDetail['price'];
            }

            if (isset($itemDetail['insurance']) && $itemDetail['insurance'] == 1) {
                self::$insuranceEnabled = true;
            }
        }

        return $sum;
    }

    /**
     * If the origin and destination countries are the same, return the domestic services array, otherwise return the
     * international services array
     *
     * @param originDestination
     *
     * @return An array of services.
     */
    public static function getServicesArray($originDestination)
    {
        $activeServices = ($originDestination['origin_country'] == $originDestination['destination_country']) ? (!empty(self::$quoteSettings['services']['domestic']) ? self::$quoteSettings['services']['domestic'] : []) : (!empty(self::$quoteSettings['services']['international']) ? self::$quoteSettings['services']['international'] : []);

        return $activeServices;
    }

    /**
     * If the package is hazardous, add the accessorial 'DANGEROUS_GOODS' to the array of accessorials.
     *
     * @return An array of strings.
     */
    public static function getAccessorials()
    {
        $accessorials = [];

        if (self::$isHazardous) {
            $accessorials[] = 'DANGEROUS_GOODS';
        }

        return $accessorials;
    }

    /**
     * If the storeDateTime is not set, then use the current date and time, otherwise use the storeDateTime.
     *
     * @param settings This is the settings array that is passed to the provider.
     *
     * @return The return value is the date and time of the shipment.
     */
    public static function getShipDateTime($settings)
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);
    }

    /**
     * It takes a state name and returns the state code
     *
     * @param state The state you want to get the code for.
     *
     * @return The state code for the state passed in.
     */
    public static function getStateCode($state)
    {
        $stateCode = $state;
        $state = strtolower($state);

        switch ($state) {
            case 'nsw':
                $stateCode = 'NS';
                break;
            case 'qld':
                $stateCode = 'QL';
                break;
            case 'tas':
                $stateCode = 'TS';
                break;
            case 'vic':
                $stateCode = 'VI';
                break;
            case 'act':
                $stateCode = 'CT';
                break;
            default:
                $stateCode = strtoupper($state);
                break;
        }

        return $stateCode;
    }

    /**
     * If the location is hazardous, set the isHazardous flag to true, otherwise set it to false.
     *
     * @param locationInfo array
     */
    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }

        self::$isHazardous = false;
    }

}
