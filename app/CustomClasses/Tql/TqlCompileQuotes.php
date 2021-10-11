<?php


namespace App\CustomClasses\Tql;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TqlCompileQuotes extends Tql
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    /**
     * @var false
     */
    protected static $isAutoResidential = false;

    protected static $isHazardous = 'N';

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


    public static function getRequest($settings, $items)
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getTqlEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty($quoteSettings) &&
        ($quoteSettings['always_quote_lift_gate_delivery'] || $quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && $quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $data = [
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
            'handlingUnitWeight' => isset($quoteSettings['weight_of_handling_unit']) && !blank($quoteSettings['weight_of_handling_unit']) ? $quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset($quoteSettings['max_weight_per_handling_unit']) && !blank($quoteSettings['max_weight_per_handling_unit']) ? $quoteSettings['max_weight_per_handling_unit'] : '',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,
            // TODO : Will set when we add cut off time in tql
            'modifyShipmentDateTime' => '1',
            'OrderCutoffTime' => '20:30',
            'shipmentOffsetDays' => '1',
            'storeDateTime' => date('Y-m-d H:i:s'), // '2019-10-18 14:00:00',
            'shipmentWeekDays' => array('1','2','3','4','5'),
        ];


        return CarrierProviders::getRequestArray($endPoint, $data, []);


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
}
