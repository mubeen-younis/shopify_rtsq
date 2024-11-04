<?php

namespace App\CustomClasses;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

class SmallCompileQuotes
{

    protected static $shop;
    protected static $shopId;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol;
    protected static $isResidential;
    protected static $isHazardous;
    protected static $quoteSettings;
    protected static $connectionSettings;
    protected static $insuranceEnabled;
    protected static $insuredItems;
    /**
     * @var false
     */
    protected static $isAutoResidential;

    protected static $girth;
    protected static $shipmentWeight;
    protected static $currency;
    protected static $storeDateTime;
    /**
     * Check whether all days are selected
     * @var bool
     */
    protected static $shipAllDays;

    /**
     * Days on which store ship orders
     * @var array
     */
    protected static $shipDays;
    protected static $packagingEnabled;
    protected static $itemsPackaging;
    protected static $isEligibleForOneRate;
    protected static $packagingDisabledMode;
    protected static $largeCartItems;
    /**
     * @var array
     */
    protected static $shippingRulesFiltersDetail;


    public function __construct()
    {
        self::$shop = null;
        self::$shopId = null;
        self::$storeDateTime = null;
        self::$destination = [];
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isResidential = false;
        self::$isHazardous = false;
        self::$quoteSettings = [];
        self::$connectionSettings = [];
        self::$insuranceEnabled = false;
        self::$insuredItems = [];
        self::$isAutoResidential = false;
        self::$girth = 0;
        self::$shipmentWeight = 0;
        self::$currency = null;
        self::$shipAllDays = true;
        self::$shipDays = [];
        self::$packagingEnabled = false;
        self::$itemsPackaging = [];
        self::$isEligibleForOneRate = false;
        self::$largeCartItems = [];
        self::$shippingRulesFiltersDetail = [];
    }

    /**
     * @param $itemsArr
     * @param $requestData
     * @return mixed
     */
    public static function setCutOffDetailsForSmall($itemsArr, $requestData)
    {
        try {
            // Added this block of code for cutoff time and delivery estimates functionality
            if (isset(self::$quoteSettings['delivery_estimate_options']) && self::$quoteSettings['delivery_estimate_options'] != "1") {

                self::whatDaysStoreShipOrder();
                if (self::$shipAllDays === false) {
                    $requestData['shipmentWeekDays'] = self::$shipDays;
                }

                $cutOffDetails = self::getShipDateTime(self::$quoteSettings);
                /*Added this to replace quote settings offset days with product level offset days*/
                $productLevelOffsetDays = ProvidersHelperTrait::getProductLevelOffsetDays($itemsArr);
                $cutOffDetails = ProvidersHelperTrait::shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays,
                    self::$quoteSettings);


                $requestData = array_merge($requestData, $cutOffDetails);
            }

            return $requestData;

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on setting Small cutoff details ' . jsonEncode(getExceptionLogArr($exception)));
            return $requestData;
        }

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
     * Gets Ship Date Time
     * @param $settings
     * @return array
     */
    public static function getShipDateTime($settings)
    {
        return ProvidersHelperTrait::getShipDateTime($settings, self::$storeDateTime);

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

            if (!$itemDetails['is_shipment_parcel']) {
                continue;
            }

            self::$provRequestArray[$locId] = $this->getRequest($settings, $itemDetails, $locId);
        }
        return self::$provRequestArray;
    }

    /**
     * @param $objectData
     */
    public function setObjectDetails($objectData)
    {
        self::$shop = $objectData['shop'];
        self::$storeDateTime = $objectData['storeDateTime'];
        self::$shopId = $objectData['shopId'];
        self::$currency = $objectData['currency'];
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'] ?? false;
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        self::$packagingEnabled = $objectData['packagingEnabled'] ?? false;
        self::$itemsPackaging = $objectData['itemsPackaging'] ?? [];
        self::$packagingDisabledMode = $objectData['installedAddons']['sbs']['sbs_disabled_mode'] ?? Constant::DEF_PKGING_MODE_SBS_DISABLED;
        self::$shippingRulesFiltersDetail = $objectData['shippingRulesFiltersDetail'] ?? [];
    }

}
