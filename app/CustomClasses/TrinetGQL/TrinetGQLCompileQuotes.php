<?php

namespace App\CustomClasses\TrinetGQL;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\SmallCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Arr;

class TrinetGQLCompileQuotes extends SmallCompileQuotes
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
     * If the shipment is not parcel, then continue, otherwise set the request array.
     *
     * @param settings array of settings for the carrier
     * @param objectData
     *
     * @return The return value is an array of arrays.
     */
    public function getQuotesRequestArray($settings, $objectData)
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];
        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl or fall in weight threshold then setting the request
            if (!$itemDetails['is_shipment_parcel']) {
                continue;
            }
            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }
        return self::$provRequestArray;
    }

    /**
     * It takes the data from the form, and sends it to the API
     *
     * @param settings The settings for the carrier.
     * @param items This is the array of items that are being shipped.
     * @param locId The location ID of the store.
     */
    public static function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];

        self::setHazardousFlag($locationInfo);
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        $endPoint = self::$protocol . Endpoints::getTrinetEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //
            /*  carrierName is mendatory to get quotes for specific Carrier. */
            'carrierName' => 'trinetExpress', // purolator
            'carrierMode' => 'pro', // use test / pro
            'carrierType' => 'small',

            // -------------Carrier Credentials------------- //
            'username' => $connectionSettings['username'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'contactId' => $connectionSettings['contact_id'] ?? '',
            'apiVersion' => '2.0',
            'requestVersion' => '2.0',
            'requestKey' => '1146df11344633ss34d22',
            'serverName' => self::$shop,

            /*
            comment "dont_auth" if you want Authentication.
            Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify', //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'originAddress' => array(
                $locId => array(
                    'senderAddressLine' => $locationInfo['address'] ?? 'sender Address Line 1',
                    'senderCity' => $locationInfo['city'] ?? '',
                    'senderState' => $locationInfo['state'] ?? '',
                    'senderZip' => $locationInfo['zip_code'] ?? '',
                    'senderCountryCode' => $locationInfo['country'] ?? null,
                ),
            ),
            'commdityDetails' => self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId),

            // -------------Receiver Address------------- //
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            // ------------- Address Lines --------------- //
            'addressLine' => self::$destination['address1'] ?? '',
            'addressLine2' => self::$destination['address2'] ?? '',

            // ========== Residential Delivery ==========
            //'residentialDelivery' => self::$isResidential == true || self::$isAutoResidential ? 1 : 0, // No residential delivery in trinet
            'unique_key' => '0d531ef20ad4d47642efc27f338cd4a7',
        );

        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }

        if (!self::$packagingEnabled) {
            $requestData['packagesType'] = self::$packagingDisabledMode;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    /**
     * It takes an array of items, and returns an array of items
     *
     * @param items array of items
     * @param locId The location ID of the warehouse where the items are being shipped from.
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
            $quantity = $item['quantity'] ?? 0;

            $lineItems = [];

            $lineItems[$locId][$key]['shipAsOwnPackage'] = 0;
            $lineItems[$locId][$key]['lineItemHeight'] = strval($height);
            $lineItems[$locId][$key]['lineItemWidth'] = strval($width);
            $lineItems[$locId][$key]['lineItemLength'] = strval($length);
            $lineItems[$locId][$key]['lineItemWeight'] = $weight;
            $lineItems[$locId][$key]['piecesOfLineItem'] = $quantity;
        }

        return $lineItems;
    }

    /**
     * If packaging is enabled and the location id is set and the boxes are not blank, then return true
     *
     * @param locId The location ID of the item
     */
    public static function isPackagingExist($locId)
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['boxes']) && !blank(self::$itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }

    /**
     * It takes a list of items and returns a list of boxes
     *
     * @param locId The location id of the warehouse
     * @param items array of items to be packed
     */
    public static function packagedItemsFrom3dBin($locId, $items)
    {
        $packedItemsInBoxes = [];
        foreach (self::$itemsPackaging[$locId]['boxes'] as $key => $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
            $packedItemsInBoxes[$locId][$key]['ship_item_alone'] = 1;
            $packedItemsInBoxes[$locId][$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$locId][$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$locId][$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes[$locId][$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes[$locId][$key]['piecesOfLineItem'] = 1;
        }
        return $packedItemsInBoxes;
    }

    /**
     * If the origin and destination countries are the same, use the domestic services array, otherwise use the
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
     * If the user has selected all days of the week, then set the variable  to true. Otherwise, set the
     * variable  to the days of the week the user has selected, and set the variable  to false.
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
     * If the location is hazardous, set the isHazardous flag to true. Otherwise, set it to false.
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
