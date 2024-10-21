<?php

namespace App\CustomClasses\RoadRunner;

use App\Constants\Endpoints;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\LtlCompileQuotes;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class RoadRunnerCompileQuotes extends LtlCompileQuotes
{

    /**
     * If the parent class has a constructor, call it, otherwise do nothing.
     */
    public function __construct()
    {
        parent::__construct();
        self::$isHazardous = false;
    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequest($settings, $objectData): array
    {
        $this->setObjectDetails($objectData);
        self::setQuoteSettings($settings);
        self::setAccessorials();

        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];

        $installedProviderID = $settings['installed_provider_id'];
        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);
        //Installed provider fall in hide method by cart rule
        if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['cart'] ?? [])) {
            Log::info('RoadRunner with installed provider ' . $installedProviderID . " fall in cart level filter");
            return [];
        }

        foreach ($originWithItems as $locId => $itemDetails) {

            //Checking if shipment level rule applied, then moving to next shipment
            if (CarrierProviders::installedProviderFallInHideMethods($installedProviderHideMethodRules, self::$shippingRulesFiltersDetail['shipment'][$locId] ?? [], 'shipment')) {
                Log::info('RoadRunner with installed provider ' . $installedProviderID . " fall in shipment level filter");
                continue;
            }
            // Checking if shipment is ltl or fall in weight threshold then setting the request
            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
                continue;
            }

            //Setting it to false due to issue identified during multi shipment
            self::$isHazardous = false;

            self::$provRequestArray[$locId] = self::getRequest($settings, $itemDetails, $locId);
        }

        return self::$provRequestArray;
    }

    /**
     * @param $settings
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getRequest($settings, $items, $locId): array
    {
        $itemsArr = $items['items'] ?? '';
        $locationInfo = $items['location_info'] ?? '';
        $endPoint = self::$protocol . Endpoints::getRoadRunnerEndpoint();
        $connectionSettings = !empty($settings['connection_settings']) ? jsonDecode($settings['connection_settings'], true) : [];

        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
            (self::$quoteSettings['always_quote_lift_gate_delivery'] || self::$quoteSettings['offer_lift_gate_delivery']) ||
            (self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']);

        $requestData = [
            'unique_key' => md5(time()),
            'requestKey' => md5(time()),
            'serverName' => self::$shop,

            // ---------------- Carrier Type --------------
            'dont_auth' => '1',
            'platform' => 'shopify',
            'carrierName' => 'roadrunner',
            'carrier_mode' => 'pro',

            // ------------ Carrier Credentials -------------
            'username' => $connectionSettings['username'] ?? '',
            'password' => $connectionSettings['password'] ?? '',

            // ---------------- Sender Address ---------------
            'senderCity' => $locationInfo['city'] ?? '',
            'senderState' => $locationInfo['state'] ?? '',
            'senderZip' => $locationInfo['zip_code'] ?? '',
            'senderCountryCode' => self::getCountryCode($locationInfo['country'] ?? ''),


            // ---------------- Receiver Address --------------
            'receiverCity' => self::$destination['city'] ?? '',
            'receiverState' => self::$destination['province'] ?? '',
            'receiverZip' => self::$destination['postal_code'] ?? '',
            'receiverCountryCode' => self::getCountryCode(self::$destination['country'] ?? ''),
            'addressLine' => self::$destination['address1'] ?? '',

            // ---------------- Accessosial and Commodity Details --------------
            'commdityDetails' => self::getCommodityDetails($itemsArr, $locId),
            'accessorial' => self::getAccessorials(),


        ];

        //Setting Cut off details for LTL Carriers
        $requestData = self::setCutOffDetailsForLTL($itemsArr, $requestData);
        //Here we are setting carrier API request curl timeout limit for WS
        $requestData = self::setAdditionalCommonParams($requestData);
        // Setting Handling Unit Settings
        $requestData = self::setHandlingUnitSettings($requestData);
        //Setting final request array
        return CarrierProviders::getRequestArray($endPoint, $requestData, []);
    }


    /**
     * @return string[]
     */
    public static function getAccessorials(): array
    {
        $accessorialArray = [];

        if (self::$isLiftgateEnabled) {
            $accessorialArray[] = 'LGD';
        }
        if (self::$isResidential) {
            $accessorialArray[] = 'RSD';
        }
        if (self::$isHazardous) {
            $accessorialArray[] = 'HAZ';
        }


        return $accessorialArray;
    }

    /**
     * Returns Commodity Details of line items.
     * @param $items
     * @param $locId
     * @return array
     */
    public static function getCommodityDetails($items, $locId): array
    {
        if (self::isPackagingExist(self::$itemsPalletPackaging, $locId)) {
            return self::packagedItemsFrom3dBin($locId, $items);
        }

        $lineItems = [];

        foreach ($items as $key => $item) {

            $lineItems[$key]['piecesOfLineItem'] = $item['quantity'] ?? '';
            $lineItems[$key]['lineItemClass'] = $item['freight_class'] ?? '';
            $lineItems[$key]['lineItemLength'] = $item['length'] ?? '';
            $lineItems[$key]['lineItemWidth'] = $item['width'] ?? '';
            $lineItems[$key]['lineItemHeight'] = $item['height'] ?? '';
            $lineItems[$key]['lineItemWeight'] = $item['weight'] ?? '';
            $lineItems[$key]['lineItemNMFC'] = $item['nmfc'] ?? '';

            $lineItems[$key]['lineItemPalletFlag'] = 0;
            $lineItems[$key]['lineItemPackageCode'] = 'PLT';


            if (!self::$isHazardous && (isset($item['hazardous_enabled']) && $item['hazardous_enabled'] == 1)) {
                self::$isHazardous = true;
            }

        }

        return $lineItems;
    }

    /**
     * Returns packaged Items From 3dbin Pallet Packaging
     * @param $locId
     * @param $items
     * @return array
     */
    public static function packagedItemsFrom3dBin($locId, $items): array
    {
        $packedItemsInBoxes = [];

        foreach (self::$itemsPalletPackaging[$locId]['boxes'] as $key => $box) {

            $boxDetail = $box['pallet_data'];

            [$totalLineItemPriceInBox, $insuranceEnabled, $hazardousEnabled] = self::sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items);

            if (!self::$isHazardous && $hazardousEnabled) {
                self::$isHazardous = $hazardousEnabled;
            }

            $packedItemsInBoxes[$key]['piecesOfLineItem'] = 1;
            $packedItemsInBoxes[$key]['lineItemPalletFlag'] = 1;
            $packedItemsInBoxes[$key]['lineItemClass'] = $boxDetail['freight_class'] ?? '';
            $packedItemsInBoxes[$key]['lineItemLength'] = $boxDetail['d'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWidth'] = $boxDetail['w'] ?? '';
            $packedItemsInBoxes[$key]['lineItemHeight'] = $boxDetail['h'] ?? '';
            $packedItemsInBoxes[$key]['lineItemWeight'] = $boxDetail['comulative_weight'] ?? '';
            $packedItemsInBoxes[$key]['lineItemNMFC'] = '';

            $packedItemsInBoxes[$key]['lineItemPackageCode'] = 'PLT';

        }

        return $packedItemsInBoxes;
    }

}
