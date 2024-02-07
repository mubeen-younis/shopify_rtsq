<?php

namespace App\CustomClasses;

use App\Http\Traits\ProvidersHelperTrait;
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
    }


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

}
