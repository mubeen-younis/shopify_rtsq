<?php


namespace App\CustomClasses\CdnLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CdnLogisticsCompileQuotes extends CdnLogistics
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray = [];
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $isAutoResidential=false;

    public static function getQuotesRequest($settings, $objectData)
    {

        self::$shop = $objectData['shop'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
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
        $endPoint = self::$protocol . Endpoints::getCdnLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty($quoteSettings) &&
        ($quoteSettings['always_quote_lift_gate_delivery'] || $quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && $quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
         $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'cdnLogistics',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            /*'userName' => '94487',
            'password' => 'blazer13',
            'proNumber' => '94487',*/
            'userName' => $connectionSettings['username'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'proNumber' => $connectionSettings['account_number'] ?? '',
            /*  'senderCity' => 'Gardena',
              'senderState' => 'CA',
              'senderZip' => '90249',
              'senderCountryCode' => 'US',*/
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            'Accessorial' => self::getAccessorialArray($locationInfo),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
        );
        return CarrierProviders::getRequestArray($endPoint, $data, []);

    }

    public static function getAccessorialArray($locationInfo)
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LIFT'] = 'Lift Gate Service';
        }
        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'RESIDENTIAL DELIVERY';
        }
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == true) {
            $accsArr['HAZ'] = 'HAZARDOUS MATERIAL';
        }
        return $accsArr;
    }

    public static function getCommodityDetails($items)
    {
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemQuantity'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            //TODO: need to check
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        $wsItemInfo['handlingUnitDetails'] = $lineItems;
        return $wsItemInfo;

    }
}
