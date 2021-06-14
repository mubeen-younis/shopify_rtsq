<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use function Symfony\Component\Translation\t;

class FedexCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;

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


    /**
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $locZip, $items)
    {

        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $endPoint = Endpoints::getFedexEndpoint();
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'fedex',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'key' => $connectionSettings['authentication_key'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'AccountNumber' => $connectionSettings['account_number'] ?? '',
            'MeterNumber' => $connectionSettings['meter_number'] ?? '',
            'billingLineAddress' => '87 Elizabeth Avenue',
            'billingCity' => 'St. Johns',
            'billingState' => 'NF',
            'billingZip' => 'A1B1R6',
            'billingCountry' => 'CA',
            'receiverLineAddress' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            'shippingChargesBy' => 'SENDER',
            'shippingChargesAccount' => '771325912',
            'third_party_account' => '',
            'freightAccountType' => 'SENDER',
            'physicalAddress' => '87 Elizabeth Avenue',
            'physicalCity' => 'St. Johns',
            'physicalStateOrProvinceCode' => 'NF',
            'physicalPostalCode' => 'A1B1R6',
            'physicalCountry' => 'CA',
            'accountType' => 'shipper',
            'shipmentDate' => '05/17/2021',
            'transactionId' => '1620844508',
            'role' => 'SHIPPER',
            'paymentType' => 'PREPAID',
            'CollectTermsType' => 'STANDARD',
            'Version' => self::getVersion(),
            'commdityDetails' => self::getCommodityDetails($items),
            'unique_key' => md5(time()),
            'serverName' => 'harold-snow.myshopify.com',
        );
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
            $lineItems[$key]['lineItemClass'] = $item['product_freight_class'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['product_weight'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['product_width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['product_height'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['product_length'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        $wsItemInfo['handlingUnitDetails']['wsHandlingUnit'] = $lineItems;
        return $wsItemInfo;

    }
}
