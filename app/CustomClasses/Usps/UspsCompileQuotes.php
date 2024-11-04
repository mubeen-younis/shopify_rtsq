<?php

namespace App\CustomClasses\Usps;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\SmallCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

class UspsCompileQuotes extends SmallCompileQuotes
{
    protected static $activeServices;
    protected static $allUSPSServices;
    protected static $enabledServiceByTypes;
    protected static $uspsServicesWithBoxType;
    protected static $servicesThatCanBeWeightBased;

    public function __construct()
    {
        parent::__construct();
        self::$activeServices = [];
        self::$enabledServiceByTypes = [];
        self::$allUSPSServices = self::setUspsServices();
        self::$uspsServicesWithBoxType = self::setUspsServicesWithBoxType();
        self::$servicesThatCanBeWeightBased = self::setServicesThatCanBeWeightBased();
    }

    public static function setUspsServices()
    {
        return [
            'RG' => [
                'title' => 'Ground Advantage',
                'box_type' => 'customBoxes',
                'index' => 'Retail_Ground'
            ],
            'FCPIS' => [
                'title' => 'First-Class Package International Service',
                'box_type' => 'customBoxes',
                'index' => 'First-Class_Package_International_Service'
            ],

            'PME' => [
                'title' => 'Priority Mail Express',
                'box_type' => 'UMEB',
                'index' => 'Priority_Mail_Express'
            ],
            'PMIE' => [
                'title' => 'Priority Mail International Express',
                'box_type' => 'UMEB',
                'index' => 'Priority_Mail_International_Express'
            ],
            'PM' => [
                'title' => 'Priority Mail',
                'box_type' => 'UPMB',
                'index' => 'Priority_Mail'
            ],
            'PMI' => [
                'title' => 'Priority Mail International',
                'box_type' => 'UPMB',
                'index' => 'Priority_Mail_International'
            ],

            'PMFR' => [
                'title' => 'Priority Mail Flat Rate',
                'box_type' => 'UFLAT',
                'index' => 'Priority_Mail_Flat_Rate'
            ],
            'PMIFRB' => [
                'title' => 'Priority Mail International Flat Rate Box',
                'box_type' => 'UFLAT',
                'index' => 'Priority_Mail_International_Flat_Rate_Box'
            ],
        ];
    }

    public static function setUspsServicesWithBoxType()
    {
        return [
            'customBoxes' => ['RG' => 'Ground Advantage', 'FCPIS' => 'First-Class Package International Service'],
            'UMEB' => ['PME' => 'Priority Mail Express', 'PMIE' => 'Priority Mail International Express'],
            'UPMB' => ['PM' => 'Priority Mail', 'PMI' => 'Priority Mail International'],
            'UFLAT' => ['PMFR' => 'Priority Mail Flat Rate', 'PMIFRB' => 'Priority Mail International Flat Rate Box']
        ];
    }

    public static function setServicesThatCanBeWeightBased()
    {
        return [
            'FCM' => 'First Class Mail', 'PM' => 'Priority Mail', 'PME' => 'Priority Mail Express',
            'PMI' => 'Priority Mail International', 'PMIE' => 'Priority Mail International Express'
        ];
    }

    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }

    public function getQuotesRequestArray($settings, $objectData): array
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];

        $installedProviderID = $settings['installed_provider_id'];
        $installedProviderNickName = $settings['nickname'] ?? "";
        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($settings['installed_provider_id']);
        //Installed provider fall in hide method by cart rule
        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
            Log::info($installedProviderNickName . ' with installed provider ' . $installedProviderID . " fall in cart level filter");
            return [];
        }

        foreach ($originWithItems as $locId => $itemDetails) {
            //Checking if shipment level rule applied, then moving to next shipment
            if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
                Log::info($installedProviderNickName . ' with installed provider ' . $installedProviderID . " fall in shipment level filter");
                continue;
            }

            $isItemMultiPacked = collect($itemDetails['items'])->filter(function ($item) {
                return data_get($item, 'item_ship_as') == 2;

            });

            if (!$itemDetails['is_shipment_parcel'] || !blank($isItemMultiPacked)) {
                continue;
            }

            if (self::multiBoxItemExist($itemDetails)) {
                continue;
            }

            self::$provRequestArray[$locId] = $this->getRequest($settings, $itemDetails, $locId);
        }

        return self::$provRequestArray;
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
     * @param $params
     * @return array
     */
    public function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::$largeCartItems = $items['large_cart_items'] ?? [];
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        $endPoint = self::$protocol . Endpoints::getUspsEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            /*  carrierName is mendatory to get quotes for specific Carrier. */
            'carrierName' => 'usps', // purolator
            'carrier_mode' => 'pro', // use test / pro
            'server_name' => self::$shop, // use test / pro
            'requestKey' => md5(time()),

            'rateTier' => self::$quoteSettings['pricing_level'] ?? 'retail', //retail, commercialBase, commercialPlus
            /*
            comment "dont_auth" if you want Authentication.
            Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',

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
            'includeDeclaredValue' => self::$insuranceEnabled ? '1' : '0',
        );

        self::setActiveServicesArray([
            'origin_country' => $requestData['senderCountry'], 'destination_country' => $requestData['receiverCountry']
        ]);
        $requestData = array_merge($requestData, ['activeServices' => self::$enabledServiceByTypes]);

        $requestData['binResponse'] = self::getSbsPackedBoxes($locId);
        $requestData['binsReqArr'] = ProvidersHelperTrait::getGroupedUSPSBoxes(self::$shopId);

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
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

    /**
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getLineItemsAndSetInsuranceDetails($items, $locId)
    {
        //Overriding with large cart items
        if (!empty(self::$largeCartItems)) {
            $items = self::$largeCartItems;
        }

        $lineItems = [];
        self::$girth = 0;
        self::$shipmentWeight = 0;

        foreach ($items as $key => $item) {
            $length = $item['length'] ?? null;
            $width = $item['width'] ?? null;
            $height = $item['height'] ?? null;
            $weight = $item['weight'] ?? 0;
            $quantity = $item['quantity'] ?? 0;
            $price = $item['price'] ?? 0;

            if (isset($item['insurance']) && $item['insurance'] == 1) {
                self::$insuranceEnabled = true;
            }

            $wslineItems['ship_item_alone'] = $item['ship_item_alone'] ?? 0;
            $wslineItems['piecesOfLineItem'] = strval($quantity);
            $wslineItems['lineItemHeight'] = strval($height);
            $wslineItems['lineItemWidth'] = strval($width);
            $wslineItems['lineItemLength'] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            $wslineItems['lineItemPrice'] = $price;
            $wslineItems['lineItemWeight'] = $weight;
            $wslineItems['lineItemCount'] = strval($item['quantity']);
            $lineItems[$item['id'] ?? $key] = $wslineItems;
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

    public static function setActiveServicesArray($originDestination)
    {
        $serviceType = $originDestination['origin_country'] == $originDestination['destination_country'] ? 'domestic' : 'international';

        $allServicesByType = self::$quoteSettings['services'][$serviceType] ?? [];
        self::setEnabledServicesByTypes($allServicesByType, $serviceType);
    }

    /**
     * @param $services
     * @param $serviceType
     * @return void
     */
    public static function setEnabledServicesByTypes($services, $serviceType)
    {

        // Verifies the services by box type.
        foreach (self::$allUSPSServices as $service) {
            $serviceIndex = $service['index'];
            if (isset($services[$serviceIndex]) && $services[$serviceIndex]) {
                self::$enabledServiceByTypes[$serviceType][] = $service['title'];
            }
        }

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


}
