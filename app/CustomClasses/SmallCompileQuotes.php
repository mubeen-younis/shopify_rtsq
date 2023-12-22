<?php

namespace App\CustomClasses;

use App\Constants\Constant;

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

    }

}
