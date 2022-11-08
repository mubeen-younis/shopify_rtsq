<?php

namespace App\CustomClasses;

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
        if ($shipmentWeight > $weightThreshold) {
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
    public static function isPackagingExist($itemsPackaging, $locId)
    {
        if ((isset($itemsPackaging[$locId]['boxes']) && !blank($itemsPackaging[$locId]['boxes']))) {
            return true;
        }
        return false;
    }

}
