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
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;

    public static function getQuotesRequest($settings, $objectData)
    {
        //extract($objectData);
        self::$shop = $objectData['shop'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
        foreach ($originWithItems as $locId => $items) {
            self::$provRequestArray[$locId] = self::getRequest($settings, $locId, $items);
        }
        return self::$provRequestArray;

    }


    public static function getRequest($settings, $locId, $items)
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getCdnLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        // dd(22, $quoteSettings);
        self::$isLiftgateEnabled = !empty($quoteSettings) &&
        ($quoteSettings['always_quote_lift_gate_delivery'] || $quoteSettings['offer_lift_gate_delivery']) ? true : false;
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
            'Accessorial' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
        );
        return CarrierProviders::getRequestArray($endPoint, $data, []);

    }

    public static function getAccessorialArray()
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr['LIFT'] = 'Lift Gate Service';
        }
        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'RESIDENTIAL DELIVERY';
        }
        return $accsArr;
    }

    public static function getCommodityDetails($itemss)
    {
        // TODO: Will be changed after product settings
        $items[] = $itemss;
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemQuantity'] = $item['quantity'] ?? '1';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? 'test';
            $lineItems[$key]['lineItemClass'] = $item['product_freight_class'] ?? '100';
            $lineItems[$key]['lineItemWeight'] = $item['product_weight'] ?? '80';
            $lineItems[$key]['lineItemWidth'] = $item['product_width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['product_height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['product_length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '1234';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        $wsItemInfo['handlingUnitDetails'] = $lineItems;
        return $wsItemInfo;

    }
}
