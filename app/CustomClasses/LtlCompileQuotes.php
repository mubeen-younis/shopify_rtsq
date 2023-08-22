<?php

namespace App\CustomClasses;

use App\Http\Traits\ProvidersHelperTrait;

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
