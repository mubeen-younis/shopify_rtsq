<?php


namespace App\CustomClasses\Tql;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TqlCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol;
    protected static $isLiftgateEnabled;
    protected static $isResidential;
    /**
     * @var false
     */
    protected static $isAutoResidential;

    protected static $isHazardous;

    protected static $storeDateTime;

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

    public function __construct()
    {
        self::$shop = null;
        self::$destination = null;
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isLiftgateEnabled = false;
        self::$isResidential = false;
        self::$isHazardous = 'N';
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
        $endPoint = self::$protocol . Endpoints::getTqlEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
        (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $requestData = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'tql',
            'carrier_mode' => 'pro',
            'clientId' => $connectionSettings['client_id'] ?? '',
            'clientSecret' => $connectionSettings['client_secret'] ?? '',
            'traxUsername' => $connectionSettings['username'] ?? '',
            'traxPassword' => $connectionSettings['password'] ?? '',
            'subscriptionKey' => $connectionSettings['subscription_key'] ?? '',

            //------------------------------------------------
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),
            'accessorial' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'hazmatMaterial' => self::$isHazardous, // Y / N ,
            'residentialDelivery' => self::$isResidential ? 'Y' : 'N',  // Y or N
            'handlingUnitWeight' => isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit']) ? self::$quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit']) ? self::$quoteSettings['max_weight_per_handling_unit'] : '',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,
        ];


        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }
        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);
        Log::info('Tql Quote Request '.jsonEncode($requestData));
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);


    }


    public static function getAccessorialArray()
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LGDEL'] = 'LGDEL';
        }
        if (!blank($accsArr)) {
            return array_values($accsArr);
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
            $lineItems[$key]['lineItemPackageCode'] = 'PLT';
            if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                self::$isHazardous = 'Y';
            }

        }
        return $lineItems;
    }

    public static function getCountryCode($country)
    {
        $country = strtolower($country);
        switch ($country) {
            case 'usa':
            case 'us':
                $countryCode = 'USA';
                break;
            case 'can':
                $countryCode = 'CA';
                break;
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
