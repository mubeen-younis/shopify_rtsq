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

    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }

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
     * @param $params
     * @return array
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
            'contractId' => '', // Optional
            // 'test' for sandbox key number(username & password) or 'pro' production for key number(username & password)
            // production endpoint will be used if this is not provided
            'accessLevel' => self::$connectionSettings['access_level'] == 1 ? 'test' : 'pro',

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

            // packaging options

            'unpackaged' => false, // true or false
            'mailingTube' => false, // true or false

            // -------------Sender Address------------- //

            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //

            'addressLine' => '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            // api options will go here
            //    'accessorial' =>
            //    array (
            //        'SO',
            //    ),

            // ------------commdityDetails-------------- //
            'commdityDetails' => self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId),
        );

        $requestData = array_merge($requestData, self::getCredentialDetails());
        $requestData['product_insurance_active'] = self::$insuranceEnabled ?? false;

        if (self::$insuranceEnabled) {
            $requestData['includeInsuranceValue'] = 1;
            $requestData['prefferedCurrency'] = self::$currency; //'USD';
            $requestData['includeDeclaredValue'] = 1;
        }

        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);
        // $activeServices = self::getActiveServices($requestData);
        $activeServices = [];
        $requestData = array_merge($requestData, $activeServices);

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }

    public static function getCredentialDetails()
    {
        $cred = [];

        // -------------Carrier Credentials------------- //
        $cred['username'] = self::$connectionSettings['username'] ?? '';
        $cred['password'] = self::$connectionSettings['password'] ?? '';
        $cred['customer_number'] = self::$connectionSettings['customer_number'] ?? '';

        return $cred;
    }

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

    public static function getActiveServices($requestData)
    {
        $originCountry = $requestData['ups_small_pkg_senderCountryCode'];
        $destinationCountry = $requestData['ups_small_pkg_receiver_countryCode'];
        $services = [
            //-----------surepost services--------------------
            'ups_small_surepost_less_than_1LB' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_LT_1LB'] ? 'yes' : 'no',
            'ups_small_surepost_1LB_or_greater' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_EG_1LB'] ? 'yes' : 'no',
            'ups_small_surepost_bpm' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_Bound_Printed_Matter'] ? 'yes' : 'no',
            'ups_small_surepost_media_mail' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_Media'] ? 'yes' : 'no',
            'ups_small_pkg_Ground_Freight_Pricing' => self::$quoteSettings['services']['contract']['shopify_UPS_Ground_with_Freight_Pricing'] ? 'yes' : 'no',
        ];
        if ($originCountry == 'US' && $destinationCountry == 'US') {
            $services['ups_small_pkg_3_Day_Select'] = self::$quoteSettings['services']['domestic']['shopify_UPS_3_Day_Select'] ? 'yes' : 'no';
            $services['ups_small_pkg_Ground'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Ground'] ? 'yes' : 'no';
            $services['ups_small_pkg_2nd_Day_Air'] = self::$quoteSettings['services']['domestic']['shopify_UPS_2nd_Day_PM'] ? 'yes' : 'no';
            $services['ups_small_pkg_2nd_Day_Air_AM'] = self::$quoteSettings['services']['domestic']['shopify_UPS_2nd_Day_AM'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Air'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air_Saver'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Air_Saver'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air_Early_AM'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Early_AM'] ? 'yes' : 'no';
        } else {
            $services['ups_small_pkg_Standard'] = self::$quoteSettings['services']['international']['ups_standard_to_canada'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Express'] = self::$quoteSettings['services']['international']['ups_worldwide_express'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Express_Plus'] = self::$quoteSettings['services']['international']['ups_worldwide_express_plus'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Expedited'] = self::$quoteSettings['services']['international']['ups_worldwide_expedited'] ? 'yes' : 'no';
            $services['ups_small_pkg_Saver'] = self::$quoteSettings['services']['international']['ups_worldwide_saver'] ? 'yes' : 'no';
        }
        $services['ups_tnt'] = self::getTntDetails();
        return $services;

    }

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

            $lineItems[$key]['ship_item_alone'] = 0;
            $lineItems[$key]['lineItemHeight'] = strval($height);
            $lineItems[$key]['lineItemWidth'] = strval($width);
            $lineItems[$key]['lineItemLength'] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            $lineItems[$key]['lineItemWeight'] = $weight;
            $lineItems[$key]['piecesOfLineItem'] = strval($item['quantity']);

            // Insurance Filter
            if ($item['insurance'] == 1) {
                self::$insuranceEnabled = true;
                self::$insuredItems[$key]['is_insurance_active'] = 1;
                self::$insuredItems[$key]['insured_price'] = strval($item['price']) / 100;
            } else {
                self::$insuredItems[$key]['is_insurance_active'] = 0;
                self::$insuredItems[$key]['insured_price'] = 0;
            }
        }

        return $lineItems;
    }

    public static function isPackagingExist($locId)
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['boxes']) && !blank(self::$itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }

    public static function packagedItemsFrom3dBin($locId, $items)
    {
        self::$shipmentWeight = 0;
        $packedItemsInBoxes = [];

        foreach (self::$itemsPackaging[$locId]['boxes'] as $key => $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];

            $packedItemsInBoxes[$key]['ship_item_alone'] = 0;
            $packedItemsInBoxes[$key]['vertical_rotation'] = 0;
            $packedItemsInBoxes[$key]['shipBinAlone'] = 0;
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            self::$shipmentWeight += $boxDetail['comulative_weight'];
            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes[$key]['lineItemPrice'] = $totalLineItemPriceInBox;

            if (self::$insuranceEnabled) {
                self::$insuredItems[$key]['is_insurance_active'] = 1;
                self::$insuredItems[$key]['insured_price'] = $totalLineItemPriceInBox > 0 ? $totalLineItemPriceInBox / 100 : 0;
            } else {
                self::$insuredItems[$key]['is_insurance_active'] = 0;
                self::$insuredItems[$key]['insured_price'] = 0;
            }
        }

        return $packedItemsInBoxes;
    }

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

    public static function getTntDetails()
    {
        return
            [
            'access_key' => self::$connectionSettings['api_access_key'] ?? '',
            'user_id' => self::$connectionSettings['username'] ?? '',
            'password' => self::$connectionSettings['password'] ?? '',
            'weihgt' => array(
                0 => self::$shipmentWeight,
            ),
            'weihgt_code' => 'LBS',
            'pickup_date' => '20191108',
            // todo
            'total_packages_in_shipment' => '1',
            'currency_code' => 'USD',
            'monetary_value' => '10',
            'maximum_list_size' => '1',
            'saturday_delivery_info_request_indicator' => '1'];
    }

    public static function getServicesArray($originDestination)
    {
        $activeServices = ($originDestination['origin_country'] == $originDestination['destination_country']) ? (!empty(self::$quoteSettings['services']['domestic']) ? self::$quoteSettings['services']['domestic'] : []) : (!empty(self::$quoteSettings['services']['international']) ? self::$quoteSettings['services']['international'] : []);
        return $activeServices;
    }

    public static function getAccessorials()
    {
        $accessorials = [];
        if (self::$isLiftgateEnabled) {
            $accessorials[] = 'LIFTGATE_DELIVERY';
        }
        if (self::$isHazardous) {
            $accessorials[] = 'DANGEROUS_GOODS';
        }
        return $accessorials;
        /* 'accessorials' => array(
    'LIFTGATE_DELIVERY',
    ),*/
    }

    public static function getShipDateTime($settings)
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }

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

    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }
        self::$isHazardous = false;
    }

}
