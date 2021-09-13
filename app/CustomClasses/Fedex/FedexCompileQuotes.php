<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class FedexCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $isHazardous = false;
    protected static $quoteSettings = [];
    /**
     * @var false
     */
    protected static $isAutoResidential = false;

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

    public static function getQuotesRequest($settings, $objectData)
    {
        self::$shop = $objectData['shop'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_ltl']) {
                continue;
            }
            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails);
        }
        return self::$provRequestArray;

    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $items)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $endPoint = self::$protocol . Endpoints::getFedexEndpoint();
        $billingCountry = $connectionSettings['billing_address']['country'] ?? null;
        //$billingCountry = strtoupper($billingCountry) == "US" ? "USA" : (strtoupper($billingCountry) == "CA" ? "CAN" : $billingCountry);
        $physicalCountry = $locationInfo['country'] ?? null;
        //$physicalCountry = strtoupper($physicalCountry) == "US" ? "USA" : (strtoupper($physicalCountry) == "CA" ? "CAN" : $physicalCountry);
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'fedex',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'key' => $connectionSettings['authentication_key'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'AccountNumber' => $connectionSettings['billing_account_number'] ?? '',
            'MeterNumber' => $connectionSettings['meter_number'] ?? '',
            'billingLineAddress' => $connectionSettings['billing_address']['address'] ?? '',
            'billingCity' => $connectionSettings['billing_address']['city'] ?? '',
            'billingState' => $connectionSettings['billing_address']['state'] ?? '',
            'billingZip' => $connectionSettings['billing_address']['zip_code'] ?? '',
            'billingCountry' => $billingCountry,
            'receiverLineAddress' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            'shippingChargesBy' => 'SENDER',
            'shippingChargesAccount' => $connectionSettings['shipper_account_number'] ?? '',
            'third_party_account' => $connectionSettings['third_party_account_number'] ?? '',
            'freightAccountType' => 'SENDER',
            'physicalAddress' => $locationInfo['address'] ?? '',
            'physicalCity' => $locationInfo['city'] ?? '',
            'physicalStateOrProvinceCode' => $locationInfo['state'] ?? '',
            'physicalPostalCode' => $locationInfo['zip_code'] ?? '',
            'physicalCountry' => $physicalCountry,
            'accountType' => self::checkIsShipper($locationInfo, $connectionSettings) ? 'shipper' : 'thirdParty', // thirdParty / shipper
            'shipmentDate' => date("d/m/Y"),
            'transactionId' => '1620844508',
            'role' => 'SHIPPER',
            'paymentType' => 'PREPAID',
            'CollectTermsType' => 'STANDARD',
            'Version' => self::getVersion(),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'accessorials' => self::getAccessorials(),
            'RESIDENTIAL_DELIVERY' => self::$isResidential == true ? 'Y' : 'N', // 'Y' or 'N'
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
            'holdAtTerminal' => self::$quoteSettings['hold_at_terminal'] ?? false
        );
        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $data['shipmentWeekDays'] = self::$shipDays;
        }
        $data = array_merge($data, $cutOffDetails);
        if (isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit'])) {
            $data['handlingUnitWeight'] = self::$quoteSettings['weight_of_handling_unit'];
        }
        if (isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit'])) {
            $data['maxWeightPerHandlingUnit'] = self::$quoteSettings['max_weight_per_handling_unit'];
        }

        $discountEnable = (isset(self::$quoteSettings['account_discount']) && self::$quoteSettings['account_discount'] == 2) ? 1 : 0;
        $percentDiscount = isset(self::$quoteSettings['incentive_discount_percentage']) ? self::$quoteSettings['incentive_discount_percentage'] : '';
        if ($discountEnable == 1 && !blank($percentDiscount)) {
            $data['percentDiscount'] = $percentDiscount;
        }
// convert array to build query
        $requestData = http_build_query($data);
        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }

    public static function getVersion()
    {
        return [
            'ServiceId' => 'crs',
            'Major' => '18',
            'Intermediate' => '0',
            'Minor' => '0',
        ];
    }

    public static function getCommodityDetails($items)
    {
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemPiece'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
            if (!self::$isHazardous) {
                if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                    self::$isHazardous = true;
                }
            }
        }
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'] = $lineItems;
        return $wsItemInfo;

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

    public static function checkIsShipper($locationInfo, $connectionSettings)
    {
        if (strtolower($locationInfo['zip_code']) == strtolower($connectionSettings['physical_address']['zip_code']) &&
            strtolower($locationInfo['city']) == strtolower($connectionSettings['physical_address']['city']) &&
            strtolower($locationInfo['state']) == strtolower($connectionSettings['physical_address']['state'])) {
            return true;
        }
        return false;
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


    public static function whatDaysStoreShipOrder()
    {
        if (isset(self::$quoteSettings['all_week_days_select']) && self::$quoteSettings['all_week_days_select'] == true) {
            self::$shipAllDays = true;
            dd(1, self::$quoteSettings);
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
