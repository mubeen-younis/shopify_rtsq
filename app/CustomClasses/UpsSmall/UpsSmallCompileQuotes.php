<?php


namespace App\CustomClasses\UpsSmall;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxesType;
use App\Models\BoxSizes;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class UpsSmallCompileQuotes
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
        $endPoint = self::$protocol . Endpoints::getUpsSmallEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            // -------------Carrier Credentials------------- //
            'ups_small_pkg_username' => $connectionSettings['username'] ?? '',
            'ups_small_pkg_password' => $connectionSettings['password'] ?? '',
            'ups_small_pkg_authentication_key' => $connectionSettings['api_access_key'] ?? '',
            'ups_small_pkg_account_number' => $connectionSettings['account_number'] ?? '',
            'carrierName' => 'UPS Small',
            'carrier_mode' => 'pro', // use test / pro
            'ups_small_pkg_domain_name' => self::$shop, // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',     //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'ups_small_pkg_senderCity' => $locationInfo['city'] ?? '',
            'ups_small_pkg_senderState' => $locationInfo['state'] ?? '',
            'ups_small_pkg_senderZip' => $locationInfo['zip_code'] ?? '',
            'ups_small_pkg_senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'ups_small_pkg_reciver_city' => self::$destination['city'] ?? '',
            'ups_small_pkg_receiver_state' => self::getStateCode(self::$destination['province']),
            'ups_small_pkg_receiver_zip_code' => self::$destination['postal_code'] ?? '',
            'ups_small_pkg_receiver_countryCode' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'ups_small_pkg_resid_delivery' => self::$isResidential == true ? 'yes' : 'no',
            'ups_small_pkg_aditional_handling' => 'N',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            // indexes for declared value
//    'includeDeclaredValue' => '1',
//    'declaredValueCurrencyCode' => 'USD',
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

        // TODO: Need to dynamic
        $activeServices = self::getActiveServices($connectionSettings);
        $requestData = array_merge($requestData, $activeServices);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);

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


    public static function getActiveServices($connectionSettings)
    {
        return ['ups_small_pkg_3_Day_Select' => 'yes',
            'ups_small_pkg_Ground' => 'yes',
            'ups_small_pkg_2nd_Day_Air' => 'yes',
            'ups_small_pkg_2nd_Day_Air_AM' => 'yes',
            //-----------surepost services--------------------
            "ups_small_surepost_less_than_1LB" => "yes", // yes or no
            "ups_small_surepost_1LB_or_greater" => "yes", // yes or no
            "ups_small_surepost_bpm" => "yes", // yes or no + bpm => Bound Printed Matter
            "ups_small_surepost_media_mail" => "yes", // yes or no
            //----------------------------------------------
            'ups_small_pkg_Next_Day_Air' => 'yes',
            'ups_small_pkg_Next_Day_Air_Saver' => 'yes',
            'ups_small_pkg_Next_Day_Air_Early_AM' => 'yes',
            'ups_tnt'=>self::getTntDetails($connectionSettings)
        ];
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
            $lineItems['ship_item_alone'][] = 0;
            $lineItems['ups_small_pkg_product_height'][] = strval($height);
            $lineItems['ups_small_pkg_product_width'][] = strval($width);
            $lineItems['ups_small_pkg_product_length'][] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            $lineItems['ups_small_pkg_product_weight'][] = $weight;
            $lineItems['ups_small_pkg_product_quantity'][] = strval($item['quantity']);
            //TODO:
            $lineItems['ups_small_pkg_post_title'][] = '';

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
            $packedItemsInBoxes['ship_item_alone'][] = 1;
            $packedItemsInBoxes['ups_small_pkg_product_height'][] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_width'][] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_length'][] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_weight'][] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_quantity'][] = 1;
            $packedItemsInBoxes['ups_small_pkg_post_title'][] = '';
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


    public static function getTntDetails()
    {
        return
            [
                'access_key' => $connectionSettings['api_access_key'] ?? '',
                'user_id' => $connectionSettings['username'] ?? '',
                'password' => $connectionSettings['password'] ?? '',
                // todo
                'weihgt' =>
                    array(
                        0 => '20',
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


    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }
        self::$isHazardous = false;
    }

}
