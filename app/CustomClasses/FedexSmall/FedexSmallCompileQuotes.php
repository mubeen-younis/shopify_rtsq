<?php


namespace App\CustomClasses\FedexSmall;

use App\Constants\Endpoints;
use App\CustomClasses\SmallCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxesType;
use Illuminate\Support\Arr;

class FedexSmallCompileQuotes extends SmallCompileQuotes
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
    public static function getQuotesRequest($settings, $objectData): array
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequestArray($settings, $objectData): array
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
    public static function getRequest($settings, $items, $locId): array
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::setHazardousFlag($locationInfo);
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::setIsEligibleForOneRate();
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
            'residential_delivery' => self::$isResidential == true || self::$isAutoResidential ? 'on' : 'off',

            'pkg_type' => 00,
            'insured_val' => '00',
            'adult_signature_delivery' => isset(self::$quoteSettings['adult_signature_required']) && self::$quoteSettings['adult_signature_required'] == "true" ? "on" : "off"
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
        /*Added this condition to replace product level offset days with quote settings offset days*/
        $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
        $cutOffDetails = ProvidersHelperTrait::shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays);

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

        if (self::$isEligibleForOneRate && self::isPackagingExist($locId) && !empty(self::$itemsPackaging[$locId]['fedex_one_rate']['boxes']) && !isset(self::$itemsPackaging[$locId]['fedex_one_rate']['unpacked'])) {
            $requestData['rate_type']['one_rate_pricing'] = 1;
            $packagesAndType = self::getFedexOneRatePackages($items, self::$itemsPackaging[$locId]['fedex_one_rate']);
            $requestData['one_rate_packages'] = $packagesAndType['packages'];
            $requestData['one_rate_package_type'] = $packagesAndType['type'];
        }

        if (!self::$packagingEnabled) {
            $requestData['packagesType'] = self::$packagingDisabledMode;
        }

        return self::getRequestByTypes($requestData, $endPoint);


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


    /**
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getLineItemsAndSetInsuranceDetails($items, $locId): array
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


    /**
     * @param $locId
     * @return bool
     */
    public static function isPackagingExist($locId): bool
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['boxes']) && !blank(self::$itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }


    /**
     * @param $locId
     * @param $items
     * @return array
     */
    public static function packagedItemsFrom3dBin($locId, $items): array
    {
        $packedItemsInBoxes = [];
        foreach (self::$itemsPackaging[$locId]['boxes'] as $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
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


    /**
     * @param $items
     * @param $boxes
     * @return array
     */
    public static function getFedexOneRatePackages($items, $boxes): array
    {
        $packedItemsInBoxes = [];
        $boxCode = "";
        foreach ($boxes['boxes'] as $box) {
            $boxDetail = $box['bin_data'];
            $boxCode = BoxesType::getBoxCode($boxDetail['id']);
            $packedItemsInBoxes[$boxDetail['id']] = array(
                'ship_item_alone' => '1',
                'height' => $boxDetail['h'] ?? '',
                'width' => $boxDetail['w'] ?? '',
                'length' => $boxDetail['d'] ?? '',
                'weight' => $boxDetail['comulative_weight'] ?? '',
                'count' => '1',
            );
        }
        $packageAndType['packages'] = $packedItemsInBoxes;
        $packageAndType['type'] = $boxCode;
        return $packageAndType;
    }

    /**
     * @param $box
     * @param $items
     * @return int|mixed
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
     * @param $originDestination
     * @return array|mixed
     */
    public static function getServicesArray($originDestination)
    {
        $activeServices = ($originDestination['origin_country'] == $originDestination['destination_country']) ? (!empty(self::$quoteSettings['services']['domestic']) ? self::$quoteSettings['services']['domestic'] : []) : (!empty(self::$quoteSettings['services']['international']) ? self::$quoteSettings['services']['international'] : []);
        return $activeServices;
    }


    /**
     * @param $request
     * @param $endPoint
     * @return array
     */
    public static function getRequestByTypes($request, $endPoint): array
    {
        $requests = [];
        if (self::isStandardServiceEnabled()) {
            $requests['normal'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestByType($request, 'normal'), []);
        }

        // Build the one rate request
        if (!empty($request['rate_type']['one_rate_pricing'])) {
            $requests['one_rate'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestByType($request, 'one_rate'), []);
        }

        $residential = self::$isResidential ? 'Y' : (self::$isAutoResidential ? 'Y' : 'N');
        if ($residential == 'Y') {
            $premiumHDServices = ['date_certain' => 'HOME_DELIVERY_DATE_CERTAIN', 'evening' => 'HOME_DELIVERY_EVENING', 'appointment' => 'HOME_DELIVERY_APPOINTMENT'];
            foreach ($premiumHDServices as $type => $premiumHDService) {
                if (isset(self::$quoteSettings['services']['domestic'][$premiumHDService]) && self::$quoteSettings['services']['domestic'][$premiumHDService] == true) {
                    $requests[$type] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestByType($request, $type), []);
                }
            }
        }

        // If smart post is enabled than create a new request for other domestic services
        if (isset(self::$quoteSettings['services']['domestic']['SMART_POST']) && self::$quoteSettings['services']['domestic']['SMART_POST'] == true) {
            $requests['smart_post'] = ProvidersHelperTrait::getRequestArray($endPoint, self::getFilteredRequestByType($request, 'smart_post'), []);
        }
        return $requests;
    }


    /**
     * @param $requestData
     * @param $type
     * @return array|mixed
     */
    public static function getFilteredRequestByType($requestData, $type)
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
                break;
        }
        return $requestData;
    }


    /**
     * @param $settings
     * @return array
     */
    public static function getShipDateTime($settings): array
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }

    public static function getCountryCode($country): string
    {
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

    /**
     * @param $state
     * @return string
     */
    public static function getStateCode($state)
    {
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
     * @return bool
     */
    public static function isStandardServiceEnabled(): bool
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


    /**
     * @param $locationInfo
     * @return void
     */
    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }
        self::$isHazardous = false;
    }


    /**
     * @return void|null
     */
    public static function setIsEligibleForOneRate()
    {
        $oneRateServices = self::$quoteSettings['services']['one_rate'] ?? [];
        if (blank($oneRateServices)) {
            self::$isEligibleForOneRate = false;
            return null;
        }
        $oneRateActiveServices = Arr::where($oneRateServices, function ($value, $key) {
            return $value == true;
        });
        $oneRateActiveServices = array_keys($oneRateActiveServices);
        if (!blank($oneRateActiveServices)) {
            self::$isEligibleForOneRate = true;
        } else {
            self::$isEligibleForOneRate = false;
        }
    }

}
