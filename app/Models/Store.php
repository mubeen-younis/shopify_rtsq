<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Store extends Model
{
    use HasFactory;

    protected $fillable = ['store_url', 'access_token', 'status'];

    public static function getAccessToken($shop)
    {
        $store = self::where('store_url', $shop)
            ->select('access_token')->first();
        return optional($store)->access_token;
    }

    public static function getStoreIdFromShop($shop)
    {
        $store = self::where('store_url', $shop)
            ->select('id')->first();
        return optional($store)->id;
    }
}
