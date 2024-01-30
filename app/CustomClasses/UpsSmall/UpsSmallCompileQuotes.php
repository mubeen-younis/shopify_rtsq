<?php


namespace App\CustomClasses\UpsSmall;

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

class UpsSmallCompileQuotes extends SmallCompileQuotes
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
    public static function getQuotesRequest($settings, $objectData): array
    {
        return (new self())->getQuotesRequestArray($settings, $objectData);

    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequestArray($settings, $objectData): array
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
     * @param $params
     * @return array
     */
    public static function getRequest($settings, $items, $locId): array
    {

        $itemsArr = $items['items'] ?? [];
        $locationInfo = $items['location_info'] ?? [];
        self::setHazardousFlag($locationInfo);
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
        self::$connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];
        $endPoint = self::$protocol . Endpoints::getUpsSmallEndpoint();
        $requestData = array(
            // -------------Carrier type and Status------------- //

            'carrierName' => 'UPS Small',
            'carrier_mode' => 'pro', // use test / pro
            'ups_small_pkg_domain_name' => self::$shop, // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',     //$connectionSettings->pluginLicenseKey,

            // -------------Sender Address------------- //
            'ups_small_pkg_senderCity' => $locationInfo['city'] ?? '',
            'ups_small_pkg_senderState' => $locationInfo['state'] ?? '',
            'ups_small_pkg_senderZip' => $locationInfo['zip_code'] ?? '',
            'ups_small_pkg_senderCountryCode' => $locationInfo['country'] ?? null,

            // -------------Receiver Address------------- //
            'ups_small_pkg_reciver_city' => self::$destination['city'] ?? '',
            'ups_small_pkg_receiver_state' => self::getStateCode(self::$destination['province']),
            'ups_small_pkg_receiver_zip_code' => self::$destination['postal_code'] ?? '',
            'ups_small_pkg_receiver_countryCode' => self::$destination['country'] ?? '',
            // ===================Start Dangerous Goods / Hasmat=========================

            // ========== Residential Delivery ==========
            'ups_small_pkg_resid_delivery' => self::$isResidential == true || self::$isAutoResidential ? 'yes' : 'no',
            'ups_small_pkg_aditional_handling' => 'N',
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            // indexes for declared value
//    'includeDeclaredValue' => '1',
//    'declaredValueCurrencyCode' => 'USD',
        );
        $requestData = array_merge($requestData, self::getCredentialDetails());
        $lineItems = self::getLineItemsAndSetInsuranceDetails($itemsArr, $locId);
        $requestData = array_merge($requestData, $lineItems);

        $requestData['product_insurance_active'] = self::$insuranceEnabled ?? false;
        if (self::$insuranceEnabled) {
            $requestData['includeInsuranceValue'] = 1;
            $requestData['prefferedCurrency'] = self::$currency; //'USD';
            $requestData['includeDeclaredValue'] = 1;
        }


        self::whatDaysStoreShipOrder();
        if (self::$shipAllDays === false) {
            $requestData['shipmentWeekDays'] = self::$shipDays;
        }

        if (!self::$packagingEnabled) {
            $requestData['packagesType'] = self::$packagingDisabledMode;
        }

        $cutOffDetails = self::getShipDateTime(self::$quoteSettings);

        /*Added this condition to replace product level offset days with quote settings offset days*/
        $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
        if (!empty($cutOffDetails) && $productLevelOffsetDays > 0) {
            $cutOffDetails['shipmentOffsetDays'] = $productLevelOffsetDays;
        }

        $requestData = array_merge($requestData, $cutOffDetails);
        $activeServices = self::getActiveServices($requestData);
        $requestData = array_merge($requestData, $activeServices);
        Log::info('UPS Small request data before http build' . jsonEncode($requestData));
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);

    }

    /**
     * Returns credential details for ups
     * @return array|string[]
     */
    public static function getCredentialDetails(): array
    {
        // -------------Carrier Credentials------------- //
        $cred = [];
        if (self::$connectionSettings['rate_source'] == 2) {
            $cred['clientId'] = self::$connectionSettings['ups_client_id'] ?? '';
            $cred['clientSecret'] = self::$connectionSettings['ups_client_secret'] ?? '';
            $cred['ups_small_pkg_account_number'] = self::$connectionSettings['ups_account_number'] ?? '';
            $cred['ApiVersion'] = '2.0';
        } else {
            $cred['ups_small_pkg_username'] = self::$connectionSettings['username'] ?? '';
            $cred['ups_small_pkg_password'] = self::$connectionSettings['password'] ?? '';
            $cred['ups_small_pkg_authentication_key'] = self::$connectionSettings['api_access_key'] ?? '';
            $cred['ups_small_pkg_account_number'] = self::$connectionSettings['account_number'] ?? '';
        }
        return $cred;
    }


    /**
     * @return void
     */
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


    /**
     * @param $requestData
     * @return string[]
     */
    public static function getActiveServices($requestData): array
    {
        $originCountry = $requestData['ups_small_pkg_senderCountryCode'];
        $destinationCountry = $requestData['ups_small_pkg_receiver_countryCode'];
        $services = [
            //-----------surepost services--------------------
            'ups_small_surepost_less_than_1LB' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_LT_1LB'] ? 'yes' : 'no',
            'ups_small_surepost_1LB_or_greater' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_EG_1LB'] ? 'yes' : 'no',
            'ups_small_surepost_bpm' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_Bound_Printed_Matter'] ? 'yes' : 'no',
            'ups_small_surepost_media_mail' => self::$quoteSettings['services']['contract']['shopify_UPS_SurePost_Media'] ? 'yes' : 'no',
            'ups_small_pkg_Ground_Freight_Pricing' => self::$quoteSettings['services']['contract']['shopify_UPS_Ground_with_Freight_Pricing'] ? 'yes' : 'no'
        ];
        if ($originCountry == 'US' && $destinationCountry == 'US') {
            $services['ups_small_pkg_3_Day_Select'] = self::$quoteSettings['services']['domestic']['shopify_UPS_3_Day_Select'] ? 'yes' : 'no';
            $services['ups_small_pkg_Ground'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Ground'] ? 'yes' : 'no';
            $services['ups_small_pkg_2nd_Day_Air'] = self::$quoteSettings['services']['domestic']['shopify_UPS_2nd_Day_PM'] ? 'yes' : 'no';
            $services['ups_small_pkg_2nd_Day_Air_AM'] = self::$quoteSettings['services']['domestic']['shopify_UPS_2nd_Day_AM'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Air'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air_Saver'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Air_Saver'] ? 'yes' : 'no';
            $services['ups_small_pkg_Next_Day_Air_Early_AM'] = self::$quoteSettings['services']['domestic']['shopify_UPS_Next_Day_Early_AM'] ? 'yes' : 'no';
        } else {
            $services['ups_small_pkg_Standard'] = self::$quoteSettings['services']['international']['ups_standard_to_canada'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Express'] = self::$quoteSettings['services']['international']['ups_worldwide_express'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Express_Plus'] = self::$quoteSettings['services']['international']['ups_worldwide_express_plus'] ? 'yes' : 'no';
            $services['ups_small_pkg_Worldwide_Expedited'] = self::$quoteSettings['services']['international']['ups_worldwide_expedited'] ? 'yes' : 'no';
            $services['ups_small_pkg_Saver'] = self::$quoteSettings['services']['international']['ups_worldwide_saver'] ? 'yes' : 'no';
        }
        $services['ups_tnt'] = self::getTntDetails();
        return $services;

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
            $lineItems['ups_small_pkg_product_height'][] = strval($height);
            $lineItems['ups_small_pkg_product_width'][] = strval($width);
            $lineItems['ups_small_pkg_product_length'][] = strval($length);
            $prodWeight = $weight * strval($item['quantity']);
            self::$shipmentWeight += $prodWeight;
            $lineItems['ups_small_pkg_product_weight'][] = $weight;
            $lineItems['ups_small_pkg_product_quantity'][] = strval($item['quantity']);
            $lineItems['ups_small_pkg_post_title'][] = $item['name'] ?? null;
            $lineItems['ups_small_pkg_product_price'][] = $item['price'] ?? 0;

            // Insurance Filter
            if ($item['insurance'] == 1) {
                self::$insuranceEnabled = true;
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = $item['price'];
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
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
            $packedItemsInBoxes['ups_small_pkg_product_height'][] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_width'][] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_length'][] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes['ups_small_pkg_product_weight'][] = $boxDetail['comulative_weight'] ?? '';
            self::$shipmentWeight += $boxDetail['comulative_weight'];
            $packedItemsInBoxes['ups_small_pkg_product_quantity'][] = 1;
            $packedItemsInBoxes['ups_small_pkg_post_title'][] = '';
            $totalLineItemPriceInBox = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);
            $packedItemsInBoxes['price'][] = $totalLineItemPriceInBox;
            $packedItemsInBoxes['ups_small_pkg_product_price'][] = $totalLineItemPriceInBox;
            if (self::$insuranceEnabled) {
                self::$insuredItems['is_insurance_active'][] = 1;
                self::$insuredItems['insured_price'][] = $totalLineItemPriceInBox > 0 ? $totalLineItemPriceInBox : 0;
            } else {
                self::$insuredItems['is_insurance_active'][] = 0;
                self::$insuredItems['insured_price'][] = 0;
            }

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
     * @return array
     */
    public static function getTntDetails()
    {
        return
            [
                'access_key' => self::$connectionSettings['api_access_key'] ?? '',
                'user_id' => self::$connectionSettings['username'] ?? '',
                'password' => self::$connectionSettings['password'] ?? '',
                'weihgt' =>
                    array(
                        0 => self::$shipmentWeight,
                    ),
                'weihgt_code' => 'LBS',
                'pickup_date' => '20191108',
                // todo
                'total_packages_in_shipment' => '1',
                'currency_code' => 'USD',
                'monetary_value' => '10',
                'maximum_list_size' => '1',
                'saturday_delivery_info_request_indicator' => '1'];
    }


    /**
     * @param $settings
     * @return array
     */
    public static function getShipDateTime($settings)
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

    }


    public static function getStateCode($state)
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
