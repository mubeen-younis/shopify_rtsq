<?php


namespace App\CustomClasses\EchoLogistics;


use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class EchoCompileQuotes extends EchoLogistics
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

    protected static $isHazardous = false;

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
        $endPoint = self::$protocol . Endpoints::getEchoEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$isLiftgateEnabled = !empty($quoteSettings) &&
        ($quoteSettings['always_quote_lift_gate_delivery'] || $quoteSettings['offer_lift_gate_delivery'] || self::$isAutoResidential && $quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;
        $data = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierType' => 'LTL',
            'carrierName' => 'echoLogistics',
            'carrier_mode' => 'pro', // use test / pro
            'apiKey' =>$connectionSettings['api_key'] ?? '' ,
            'accountNumber' => $connectionSettings['account_number'] ?? '',


            //------------------------------------------------
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),
            'accessorials' => self::getAccessorialArray(),
            'commdityDetails' => self::getCommodityDetails($itemsArr),
            'handlingUnitWeight' => isset($quoteSettings['weight_of_handling_unit']) && !blank($quoteSettings['weight_of_handling_unit']) ? $quoteSettings['weight_of_handling_unit'] : '',
            'maxWeightPerHandlingUnit' => isset($quoteSettings['max_weight_per_handling_unit']) && !blank($quoteSettings['max_weight_per_handling_unit']) ? $quoteSettings['max_weight_per_handling_unit'] : '',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,
        ];
        return CarrierProviders::getRequestArray($endPoint, $data, []);


    }


    public static function getAccessorialArray()
    {
        $accsArr = [];
        if (self::$isLiftgateEnabled) {
            $accsArr[] = 'LIFTGATEREQUIRED';
        }
        if (self::$isResidential) {
            $accsArr[] = 'RESIDENTIALDELIVERY';
        }
        if (self::$isHazardous) {
            $accsArr[] = 'HAZARDOUSMATERIALS';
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
            if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                self::$isHazardous = true;
            }

        }
        return $lineItems;
    }

    public static function getCountryCode($country)
    {
        $country = strtolower($country);
        switch ($country) {
            case 'usa':
                $countryCode = 'US';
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
