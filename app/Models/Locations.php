<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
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


    /**
     * @param $storeId
     * @param $type
     * @return array
     */
    public static function getLocationsForFdo($storeId, $type)
    {
        $typeSelect = DB::raw("(CASE WHEN type='1' THEN 'w' WHEN type='2' THEN 'd' ELSE '' END) as type");
        $locations = self::select($typeSelect, 'id', 'city', 'zip_code as zip', 'country as country_code', 'state as province_code', 'nickname as name')
            ->where('store_id', $storeId);
        if (!blank($type)) {
            $locations = $locations->where('type', $type);
        }
        return optional($locations->get())->toArray() ?? [];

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
        $location = new self();
        $location->uuid = Str::orderedUuid()->toString();
        $location->nickname = $details['nickname'];
        $location->store_id = $details['store_id'];
        $location->type = Constant::DROPSHIP;
        $location->zip_code = $details['zip_code'];
        $location->city = $details['city'];
        $location->state = $details['state'];
        $location->country = $details['country'];
        $location->additionals = jsonEncode(self::getAdditionals($details['nickname'] ?? null));
        $location->save();
        return $location;
    }

    public static function saveEnitureStoreDropship($storeId, $details)
    {
        $location = self::where(['store_id' => $storeId,
            'type' => Constant::DROPSHIP,
            'zip_code' => $details['zip'],
            'city' => $details['city'],
            'state' => $details['state'],
        ])->first();
        if ($location === null) {
            $location = new self();
            $location->uuid = Str::orderedUuid()->toString();
            $location->additionals = jsonEncode(self::getAdditionals($details['nick_name'] ?? null));
        }
        if (empty($details['nick_name'])) {
            $nickname = $details['zip'] . '_' . $details['city'] . '_' . $details['state'];
        } else {
            $nickname = $details['nick_name'];
        }
        $location->eniture_dropship_id = $details['id'];
        $location->nickname = $nickname;
        $location->store_id = $storeId;
        $location->type = Constant::DROPSHIP;
        $location->zip_code = $details['zip'];
        $location->city = $details['city'];
        $location->state = $details['state'];
        $location->country = $details['country'];
        $location->save();
        return $location;
    }

    public static function getAdditionals($nickname)
    {
        $additionals['nickname'] = $nickname;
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
        return $additionals;
    }


}
