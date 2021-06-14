<?php


namespace App\CustomClasses\CdnLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;

class CdnLogisticsCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";

    public static function getQuotesRequest($settings, $objectData)
    {
        //extract($objectData);
        self::$shop = $objectData['shop'];
        self::$destination = $objectData['destination'];
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
        foreach ($originWithItems as $locZip => $items) {
            self::$provRequestArray[$locZip] = self::getRequest($settings, $locZip, $items);
            //self::$provRequestArray[$locZip] = parent::getRequestArray($endPoint, ['ss'], []);
        }
        return self::$provRequestArray;

    }


    public static function getRequest($settings, $locZip, $items)
    {
        $endPoint = self::$protocol . Endpoints::getCdnLogEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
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
            'senderCity' => 'Gardena',
            'senderState' => 'CA',
            'senderZip' => '90249',
            'senderCountryCode' => 'US',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            'Accessorial' =>
                array(
                    'RESDEL' => 'RESIDENTIAL DELIVERY',
                    'LIFT' => 'Lift Gate Service',
                ),
            'commdityDetails' => self::getCommodityDetails($items),
            'unique_key' => md5(time()),
            'serverName' => self::$shop,
        );
        return CarrierProviders::getRequestArray($endPoint, $data, []);

    }

    public static function getCommodityDetails($itemss)
    {
        // TODO: Will be changed after product settings
        $items[] = $itemss;
        $lineItems = [];
        $wsItemInfo = [];
        foreach ($items as $key => $item) {
            $lineItems[$key]['lineItemPiece'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemDescription'] = $item['name'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['product_freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['product_weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['product_width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['product_height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['product_length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        $wsItemInfo['handlingUnitDetails'] = $lineItems;
        return $wsItemInfo;

    }
}
