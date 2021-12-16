<?php


namespace App\CustomClasses\TmsLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\Http\Traits\ProvidersHelperTrait;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TmsLogisticsCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol;
    protected static $isLiftgateEnabled;
    protected static $isResidential;
    protected static $isAutoResidential;
    protected static $quoteSettings;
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
    /**
     * @var null
     */
    protected static $storeDateTime;

    public function __construct()
    {
        self::$shop = null;
        self::$destination = null;
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isLiftgateEnabled = false;
        self::$isResidential = false;
        /**
         * @var false
         */
        self::$isAutoResidential = false;
        self::$storeDateTime = null;
        self::$quoteSettings = [];
        self::$shipAllDays = true;
        self::$shipDays = [];
    }

    public function getQuotesRequest($settings, $objectData)
    {
        self::$shop = $objectData['shop'];
        self::$storeDateTime = $objectData['storeDateTime'];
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


    public static function getRequest($settings, $items)
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getTmsLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        $enabledCarriers = !empty($settings['installed_carriers']) ? jsonDecode($settings['installed_carriers'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $requestData = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'logisticallyTMS',
            'carrier_mode' => 'pro', // test, pro, getCarriers
            // ------------------------- Logistically TMS Api required parameters ----------------
            'apiKey' => $connectionSettings['apiKey'] ?? '',
            //    'apiKey' => 'h0j4l8a7tptk321zo', // wrong
            // customer carriers with ids will collect from get carriers API call
            'carrierIds' => self::getEnabledCarriers($enabledCarriers),

            //------------------------------------------------
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',

            //    'shipmentTerm' => 'third_party', //prepaid, third_party, dropship (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)
            'shipmentTerm' => 'third_party', //prepaid, third_party (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)

            'accessorial' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,
            //  'handlingUnitWeight' => '40',
            //  'maxWeightPerHandlingUnit' => '50',
        ];
        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }
        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);


    }

    /**
     * Setting Crrier Values as index and value of array
     * @param $enabledCarriers
     * @return array
     */
    public static function getEnabledCarriers($enabledCarriers)
    {
        $enabledCarrierArr = [];
        foreach ($enabledCarriers as $carrier) {
            $enabledCarrierArr[$carrier['value']] = $carrier['value'];
        }
        return $enabledCarrierArr;
        /* return $enabledCarrierArr;
             return [
                  //        '9' => 'Old Dominion', // not configured
                  '20' => 'YRC', // configured
                  '1' => 'FedEx Freight Priority', // not configured
                  //        '3772' => 'XPO Logistics', // not configured
                  '24' => 'TForce Freight', // configured
                  //        '152302' => 'SAFE TRUCKING LLC', // no carrier found
                  //        '152560' => 'PRIMELINE LOGISTICS INC', // no carrier found
                  //'153996' => 'SAFEX TRANSPORT' // no carrier found
              ];*/
    }

    public static function getAccessorialArray()
    {
        /*       'accessorial' => [
       //      'delivery_appointment',  // Delivery Appointment
               'delivery_liftgate_service',  // Delivery Liftgate
       //      'delivery_notification',  // Delivery Notification
       //      'delivery_inside',  // Inside Delivery
               'delivery_residential',  // Residential Delivery
           ],*/
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr[] = 'delivery_liftgate_service';
        }
        if (self::$isResidential) {
            $accsArr[] = 'delivery_residential';
        }
        return $accsArr;
    }

    public static function getCommodityDetails($items)
    {
        $lineItems = [];

        foreach ($items as $key => $item) {
            $lineItems[$key]['piecesOfLineItem'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['isHazmat'] = !empty($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) ? '1' : '0';

            // $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        return $lineItems;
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


    public static function getShipDateTime($settings)
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }
}
