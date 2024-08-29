<?php


namespace App\CustomClasses\WWEXGroupSmall;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\SmallCompileQuotes;


class WWEXGroupSmallCompileQuotes extends SmallCompileQuotes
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
        self::$largeCartItems = $items['large_cart_items'] ?? [];
        self::setHazardousFlag($locationInfo);
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $endPoint = self::$protocol . Endpoints::getWWEXGroupSmallEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            'carrierName' => 'WWE SmPkg',
            'carrier_mode' => 'pro', // use test / pro
            'speed_ship_domain_name' => self::$shop, // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',
            'ApiVersion' => '2.0',

            // -------------Sender Address------------- //
            'speed_ship_senderCity' => $locationInfo['city'] ?? '',
            'speed_ship_senderState' => $locationInfo['state'] ?? '',
            'speed_ship_senderZip' => $locationInfo['zip_code'] ?? '',
            'speed_ship_senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'speed_ship_reciver_city' => self::$destination['city'] ?? '',
            'speed_ship_receiver_state' => self::getStateCode(self::$destination['province']),
            'speed_ship_receiver_zip_code' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'residentials_delivery' => self::$isResidential == true || self::$isAutoResidential ? 'yes' : 'no',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),

        );

        $requestData = array_merge($requestData, self::getAPICreds());

        $lineItems = self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId);
        $requestData = array_merge($requestData, $lineItems);

        //$requestData['includeDeclaredValue'] = self::$insuranceEnabled ?? false;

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

        return ['clientId' => self::$connectionSettings['client_id'] ?? '',
            'clientSecret' => self::$connectionSettings['wwex_client_secret'] ?? ''];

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

        //Overriding with large cart items
        if (!empty(self::$largeCartItems)) {
            $items = self::$largeCartItems;
        }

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
            $lineItems['product_height_array'][] = strval($height);
            $lineItems['product_width_array'][] = strval($width);
            $lineItems['product_length_array'][] = strval($length);

            $prodWeight = $weight * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            $lineItems['speed_ship_product_weight'][] = $weight;

            $lineItems['speed_ship_quantity_array'][] = strval($item['quantity']);
            $lineItems['speed_ship_title_array'][] = $item['name'] ?? null;
            $lineItems['speed_ship_product_price_array'][] = $item['price'] ?? 0;

            // Insurance Filter
            if (!self::$insuranceEnabled && $item['insurance'] == 1) {
                self::$insuranceEnabled = true;

            }


        }

        return $lineItems;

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
        $packedItemsInBoxes = [];
        foreach (self::$itemsPackaging[$locId]['boxes'] as $box) {
            self::$insuranceEnabled = false;
            $boxDetail = $box['bin_data'];
            $packedItemsInBoxes['ship_item_alone'][] = 1;
            $packedItemsInBoxes['product_height_array'][] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['product_width_array'][] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['product_length_array'][] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['speed_ship_product_weight'][] = $boxDetail['comulative_weight'] ?? '';
            self::$shipmentWeight += $boxDetail['comulative_weight'];
            $packedItemsInBoxes['speed_ship_quantity_array'][] = 1;
            $packedItemsInBoxes['speed_ship_title_array'][] = '';
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes['speed_ship_product_price_array'][] = $totalLineItemPriceInBox;

        }
        return $packedItemsInBoxes;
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
