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
        $weightThresholdSettings = self::where('store_id', $storeID)->select('weight_threshold_setting')->first();
        if (blank($weightThresholdSettings)) {
            //Returning default setting for threshold
            return ['weight_threshold_limit' => "150", 'suppress_parcel' => 1];
        }
        return jsonDecode($weightThresholdSettings->weight_threshold_setting, true);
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
     * @param $request
     * @param $storeID
     * @return void
     */
    public static function saveThresholdSettings($request, $storeID)
    {
        $toSaveSetting['weight_threshold_limit'] = $request['weight_threshold_limit'] ?? 150;
        $toSaveSetting['suppress_parcel'] = $request['suppress_parcel'] ?? 1;

        $weightThresholdSettings = self::where('store_id', $storeID)->first();
        if (blank($weightThresholdSettings)) {
            $weightThresholdSettings = new self();
        }

        $weightThresholdSettings->store_id = $storeID;
        $weightThresholdSettings->weight_threshold_setting = jsonEncode($toSaveSetting);
        $weightThresholdSettings->save();

    }
}
