<?php


namespace App\CustomClasses\FedexSmall;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class FedexSmallCompileQuotes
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
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $endPoint = self::$protocol . Endpoints::getFedexSmallEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            // -------------Carrier Credentials------------- //
            'key' => $connectionSettings['authentication_key'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'AccountNumber' => $connectionSettings['account_number'] ?? '',
            'MeterNumber' => $connectionSettings['meter_number'] ?? '',
            /*  carrierName is mendatory to get quotes for specific Carrier. */

            'carrierName' => 'fedex', // purolator
            'carrier_mode' => 'pro', // use test / pro
            'server_name' => self::$shop, // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',     //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'senderPersonName' => 'Sender Name',
            'senderCompanyName' => 'sender Company',
            'senderPhoneNumber' => '1234567820',
            'senderStreetLines' => $locationInfo['address'] ?? array('sender Address Line 1'),
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountry' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'receiverPersonName' => 'Receiver Name',
            'receiverCompanyName' => 'Receiver Company',//company_name
            'receiverPhoneNumber' => '1234567820',
            'receiverStreetLines' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'residential_delivery' => self::$isResidential == true ? 'on' : 'off',

            'pkg_type' => 00,
            'insured_val' => '00',
            // TODO: Will be Set in Items Array For Insurance
            //'price' => $items['items']['item_price'] ?? 0,
        );
        $lineItems = self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId);
        $requestData = array_merge($requestData, $lineItems);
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
        /*
         * For Smart post Request*/
        $selectedServcies = self::getServicesArray(array('origin_country' => $requestData['senderCountry'], 'destination_country' => $requestData['receiverCountry']));
        if ($requestData['senderCountry'] == 'US' && !empty($connectionSettings['hub_id']) && self::$shipmentWeight <= 70 && self::$girth <= 130 && isset($selectedServcies['SMART_POST'])) {
            if (!empty($connectionSettings['hub_id'])) {
                $requestData['smartPOST'] = array(
                    'hubId' => $connectionSettings['hub_id'], // Required
                    'ancillaryEndorsement' => 'CARRIER_LEAVE_IF_NO_RESPONSE', //  Optional.
                    'indicia' => 'PARCEL_SELECT'  // Required
                );
            }
        }
        if (self::isPackagingExist($locId) && !empty(self::$itemsPackaging[$locId]['fedex_one_rate']['boxes']) && !isset(self::$itemsPackaging[$locId]['fedex_one_rate']['unpacked'])) {
            $requestData['rate_type'] = array(
                'weight_based_pricing' => 1,
                'one_rate_pricing' => "1",
            );
            $requestData['one_rate_packages'] = self::getFedexOneRatePackages($items, self::$itemsPackaging[$locId]['fedex_one_rate']);
            // TODO: WIll Set
            $requestData['one_rate_package_type'] = 1;
        }
        $requestData = self::getRequestByTypes($requestData, $endPoint);
        return $requestData;


    }


    public static function whatDaysStoreShipOrder()
    {

        if (isset(self::$quoteSettings['all_week_days_select']) && self::$quoteSettings['all_week_days_select'] == true) {
            self::$shipAllDays = true;
        } else {
            self::$shipDays = self::$quoteSettings['week_days'] ?? [];
            if (!blank(self::$shipDays)) {
                self::$shipAllDays = false;
            }
            self::$shipAllDays = true;
        }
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
            // TODO : Will Set ship item alone
            $lineItems['ship_item_alone'][] = 0;
            $lineItems['height'][] = strval($height);
            $lineItems['width'][] = strval($width);
            $lineItems['length'][] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            $lineItems['weight'][] = $weight;
            $lineItems['count'][] = strval($item['quantity']);
            $prodgrith = ($length + $width) * 2 + $height * 2 * $item['quantity'];
            self::$shipmentWeight += $prodWeight;
            self::$girth += $prodgrith;
            $lineItems['price'][] = $item['price'] > 0 ? $item['price'] / 100 : 0;
            // Insurance Filter
            if ($item['insurance'] == 1) {
                self::$insuranceEnabled = true;
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = strval($item['price']) / 100;
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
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
        $packedItemsInBoxes = [];
        foreach (self::$itemsPackaging[$locId]['boxes'] as $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
            //TODO: Need to check
            $packedItemsInBoxes['ship_item_alone'][] = 1;
            $packedItemsInBoxes['height'][] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['width'][] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['length'][] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['weight'][] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes['count'][] = 1;
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes['price'][] = $totalLineItemPriceInBox;
            if (self::$insuranceEnabled) {
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = $totalLineItemPriceInBox > 0 ? $totalLineItemPriceInBox / 100 : 0;
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
            }

        }
        return $packedItemsInBoxes;
    }


    public static function getFedexOneRatePackages($items, $boxes)
    {
        $packedItemsInBoxes = [];
        foreach ($boxes['boxes'] as $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
            //TODO: Need to check
            $packedItemsInBoxes['ship_item_alone'][] = 1;
            $packedItemsInBoxes['height'][] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['width'][] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['length'][] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['weight'][] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes['count'][] = 1;
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes['price'][] = $totalLineItemPriceInBox;
            if (self::$insuranceEnabled) {
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = $totalLineItemPriceInBox > 0 ? $totalLineItemPriceInBox / 100 : 0;
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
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


    public static function getShipDateTime($settings)
    {
        /**
         * Get the details of the shop from Shopify.
         */
        try {
            $shopDetails = (new ShopifyFunctions())->getShopDetails(self::$shop);
            $shopDetails = (new CurlRequest())->enSingleCurlRequest($shopDetails['endpoint'],
                $shopDetails['request'], $shopDetails['headers'], $shopDetails['method'], false);
            $shopDetails = jsonDecode($shopDetails['response'], true);
            /**
             * System's date (Our server's date)
             */
            $systemTime = date('Y-m-d H:i:s');

            $datetime = new \DateTime($systemTime);

            /**
             * Shop timezone and time
             */
            $shopTimezone = $shopDetails['shop']['timezone'];
            $shopTime = new \DateTimeZone($shopTimezone);

            /**
             * Set our system timezone to shop's timezone.
             */
            $datetime->setTimezone($shopTime);

            // Convert time to date format

            $cutOffTime = !empty($settings['order_cut_off_time']) ? $settings['order_cut_off_time'] : '';
            $shipDateTimeInfo = [
                'modifyShipmentDateTime' => !empty($settings['fulfillment_offset_days']) ? 1 : (!empty($cutOffTime) ? 1 : 0),
                'OrderCutoffTime' => $cutOffTime,
                'shipmentOffsetDays' => $settings['fulfillment_offset_days'],
                'storeDateTime' => $datetime->format('Y-m-d H:i:s')
            ];
            Log::info('Shipment cut off and offset details ' . jsonEncode($shipDateTimeInfo));
        } catch (\Exception $exception) {
            $shipDateTimeInfo = [
                // When standard plan activated.
                'modifyShipmentDateTime' => 0,
                'OrderCutoffTime' => '',
                'shipmentOffsetDays' => '',
                'storeDateTime' => ''
            ];
        }
        return $shipDateTimeInfo;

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
