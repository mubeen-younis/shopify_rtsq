<?php

namespace App\Models;

use http\Env\Request;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Store extends Model
{
    use HasFactory;

    protected $fillable = ['store_url', 'access_token', 'status', 'is_car_serv_reg'];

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


    public static function addOrUpdateStore($shop, $accessToken)
    {
        $storeWhere = ["store_url" => $shop];
        $store = Store::firstOrNew($storeWhere);
        $store->store_url = $shop;
        $store->access_token = $accessToken;
        $store->status = 1;
        $store->updated_at = now();
        $store->save();
        return $store->id;
    }

    public static function updateCarrierServiceStatus($shop, $status)
    {
        self::where('store_url', $shop)
            ->update(['is_car_serv_reg' => $status]);
    }

    public static function isCarrierServiceRegistered($shop)
    {
        return optional(self::where('store_url', $shop)
            ->first())->is_car_serv_reg ?? false;
    }


    public static function isAppInstalled($shop)
    {
        return optional(self::where('store_url', $shop)
            ->first())->status ?? false;
    }

    public static function storeInstallationStatus($shop)
    {
        return self::where('store_url', $shop)
            ->where('status', 1)
            ->exists() ?? false;

    }

    /**
     * @return mixed
     */
    public static function getProdActiveStoreCount()
    {
        $excludedStores = DevelopmentStore::select('store_url')->where('status', 1)->get()->pluck('store_url');
        return Store::where(function ($query) use ($excludedStores) {
            $query->whereNotIn('store_url', $excludedStores)
                ->where('store_url', 'not like', "%dev-%")
                ->where('store_url', 'not like', "%qa-%")
                ->where('status', 1);
        })->count();
    }
}
