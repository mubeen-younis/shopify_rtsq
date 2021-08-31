<?php


namespace App\CustomClasses\Saia;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class SaiaCompileQuotes extends Saia
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray = [];
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $isAutoResidential = false;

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
        $appType = !empty($connectionSettings['third_party_account_number']) ? 'ThirdParty' : 'Outbound';
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'saia',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'application' => $appType, // Inbound, Outbound, ThirdParty
            'accountNumber' => $connectionSettings['account_number'],
            'userID' => $connectionSettings['username'],
            'password' => $connectionSettings['password'],
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => $locationInfo['country'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            'accessorial' => self::getAccessorialArray($locationInfo),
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
            $accsArr['LIFT'] = 'LiftgateService';
        }
        if (self::$isResidential) {
            $accsArr['RESDEL'] = 'ResidentialDelivery';
        }
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == true) {
            $accsArr['HAZ'] = 'Hazardous';
        }
        return array_values($accsArr);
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
            $lineItems[$key]['handlingUnitLengthCode'] = 'IN';
        }
        return $lineItems;

    }
}
