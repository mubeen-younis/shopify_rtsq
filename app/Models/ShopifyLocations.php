<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShopifyLocations extends Model
{
    use HasFactory;

    protected $table = "shopify_locations";


    public static function getLocationByShopifyID($shopifyLocID)
    {
        return optional(self::where('location_id', $shopifyLocID)->select('location_params'))->first()->location_params ?? null;
    }
}
