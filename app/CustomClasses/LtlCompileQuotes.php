<?php

namespace App\CustomClasses;

use App\Http\Traits\ProvidersHelperTrait;
use App\Models\ShippingRule;
use Illuminate\Support\Facades\Log;

class LtlCompileQuotes
{
    protected static $shop;
    protected static $destination;
    protected static $provRequestArray;
    protected static $protocol;
    protected static $isLiftgateEnabled;
    protected static $isResidential;
    /**
     * @var false
     */
    protected static $isAutoResidential;

    protected static $isHazardous;

    protected static $storeDateTime;
    protected static $activeProvidersCount;
    protected static $weightThresholdSettings;

    protected static $quoteSettings;
    /**
     * Check whether all days are selected
     * @var bool
     */
    protected static $shipAllDays;
    /**
     * Sets Insurance active or not
     * @var bool
     */
    protected static $insurance;

    /**
     * Days on which store ship orders
     * @var array
     */
    protected static $shipDays;
    protected static $itemsPalletPackaging;
    protected static $insideDeliveryAsOption;
    protected static $limitedAccessEnabled;
    /**
     * @var array
     */
    protected static $errorManagementSettings;
    protected static $shippingRulesFiltersDetail;

    protected static $appointmentAccessorialEnabled;

    public function __construct()
    {
        self::$shop = null;
        self::$destination = null;
        self::$provRequestArray = [];
        self::$protocol = "https://";
        self::$isLiftgateEnabled = false;
        self::$isResidential = false;
        self::$isHazardous = false;
        self::$isAutoResidential = false;
        self::$storeDateTime = null;
        self::$quoteSettings = [];
        self::$shipAllDays = true;
        self::$shipDays = [];
        self::$insurance = false;
        self::$itemsPalletPackaging = [];
        self::$insideDeliveryAsOption = false;
        self::$limitedAccessEnabled = false;
        self::$appointmentAccessorialEnabled = false;
        self::$activeProvidersCount = 0;
        self::$weightThresholdSettings = [];
        self::$errorManagementSettings = [];
        self::$shippingRulesFiltersDetail = [];
    }


    /**
     * @param $settings
     * @param $objectData
     * @return array
     */
    public function getQuotesRequest($settings, $objectData)
    {
        $this->setObjectDetails($objectData);
        $originWithItems = $objectData['originWithItems'] ?? [];
        self::$provRequestArray = [];

        $installedProviderID = $settings['installed_provider_id'];
        $installedProviderNickName = $settings['nickname'] ?? "";
        $installedProviderHideMethodRules = ShippingRule::getInstalledProvHideMethodRules($installedProviderID);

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

            // Checking if shipment is ltl or fall in weight threshold then setting the request
            if (!$itemDetails['is_ltl'] && !$this->isSmallEligibleForLtl($itemDetails, self::$weightThresholdSettings['weight_threshold_limit'] ?? null)) {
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
        self::$destination = $objectData['destination'];
        self::$isResidential = $objectData['isDestResidential'];
        self::$isAutoResidential = $objectData['autoResidential'] ?? false;
        self::$itemsPalletPackaging = $objectData['itemsPalletPackaging'] ?? [];
        self::$activeProvidersCount = $objectData['activeProvidersCount'] ?? 0;
        self::$weightThresholdSettings = $objectData['storeGlobalSettings']['weightThresholdSettings'] ?? [];
        self::$errorManagementSettings = $objectData['storeGlobalSettings']['errorManagementSettings'] ?? [];
        self::$shippingRulesFiltersDetail = $objectData['shippingRulesFiltersDetail'] ?? [];
    }

    /**
     * @param $requestData
     * @param int $timeLimit
     * @return mixed
     */
    public static function setAdditionalCommonParams($requestData, int $timeLimit = 6)
    {
        if (self::$activeProvidersCount > 1 && $timeLimit > 0) {
            $requestData['carrier_time_limit'] = $timeLimit;
        }

        if (!empty(self::$errorManagementSettings) && isset(self::$errorManagementSettings['quote_shipping_unknown'])) {
            $requestData['dontQuoteIfParamMissing'] = self::$errorManagementSettings['quote_shipping_unknown'] == "1" ? 0 : 1;
        }

        return $requestData;
    }


    /**
     * @param $shipmentDetails
     * @param $weightThreshold
     * @return bool
     */
    public function isSmallEligibleForLtl($shipmentDetails, $weightThreshold = 150): bool
    {
        $shipmentWeight = 0;
        foreach ($shipmentDetails['items'] as $item) {
            $shipmentWeight += $item['weight'] * $item['quantity'];
        }
        if ($shipmentWeight >= $weightThreshold) {
            return true;
        }
        return false;
    }


    /**
     * Sets shipment cart value
     * @param $items
     * @return float|int
     */
    public static function getCartTotalValue($items)
    {
        $amountInCents = 0;
        foreach ($items as $item) {
            $amountInCents += $item['quantity'] * $item['price'];
        }
        return $amountInCents != 0 ? convertCentsToDols($amountInCents) : 0;
    }


    /**
     * @param $locId
     * @return bool
     */
    public static function isPackagingExist($itemsPackaging, $locId): bool
    {
        if ((isset($itemsPackaging[$locId]['boxes']) && !blank($itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }

    /**
     * @param $box
     * @param $items
     * @return array
     */
    public static function sumPriceOfItemsInBoxAndSetInsuranceFlag($box, $items)
    {
        $sum = 0;
        $insuranceEnabled = false;
        $hazardousEnabled = false;
        $items = collect($items);
        $packedItems = $box['items'];
        foreach ($packedItems as $packedItem) {
            $itemDetail = $items->where('id', $packedItem['id'])->first();
            if (isset($itemDetail['price'])) {
                $sum += $itemDetail['price'];
            }
            if (isset($itemDetail['insurance']) && $itemDetail['insurance'] == 1) {
                $insuranceEnabled = true;
            }
            if (isset($itemDetail['hazardous_enabled']) && $itemDetail['hazardous_enabled'] == 1) {
                $hazardousEnabled = true;
            }
        }
        return [$sum, $insuranceEnabled, $hazardousEnabled];
    }

    /**
     * Gets Country Code
     * @param $country
     * @return string
     */
    public static function getCountryCode($country)
    {
        $country = strtolower($country);
        switch ($country) {
            case 'usa':
                $countryCode = 'US';
                break;
            case 'canada':
            case 'can':
                $countryCode = 'CA';
                break;
            default:
                $countryCode = strtoupper($country);
                break;
        }
        return $countryCode;
    }


    /**
     * @param $itemsArr
     * @param $requestData
     * @return mixed
     */
    public static function setCutOffDetailsForLTL($itemsArr, $requestData)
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
                $cutOffDetails = ProvidersHelperTrait::shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays, self::$quoteSettings);


                $requestData = array_merge($requestData, $cutOffDetails);
            }

            return $requestData;

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on setting LTL cutoffdetails ' . jsonEncode(getExceptionLogArr($exception)));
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
     * @return void
     */
    public static function setQuoteSettings($settings)
    {
        self::$quoteSettings = !empty($settings['quote_settings']) ? jsonDecode($settings['quote_settings'], true) : [];
    }


    /**
     * @return void
     */
    public static function setAccessorials()
    {
        self::$isLiftgateEnabled = !empty(self::$quoteSettings) &&
            (self::$quoteSettings['always_quote_lift_gate_delivery'] ||
                self::$quoteSettings['offer_lift_gate_delivery'] ||
                (self::$isAutoResidential && self::$quoteSettings['auto_detected_residential_addresses_Lfg']));

        self::$insideDeliveryAsOption = !empty(self::$quoteSettings) &&
            isset(self::$quoteSettings['inside_delivery_as_option']) && self::$quoteSettings['inside_delivery_as_option'];
        self::$limitedAccessEnabled = !empty(self::$quoteSettings) &&
            (
                (isset(self::$quoteSettings['always_quote_limited_access_delivery']) && self::$quoteSettings['always_quote_limited_access_delivery']) ||
                (isset(self::$quoteSettings['offer_limited_access_delivery'])) && self::$quoteSettings['offer_limited_access_delivery']
            );

    }

    /**
     * @param $requestData
     * @return mixed
     */
    public static function setHandlingUnitSettings($requestData)
    {
        if (isset(self::$quoteSettings['weight_of_handling_unit']) && !blank(self::$quoteSettings['weight_of_handling_unit'])) {
            $requestData['handlingUnitWeight'] = self::$quoteSettings['weight_of_handling_unit'];
        }
        if (isset(self::$quoteSettings['max_weight_per_handling_unit']) && !blank(self::$quoteSettings['max_weight_per_handling_unit'])) {
            $requestData['maxWeightPerHandlingUnit'] = self::$quoteSettings['max_weight_per_handling_unit'];
        }
        return $requestData;
    }

}
