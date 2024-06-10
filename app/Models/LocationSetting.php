<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LocationSetting extends Model
{
    use HasFactory;

    protected $table = "shipment_origin";

    /**
     * @param $storeID
     * @return int
     */
    public static function getLocationSetting($storeID)
    {
        //Returning default 1 for app's warehouses and dropships
        return (int)optional(self::where('store_id', $storeID)->first())->origin_type ?? 1;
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
        $locationSetting->origin_type = $useLocationValue;
        $locationSetting->store_id = $storeID;
        $locationSetting->save();

        return (int)$locationSetting->origin_type;


    }
}
