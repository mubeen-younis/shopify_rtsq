<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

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
            $locations = Locations::where('type', Constant::WAREHOUSE)->first();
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
        $locations = Locations::where('type', Constant::DROPSHIP)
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
            $locations = Locations::where('type', Constant::DROPSHIP)->first();
        } else {
            $locations = Locations::where('id', $dropshipId)->first();

        }
        if (!blank($locations)) {
            return $locations;
        }
        return [];
    }

    public static function saveDropshipFromImportProducts($details)
    {
        $additionals['nickname'] = $details['nickname'] ?? null;
        $additionals['instore_pickup'] = false;
        $additionals['local_delivery'] = false;
        $additionals['suppress_rates'] = false;
        $additionals['instore_pickup_data']['miles'] = null;
        $additionals['instore_pickup_data']['postalCodes'] = null;
        $additionals['instore_pickup_data']['checkout_description'] = null;
        $additionals['local_delivery_data']['miles'] = null;
        $additionals['local_delivery_data']['postalCodes'] = null;
        $additionals['local_delivery_data']['local_delivery_fee'] = null;
        $additionals['local_delivery_data']['checkout_description'] = null;
        $location = new self();
        $location->uuid = Str::orderedUuid()->toString();
        $location->nickname = $details['nickname'];
        $location->store_id = $details['store_id'];
        $location->type = Constant::DROPSHIP;
        $location->zip_code = $details['zip_code'];
        $location->city = $details['city'];
        $location->state = $details['state'];
        $location->country = $details['country'];
        $location->additionals = jsonEncode($additionals);
        $location->save();
        return $location;
    }


}
