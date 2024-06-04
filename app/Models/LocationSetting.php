<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LocationSetting extends Model
{
    use HasFactory;

    protected $table = "location_setting";

    /**
     * @param $storeID
     * @return int|mixed
     */
    public static function getLocationSetting($storeID)
    {
        //Returning default 1 for app's warehouses and dropships
        return optional(self::where('store_id', $storeID)->first())->use_location ?? 1;
    }


    /**
     * @param $storeID
     * @param $useLocationValue
     * @return mixed
     */
    public static function addOrUpdateLocationSetting($storeID, $useLocationValue)
    {
        $locationSetting = self::where('store_id', $storeID)->first();
        if ($locationSetting == null) {
            $locationSetting = new self();
        }
        $locationSetting->use_location = $useLocationValue;
        $locationSetting->store_id = $storeID;
        $locationSetting->save();

        return (int)$locationSetting->use_location;


    }
}
