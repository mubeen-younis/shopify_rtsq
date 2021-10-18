<?php

namespace App\Models;

use http\Env\Request;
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

    public static function isStoreAnRtsqUser($shop)
    {
        $store = self::where('store_url', $shop)
            ->where('status', 1)
            ->select('id')->exists();
        return $store;
    }

    public static function getStoreIdFromShop($shop)
    {

        $store = self::where('store_url', $shop)
            ->select('id')->first();
        return optional($store)->id;
    }

    public function testFunc()
    {
        dd(4, $this->shop);
    }

    public static function addOrUpdateStore($shop, $accessToken)
    {
        /*$storeData = [
         'store_url' => $shop,
         'access_token' => $accessToken,
         'updated_at'=>now()
     ];
     $storeWhere = ["store_url" => $shop];
     Store::updateOrCreate($storeWhere, $storeData);*/
        $storeWhere = ["store_url" => $shop];
        $store = Store::firstOrNew($storeWhere);
        $store->store_url = $shop;
        $store->access_token = $accessToken;
        $store->status = 1;
        $store->updated_at = now();
        $store->save();
        return $store->id;
        // Inserting Data in Database
        // Store::insert($storeData);
    }
}
