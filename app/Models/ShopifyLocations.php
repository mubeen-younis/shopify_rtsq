<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShopifyLocations extends Model
{
    use HasFactory;

    protected $table = "shopify_origin";


    public static function getLocationByShopifyID($shopifyLocID)
    {
        return optional(self::where('location_id', $shopifyLocID)->select('origin_params'))->first()->origin_params ?? null;
    }

    /**
     * @param $locationID
     * @param $storeID
     * @param $locationParams
     * @return int
     */
    public static function addOrUpdateShopifyLocation($locationID, $storeID, $locationParams)
    {
        $shopifyLocation = self::where(['store_id' => $storeID, 'location_id' => $locationID])->first();
        if ($shopifyLocation == null) {
            $shopifyLocation = new self();
        }
        $shopifyLocation->location_id = $locationID;
        $shopifyLocation->store_id = $storeID;
        $shopifyLocation->origin_params = jsonEncode($locationParams);
        $shopifyLocation->save();

        return (int)$shopifyLocation->location_id;
    }
}
