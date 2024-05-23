<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreGlobalSettings extends Model
{
    use HasFactory;

    protected $table = "store_quote_global_settings";


    /**
     * @param $storeID
     * @return array
     */
    public static function getWeightThresholdSetting($storeID): array
    {
        $defaultSetting = ['weight_threshold_limit' => "150", 'suppress_parcel' => 1];
        $weightThresholdSettings = self::where('store_id', $storeID)->select('weight_threshold_setting')->first();
        if (blank($weightThresholdSettings)) {
            //Returning default setting for threshold
            return $defaultSetting;
        }
        return self::getDecodedSetting($weightThresholdSettings->weight_threshold_setting, $defaultSetting);

    }

    /**
     * @param $setting
     * @param $storeID
     * @return mixed
     */
    public static function appendWeightThresholdSetting($setting, $storeID)
    {
        $weightThresholdSettings = self::getWeightThresholdSetting($storeID);
        if (blank($weightThresholdSettings)) {
            return $setting;
        }
        return array_merge($setting, $weightThresholdSettings);
    }

    /**
     * @param $setting
     * @param $storeID
     * @return mixed
     */
    public static function appendErrorManagementSetting($setting, $storeID)
    {
        $errorManagementSetting = self::getErrorManagementSettings($storeID);
        if (blank($errorManagementSetting)) {
            return $setting;
        }
        return array_merge($setting, $errorManagementSetting);
    }

    /**
     * @param $setting
     * @param $storeID
     * @return mixed
     */
    public static function appendGlobalSetting($setting, $storeID)
    {
        $weightThresholdSettings = self::getWeightThresholdSetting($storeID);
        $errorManagementSetting = self::getWeightThresholdSetting($storeID);
        if (blank($weightThresholdSettings)) {
            return $setting;
        }
        return array_merge($setting, $weightThresholdSettings);
    }

    /**
     * @param $request
     * @param $storeID
     * @return void
     */
    public static function saveGlobalSettings($request, $storeID, $providerType = 2)
    {
        $weightThresholdSetting['weight_threshold_limit'] = $request['weight_threshold_limit'] ?? 150;
        $weightThresholdSetting['suppress_parcel'] = $request['suppress_parcel'] ?? 1;
        //For Error Management
        $errorManagementSetting['quote_shipping_unknown'] = $request['quote_shipping_unknown'] ?? 1;


        $globalSettings = self::where('store_id', $storeID)->first();
        if (blank($globalSettings)) {
            $globalSettings = new self();
        }

        $globalSettings->store_id = $storeID;

        //It means we only update weight threshold setting if the carrier is LTL i.e ProvType 1 is for small and 2 is for LTL
        if ($providerType == 2) {
            $globalSettings->weight_threshold_setting = jsonEncode($weightThresholdSetting);
        }

        $globalSettings->error_management_setting = jsonEncode($errorManagementSetting);
        $globalSettings->save();

    }

    /**
     * @param $storeID
     * @return array
     */
    public static function getErrorManagementSettings($storeID): array
    {
        $defaultSetting = ['quote_shipping_unknown' => "1"];

        $errorManagementSetting = self::where('store_id', $storeID)->select('error_management_setting')->first();
        if (blank($errorManagementSetting)) {
            //Returning default setting for error management
            return $defaultSetting;
        }
        return self::getDecodedSetting($errorManagementSetting->error_management_setting, $defaultSetting);

    }


    /**
     * @param $columnSetting
     * @param $defaultSetting
     * @return array|mixed
     */
    public static function getDecodedSetting($columnSetting, $defaultSetting)
    {
        $dbSettings = jsonDecode($columnSetting, true);
        return !empty($dbSettings) ? $dbSettings : $defaultSetting;
    }
}
