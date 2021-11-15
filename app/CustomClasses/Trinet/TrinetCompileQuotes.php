<?php

namespace App\CustomClasses\Trinet;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Arr;

class TrinetCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $isHazardous = false;
    protected static $quoteSettings = [];
    protected static $insuranceEnabled = false;
    protected static $insuredItems = [];
    /**
     * @var false
     */
    protected static $isAutoResidential = false;

    protected static $girth = 0;
    protected static $shipmentWeight = 0;
    protected static $currency = '';
    /**
     * Check whether all days are selected
     * @var bool
     */
    protected static $shipAllDays;

    /**
     * Days on which store ship orders
     * @var array
     */
    protected static $shipDays;
    protected static $packagingEnabled;
    protected static $itemsPackaging;
    protected static $isEligibleForOneRate;

    public function __construct()
    {
        self::$shop = '';
        self::$destination = [];
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isLiftgateEnabled = false;
        self::$isResidential = false;
        self::$isHazardous = false;
        self::$quoteSettings = [];
        self::$insuranceEnabled = false;
        self::$insuredItems = [];
        self::$isAutoResidential = false;
        self::$girth = 0;
        self::$shipmentWeight = 0;
        self::$currency = '';
        self::$shipAllDays = true;
        self::$shipDays = [];
        self::$packagingEnabled = false;
        self::$itemsPackaging = [];
        self::$isEligibleForOneRate = false;
    }

    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }

    public function getQuotesRequestArray($settings, $objectData)
    {
        self::$shop = $objectData['shop'];
        self::$currency = $objectData['currency'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        self::$packagingEnabled = $objectData['packagingEnabled'] ?? false;
        self::$itemsPackaging = $objectData['itemsPackaging'] ?? [];
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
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
            'accountNo' => $connectionSettings['account_number'] ?? '',

            'requestVersion' => 2.0,
            'requestKey' => '1146df11344633ss34d22',
            'serverName' => self::$shop, // use test / pro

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
            'residentialDelivery' => 0,
            'unique_key' => '0d531ef20ad4d47642efc27f338cd4a7',
        );

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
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
            $quantity = $item['quantity'] ?? 0;

            $lineItems = [];

            $lineItems[$locId][$key]['shipAsOwnPackage'] = 0;
            $lineItems[$locId][$key]['lineItemHeight'] = strval($height);
            $lineItems[$locId][$key]['lineItemWidth'] = strval($width);
            $lineItems[$locId][$key]['lineItemLength'] = strval($length);
            $lineItems[$locId][$key]['lineItemWeight'] = $weight;
            $lineItems[$locId][$key]['piecesOfLineItem'] = 1;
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
            // $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            // $packedItemsInBoxes['price'][] = $totalLineItemPriceInBox;
            // if (self::$insuranceEnabled) {
            //     self::$insuredItems['is_insurance_active'][] = 1;
            //     self::$insuredItems['insured_price'][] = $totalLineItemPriceInBox > 0 ? $totalLineItemPriceInBox / 100 : 0;
            // } else {
            //     self::$insuredItems['is_insurance_active'][] = 0;
            //     self::$insuredItems['insured_price'][] = 0;
            // }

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

    public static function getRequestByTypes($request, $endPoint)
    {
        $requests = [];
        if (self::isStandardServiceEnabled()) {
            $requests['normal'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestBytype($request, 'normal'), []);
        }

        // Build the one rate request
        if (!empty($request['rate_type']['one_rate_pricing'])) {
            $requests['one_rate'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestBytype($request, 'one_rate'), []);
        }

        $residential = self::$isResidential == true ? 'Y' : (self::$isAutoResidential == true ? 'Y' : 'N');
        if ($residential == 'Y') {
            $premiumHDServices = ['date_certain' => 'HOME_DELIVERY_DATE_CERTAIN', 'evening' => 'HOME_DELIVERY_EVENING', 'appointment' => 'HOME_DELIVERY_APPOINTMENT'];
            foreach ($premiumHDServices as $type => $premiumHDService) {
                if (isset(self::$quoteSettings['services']['domestic'][$premiumHDService]) && self::$quoteSettings['services']['domestic'][$premiumHDService] == true) {
                    $requests[$type] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestBytype($request, $type), []);
                }
            }
        }

        // If smart post is enabled than create a new request for other domestic services
        if (isset(self::$quoteSettings['services']['domestic']['SMART_POST']) && self::$quoteSettings['services']['domestic']['SMART_POST'] == true) {
            $requests['smart_post'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestBytype($request, 'smart_post'), []);
        }
        return $requests;
    }

    public static function getFilteredRequestBytype($requestData, $type)
    {
        switch ($type) {
            case 'normal':
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type', 'smartPOST']);
                break;
            case 'one_rate':
                unset($requestData['rate_type']['weight_based_pricing']);
                unset($requestData['smartPOST']);
                break;
            case 'smart_post':
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type']);
                break;
            default:
                // for home delivery special services − Premium services
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type', 'smartPOST']);
                $requestData['isHomeDeliveryPremiumService'] = 1;
                $requestData['homeDeliveryPremiumType'] = strtoupper($type); // We need to pass it in upper case
                /*$requestData['recipientPhoneNumber'] = !empty($this->postData->rate->destination->phone) ?
                $this->postData->rate->destination->phone : '985574564';*/
                break;
        }
        return $requestData;
    }

    public static function getCountryCode($country)
    {
        $countryCode = $country;
        $country = strtolower($country);
        switch ($country) {
            case 'usa':
                $countryCode = 'US';
                break;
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

    public static function isStandardServiceEnabled()
    {
        $isEnabled = false;
        $serviceArray = self::$quoteSettings['services'] ?? [];
        if (!empty($serviceArray)) {
            $specialServices = ['HOME_DELIVERY_DATE_CERTAIN', 'HOME_DELIVERY_EVENING', 'HOME_DELIVERY_APPOINTMENT', 'SMART_POST'];
            $activeDomServices = ProvidersHelperTrait::getEnabledServices($serviceArray['domestic']);
            if (count(array_diff($activeDomServices, $specialServices)) > 0) {
                $isEnabled = true;
            }
            if (count($serviceArray['international']) > 0) {
                $isEnabled = true;
            }
        }

        return $isEnabled;
    }

    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }
        self::$isHazardous = false;
    }
}
