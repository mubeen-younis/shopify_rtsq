<?php

namespace App\Models;

use App\Constants\Constants;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Locations extends Model
{
    use HasFactory;

    public static function getLocationByUuId($id)
    {
        $location = self::where('uuid', $id)->first();
        if ($location !== null) {
            return responseContent(arrayOfResponse(false, '', ['location' => $location]));
        }
        return responseContent(arrayOfResponse(true, 'No Location Found'));
    }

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

    public static function getWarehouse($warehouseId = null)
    {
        if ($warehouseId === null) {
            $locations = Locations::where('type', Constants::WAREHOUSE)->first();
        } else {
            $locations = Locations::where('id', $warehouseId)->first();
        }
        if (!blank($locations)) {
            return $locations;
        }
        return [];
    }

    public static function getStoreDropships($storeId)
    {
        $locations = Locations::where('type', Constants::DROPSHIP)
            ->where('store_id', $storeId)
            ->get();
        if (!blank($locations)) {
            return $locations;
        }
        return [];
    }
    public static function getDropship($dropshipId = null)
    {
        if ($dropshipId === null) {
            $locations = Locations::where('type', Constants::DROPSHIP)->first();
        } else {
                $locations = Locations::where('id', $dropshipId)->first();
            }
        if (!blank($locations)) {
                return $locations;
        }
        return [];
    }


}
