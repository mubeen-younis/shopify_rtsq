<?php


namespace App\CustomClasses\FedexSmall;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class FedexSmallCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $isHazardous = false;
    protected static $quoteSettings = [];
    protected static $insuranceEnabled = false;
    protected static $insuredItems = [];
    /**
     * @var false
     */
    protected static $isAutoResidential = false;

    protected static $girth = 0;
    protected static $shipmentWeight = 0;
    protected static $currency = '';


    public static function getQuotesRequest($settings, $objectData)
    {
        self::$shop = $objectData['shop'];
        self::$currency = $objectData['currency'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];
        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_shipment_parcel']) {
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
        $endPoint = self::$protocol . Endpoints::getFedexSmallEndpoint();
        $data = array(
            // -------------Carrier type and Status------------- //

            // -------------Carrier Credentials------------- //
            'key' => $connectionSettings['authentication_key'] ?? '',
            'password' => $connectionSettings['password'] ?? '',
            'AccountNumber' => $connectionSettings['account_number'] ?? '',
            'MeterNumber' => $connectionSettings['meter_number'] ?? '',
            /*  carrierName is mendatory to get quotes for specific Carrier. */

            'carrierName' => 'fedex', // purolator
            'carrier_mode' => 'pro', // use test / pro
            'server_name' => self::$shop, // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',     //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'senderPersonName' => 'Sender Name',
            'senderCompanyName' => 'sender Company',
            'senderPhoneNumber' => '1234567820',
            'senderStreetLines' => $locationInfo['address'] ?? array('sender Address Line 1'),
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountry' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'receiverPersonName' => 'Receiver Name',
            'receiverCompanyName' => 'Receiver Company',//company_name
            'receiverPhoneNumber' => '1234567820',
            'receiverStreetLines' => self::$destination['address1'] ?? '',
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'residential_delivery' => self::$isResidential == true ? 'Y' : (self::$isAutoResidential == true ? 'Y' : 'N'),

            'pkg_type' => 00,
            'insured_val' => '00',
            // TODO: Will be Set in Items Array For Insurance
            'price' => $items['items']['item_price'] ?? 0,
        );
        $lineItems = self::getLineItemsAndSetInsDetails($itemsArr);
        $data = array_merge($data, $lineItems);
        $data['product_insurance_active'] = self::$insuredItems['is_insurance_active'];
        if (self::$insuranceEnabled) {
            $data['includeInsuranceValue'] = 1;
            $data['prefferedCurrency'] = self::$currency; //'USD';
            $data['includeDeclaredValue'] = 1;
        }
        $selectedServcies = self::getServicesArray(array('origin_country' => $data['senderCountry'], 'destination_country' => $data['receiverCountry']));
        $requestData = self::getRequestByTypes($data, $endPoint);
        return $requestData;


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

    public static function getLineItemsAndSetInsDetails($items)
    {
        $lineItems = [];
        self::$girth = 0;
        self::$shipmentWeight = 0;
        self::$insuredItems = [];
        foreach ($items as $key => $item) {
            $length = $item['length'] ?? 0;
            $width = $item['width'] ?? 0;
            $height = $item['height'] ?? 0;
            $weight = $item['weight'] ?? 0;
            $lineItems['ship_item_alone'][] = 0;
            $lineItems['height'][] = strval($height);
            $lineItems['width'][] = strval($width);
            $lineItems['length'][] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            $lineItems['weight'][] = $weight;
            $lineItems['count'][] = strval($item['quantity']);
            $prodgrith = (strval($length) + (strval($width) * 2) + (strval($height) * 2)) * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            self::$girth += $prodgrith;
            // Insurance Filter
            // $this->isInsuranceStandardFeature($item) ? $insurance_enable = TRUE : "";
            if ($item['insurance'] == 1) {
                self::$insuranceEnabled = true;
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = strval($item['price']) / 100;
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
            }
            if (!self::$isHazardous) {
                if ($item['hazardous_enabled'] && $item['hazardous_enabled'] == 1) {
                    self::$isHazardous = true;
                }
            }
        }
        return $lineItems;

    }

    public static function getServicesArray($originDestination)
    {
        $activeServices = ($originDestination['origin_country'] == $originDestination['destination_country']) ? (!empty(self::$quoteSettings['services']['domestic']) ? self::$quoteSettings['services']['domestic'] : []) : (!empty(self::$quoteSettings['services']['international']) ? self::$quoteSettings['services']['international'] : []);
        return $activeServices;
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

    public static function getRequestByTypes($data, $endPoint)
    {
        $requests = [];
        $requests['normal'] = ['endpoint' => $endPoint,
            'request' => self::getFilteredRequestBytype($data, 'normal'),
            'method' => 'POST',
            'headers' => []
        ];
        return $requests;
    }

    public static function getFilteredRequestBytype($requestData, $type)
    {
        switch ($type) {
            case 'normal':
                $request = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type', 'smartPOST']);
                break;
            case 'one_rate':
                unset($requestData['rate_type']['weight_based_pricing']);
                unset($requestData['smartPOST']);
                break;
            case 'smart_post':
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type']);
                break;
            default:
                // for home delivery special services − Premium services
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type', 'smartPOST']);
                $requestData['isHomeDeliveryPremiumService'] = 1;
                $requestData['homeDeliveryPremiumType'] = strtoupper($type); // We need to pass it in upper case
                /*$requestData['recipientPhoneNumber'] = !empty($this->postData->rate->destination->phone) ?
                    $this->postData->rate->destination->phone : '985574564';*/
                break;
        }
        return http_build_query($requestData);
    }

}
