<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Locations extends Model
{
    use HasFactory;

    public static function getLocationById($id)
    {
        $location = self::where('id', $id)->first();
        if ($location !== null) {
            return responseContent(arrayOfResponse(false, '', ['location' => $location]));
        }
        return responseContent(arrayOfResponse(true, 'No Location Found'));
    }

    public static function getLocations($storeId)
    {
        $locations = Locations::where('store_id', $storeId)
            ->get();
        if (blank($locations)) {
            return responseContent(arrayOfResponse(true, 'No Locations Available'));
        }
        return responseContent(arrayOfResponse(false, '', ['locations' => $locations]));
    }

    public static function locations($warehouseWhere)
    {
        $locations = Locations::where($warehouseWhere)->get();
        if (!blank($locations)) {
            return $locations;
        }
        return [];
    }
}
