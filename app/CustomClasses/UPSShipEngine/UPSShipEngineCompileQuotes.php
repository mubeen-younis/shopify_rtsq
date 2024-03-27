<?php


namespace App\CustomClasses\UPSShipEngine;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\CustomClasses\SmallCompileQuotes;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxesType;
use App\Models\BoxSizes;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class UPSShipEngineCompileQuotes extends SmallCompileQuotes
{

    public function __construct()
    {
        parent::__construct();
    }

    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public static function getQuotesRequest($settings, $objectData)
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequestArray($settings, $objectData)
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];

        foreach ($originWithItems as $locId => $itemDetails) {
            // Checking if shipment is ltl then setting request
            if (!$itemDetails['is_shipment_parcel']) {
                continue;
            }
            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }
        return self::$provRequestArray;
    }

    /**
     * Returns request of UPS via Shipengine
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $items, $locId)
    {
        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::setHazardousFlag($locationInfo);
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $endPoint = self::$protocol . Endpoints::getUpsSmallViaShipEngineEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            'carrierName' => 'shipEngine',
            'carrier_mode' => 'pro', // use test / pro
            'server_name' => self::$shop, // use test / pro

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
            'senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::getStateCode(self::$destination['province']),
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'residentialDelivery' => self::$isResidential == true || self::$isAutoResidential ? 'yes' : 'no',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),

        );

        $requestData = array_merge($requestData, self::getAPICreds());

        $requestData['commdityDetails'] = self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId);

        $requestData['includeDeclaredValue'] = self::$insuranceEnabled ?? false;

        if (!self::$packagingEnabled) {
            $requestData['packagesType'] = self::$packagingDisabledMode;
        }

        // Added this block of code for cutoff time and delivery estimates functionality
        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForSmall($itemsArr, $requestData);

        return CarrierProviders::getRequestArray($endPoint, $requestData, []);

    }


    /**
     * @return array
     */
    public static function getAPICreds()
    {
        $apiData = [];
        if (!empty(self::$connectionSettings['shipengine_api_key'])) {
            $apiData['apiKey'] = self::$connectionSettings['shipengine_api_key'];
            $apiData['myCarriersInShipengine'] = '1';
        }
        if (!empty(self::$connectionSettings['carrier_id'])) {
            $apiData['shipEngineCarrierIds'][] = self::$connectionSettings['carrier_id'];
            $apiData['myCarriersInShipengine'] = '1';
        }


        return $apiData;
    }


    /**
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getLineItemsAndSetInsuranceDetails($items, $locId): array
    {
        if (self::isPackagingExist($locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }

        $wsLineItems = [];
        self::$girth = 0;
        self::$shipmentWeight = 0;

        foreach ($items as $key => $item) {
            $length = $item['length'] ?? 0;
            $width = $item['width'] ?? 0;
            $height = $item['height'] ?? 0;
            $weight = $item['weight'] ?? 0;
            $lineItems['ship_item_alone'] = 0;
            $lineItems['lineItemHeight'] = strval($height);
            $lineItems['lineItemWidth'] = strval($width);
            $lineItems['lineItemLength'] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            $lineItems['lineItemWeight'] = $weight;
            $lineItems['piecesOfLineItem'] = strval($item['quantity']);
            $lineItems['lineItemPrice'] = strval($item['price']);

            $wsLineItems[] = $lineItems;
            // Insurance Filter
            if ($item['insurance'] == 1) {
                self::$insuranceEnabled = true;
            }
        }

        return $wsLineItems;

    }


    /**
     * @param $locId
     * @return bool
     */
    public static function isPackagingExist($locId): bool
    {
        if (self::$packagingEnabled && (isset(self::$itemsPackaging[$locId]['boxes']) && !blank(self::$itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }


    /**
     * @param $locId
     * @param $items
     * @return array
     */
    public static function packagedItemsFrom3dBin($locId, $items): array
    {
        self::$shipmentWeight = 0;
        $wsLineItems = [];
        foreach (self::$itemsPackaging[$locId]['boxes'] as $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
            $packedItemsInBoxes['ship_item_alone'] = 1;

            $packedItemsInBoxes['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            self::$shipmentWeight += $boxDetail['comulative_weight'];
            $packedItemsInBoxes['piecesOfLineItem'] = 1;
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes['lineItemPrice'] = $totalLineItemPriceInBox;
            $wsLineItems[] = $packedItemsInBoxes;

        }
        return $wsLineItems;
    }


    /**
     * @param $box
     * @param $items
     * @return int|mixed
     */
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


    /**
     * @param $state
     * @return string
     */
    public static function getStateCode($state): string
    {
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
     * @param $locationInfo
     * @return void
     */
    public static function setHazardousFlag($locationInfo)
    {
        if (isset($locationInfo['is_hazardous']) && $locationInfo['is_hazardous'] == 1) {
            self::$isHazardous = true;
        }
        self::$isHazardous = false;
    }

}
