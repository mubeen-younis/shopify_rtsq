<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreGlobalSettings extends Model
{
    use HasFactory;


    /**
     * @param $storeID
     * @return array
     */
    public static function getWeightThresholdSetting($storeID): array
    {
        //TODO:We get it from DB
        return ['weight_threshold_limit' => 200, 'suppress_parcel' => 2];
    }
}
