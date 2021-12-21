<?php

namespace App\CustomClasses\Usps;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Arr;

class UspsCompileQuotes
{
    protected static $shop;
    protected static $shopId;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol = "https://";
    protected static $isLiftgateEnabled = false;
    protected static $isResidential = false;
    protected static $quoteSettings = [];
    protected static $insuranceEnabled = false;
    protected static $insuredItems = [];
    protected static $activeServices = [];
    /**
     * @var false
     */
    protected static $isAutoResidential = false;

    protected static $girth = 0;
    protected static $shipmentWeight = 0;
    protected static $currency = '';
    /**
     * Check whether all days are selected
     * @var bool
     */

    /**
     * Days on which store ship orders
     * @var array
     */
    protected static $shipDays;
    /**
     * Check whether all days are selected
     * @var bool
     */
    protected static $shipAllDays;
    protected static $storeDateTime;
    protected static $packagingEnabled;
    protected static $itemsPackaging;
    protected static $allUSPSServices;
    protected static $enabledServiceByTypes;
    protected static $uspsServicesWithBoxType;
    protected static $servicesThatCanBeWeightBased;

    public function __construct()
    {
        self::$shop = '';
        self::$shopId = '';
        self::$destination = [];
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isLiftgateEnabled = false;
        self::$isResidential = false;
        self::$quoteSettings = [];
        self::$insuranceEnabled = false;
        self::$insuredItems = [];
        self::$isAutoResidential = false;
        self::$girth = 0;
        self::$shipmentWeight = 0;
        self::$currency = '';
        self::$packagingEnabled = false;
        self::$storeDateTime = null;
        self::$shipAllDays = true;
        self::$itemsPackaging = [];
        self::$allUSPSServices = self::setUspsServices();
        self::$uspsServicesWithBoxType = self::setUspsServicesWithBoxType();
        self::$servicesThatCanBeWeightBased = self::setServicesThatCanBeWeightBased();
    }

    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }

    public function getQuotesRequestArray($settings, $objectData)
    {
        self::$shop = $objectData['shop'];
        self::$storeDateTime = $objectData['storeDateTime'];
        self::$shopId = $objectData['shopId'];
        self::$currency = $objectData['currency'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        self::$packagingEnabled = $objectData['packagingEnabled'] ?? false;
        self::$itemsPackaging = $objectData['itemsPackaging'] ?? [];
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];

        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl and items are not in multi-packaging then setting request
            $isItemMultiPacked = collect($itemDetails['items'])->filter(function ($item) {
                return data_get($item, 'item_ship_as') == 2;

            });

            if (!$itemDetails['is_shipment_parcel'] || !blank($isItemMultiPacked)) {
                continue;
            }
            if (self::multiBoxItemExist($itemDetails)) {
                continue;
            }

            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }

        return self::$provRequestArray;
    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];

        $endPoint = self::$protocol . Endpoints::getUspsEndpoint();

        $requestData = array(
            // -------------Carrier type and Status------------- //

            /*  carrierName is mendatory to get quotes for specific Carrier. */
            'carrierName' => 'usps', // purolator
            'carrier_mode' => 'pro', // use test / pro
            'server_name' => self::$shop, // use test / pro
            'requestKey' => md5(time()),
            /*
            comment "dont_auth" if you want Authentication.
            Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'includeDeclaredValue' => '1',
            'platform' => 'shopify', //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountry' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountry' => self::$destination['country'] ?? '',
            'commdityDetails' => self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId),
            'sbsPackaging' => self::isPackagingExist($locId) ? '1' : '0',
        );
        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }
        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
        $requestData = array_merge($requestData, $cutOffDetails);

        self::setActiveServicesArray(['origin_country' => $requestData['senderCountry'], 'destination_country' => $requestData['receiverCountry']]);
        $requestData = array_merge($requestData, ['activeServices' => self::$enabledServiceByTypes]);
        $requestData['binResponse'] = self::getSbsPackedBoxes($locId);
        $requestData['binsReqArr'] = ProvidersHelperTrait::getGroupedUSPSBoxes(self::$shopId);
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }


    /**
     * if any item in USPS is multi packed then we dont have to send request to WS
     * @param $itemDetails
     */
    public static function multiBoxItemExist($itemDetails)
    {
        return collect($itemDetails['items'])->where('item_ship_as', 2)->count() > 0;
    }


    /**
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getLineItemsAndSetInsuranceDetails($items, $locId)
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
            $quantity = $item['quantity'] ?? 0;
            $price = $item['price'] ?? 0;

            $WslineItems['ship_item_alone'] = 0;
            $WslineItems['piecesOfLineItem'] = strval($quantity);
            $WslineItems['lineItemHeight'] = strval($height);
            $WslineItems['lineItemWidth'] = strval($width);
            $WslineItems['lineItemLength'] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            $WslineItems['lineItemPrice'] = $price > 0 ? $price / 100 : 0;
            $WslineItems['lineItemWeight'] = $weight;
            $WslineItems['lineItemCount'] = strval($item['quantity']);
            // 'insurance_enable' => 'no',

            // $prodgrith = ($length + $width) * 2 + $height * 2 * $item['quantity'];
            // self::$shipmentWeight += $prodWeight;
            // self::$girth += $prodgrith;
            $lineItems[$item['id']] = $WslineItems;
        }
        return $lineItems;
    }

    public static function isPackagingExist($locId)
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['boxes']) && !blank(self::$itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }

    public static function getSbsPackedBoxes($locId)
    {
        $binResponse = [];
        $boxLocId = self::$itemsPackaging[$locId] ?? null;
        if (blank($boxLocId)) {
            return [];
        }

        if (isset($boxLocId['customBoxes']) && self::isPackagingExist($locId) && !empty($boxLocId['customBoxes']['boxes']) && !isset($boxLocId['customBoxes']['unpacked'])) {
            $binResponse['customBoxes'] = $boxLocId['customBoxes']['packed'];
        }
        // USPS Priority MAIL
        if (isset($boxLocId['UPMB']) && self::isPackagingExist($locId) && !empty($boxLocId['UPMB']['boxes']) && !isset($boxLocId['UPMB']['unpacked'])) {
            $binResponse['UPMB'] = $boxLocId['UPMB']['packed'];
        }

        // Usps Priority Mail Express
        if (isset($boxLocId['UMEB']) && self::isPackagingExist($locId) && !empty($boxLocId['UMEB']['boxes']) && !isset($boxLocId['UMEB']['unpacked'])) {
            $binResponse['UMEB'] = $boxLocId['UMEB']['packed'];
        }
        //Usps Priority Mail Flat Rate*
        if (isset($boxLocId['UFLAT']) && self::isPackagingExist($locId) && !empty($boxLocId['UFLAT']['boxes']) && !isset($boxLocId['UFLAT']['unpacked'])) {
            $binResponse['UFLAT'] = $boxLocId['UFLAT']['packed'];
        }
        return $binResponse;
    }

    public static function getCustomerUSPSBoxes(): array
    {
        return [];
    }

    public static function sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items)
    {
        $sum = 0;
        $items = collect($items);
        $packedItems = $box['items'];
        foreach ($packedItems as $packedItem) {
            $itemDetail = $items->where('id', $packedItem['id'])->first();
            if (isset($itemDetail['price'])) {
                $sum += $itemDetail['price'];
            }
            if (isset($itemDetail['insurance']) && $itemDetail['insurance'] == 1) {
                self::$insuranceEnabled = true;
            }
        }
        return $sum;
    }

    public static function setActiveServicesArray($originDestination)
    {
        $serviceType = $originDestination['origin_country'] == $originDestination['destination_country'] ? 'domestic' : 'international';

        $allServicesByType = self::$quoteSettings['services'][$serviceType] ?? [];
        self::setEnabledServicesByTypes($allServicesByType, $serviceType);
    }

    public static function setEnabledServicesByTypes($enabledServices, $serviceType)
    {
        // Get all services
        $allUSPSServices = self::$allUSPSServices;

        // Verifies the services by box type.
        foreach ($enabledServices as $key => $service) {
            if (!isset($allUSPSServices[$key])) {
                continue;
            }

            $service = $allUSPSServices[$key];
            self::$enabledServiceByTypes[$serviceType][] = $service['title'];
        }
    }

    public static function getAccessorials()
    {
        $accessorials = [];
        if (self::$isLiftgateEnabled) {
            $accessorials[] = 'LIFTGATE_DELIVERY';
        }

        return $accessorials;
        /* 'accessorials' => array(
    'LIFTGATE_DELIVERY',
    ),*/
    }

    public static function getFilteredRequestBytype($requestData, $type)
    {
        switch ($type) {
            case 'normal':
                $requestData = Arr::except($requestData, ['rate_type', 'one_rate_packages', 'one_rate_package_type', 'smartPOST']);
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
        return $requestData;
    }

    public static function getCountryCode($country)
    {
        $countryCode = $country;
        $country = strtolower($country);
        switch ($country) {
            case 'usa':
                $countryCode = 'US';
                break;
            case 'can':
                $countryCode = 'CA';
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

    public static function getStateCode($state)
    {
        $stateCode = $state;
        $state = strtolower($state);
        switch ($state) {
            case 'nsw':
                $stateCode = 'NS';
                break;
            case 'qld':
                $stateCode = 'QL';
                break;
            case 'tas':
                $stateCode = 'TS';
                break;
            case 'vic':
                $stateCode = 'VI';
                break;
            case 'act':
                $stateCode = 'CT';
                break;
            default:
                $stateCode = strtoupper($state);
                break;
        }
        return $stateCode;
    }

    public static function setUspsServices()
    {
        return [
            'FCM' => [
                'title' => 'First Class Mail',
                'box_type' => 'customBoxes',
            ],
            'RG' => [
                'title' => 'Retail Ground',
                'box_type' => 'customBoxes',
            ],
            'FCPIS' => [
                'title' => 'First-Class Package International Service',
                'box_type' => 'customBoxes',
            ],

            'PME' => [
                'title' => 'Priority Mail Express',
                'box_type' => 'UMEB',
            ],
            'PMIE' => [
                'title' => 'Priority Mail International Express',
                'box_type' => 'UMEB',
            ],
            'PM' => [
                'title' => 'Priority Mail',
                'box_type' => 'UPMB',
            ],
            'PMI' => [
                'title' => 'Priority Mail International',
                'box_type' => 'UPMB',
            ],

            'PMFR' => [
                'title' => 'Priority Mail Flat Rate',
                'box_type' => 'UFLAT',
            ],
            'PMIFRB' => [
                'title' => 'Priority Mail International Flat Rate Box',
                'box_type' => 'UFLAT',
            ],
        ];
    }

    public static function setUspsServicesWithBoxType()
    {
        return [
            'customBoxes' => ['FCM' => 'First Class Mail', 'RG' => 'Retail Ground', 'FCPIS' => 'First-Class Package International Service'],
            'UMEB' => ['PME' => 'Priority Mail Express', 'PMIE' => 'Priority Mail International Express'],
            'UPMB' => ['PM' => 'Priority Mail', 'PMI' => 'Priority Mail International'],
            'UFLAT' => ['PMFR' => 'Priority Mail Flat Rate', 'PMIFRB' => 'Priority Mail International Flat Rate Box']];
    }

    public static function setServicesThatCanBeWeightBased()
    {
        return ['FCM' => 'First Class Mail', 'PM' => 'Priority Mail', 'PME' => 'Priority Mail Express', 'PMI' => 'Priority Mail International', 'PMIE' => 'Priority Mail International Express'];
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
