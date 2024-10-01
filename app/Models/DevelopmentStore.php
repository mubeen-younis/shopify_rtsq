<?php

namespace App\Models;

use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;

class DevelopmentStore extends Model
{
    use HasFactory;

    protected $table = 'development_stores';

    /**
     * Return all development stores
     * @return mixed
     */
    public static function getDevStores()
    {
        return optional(self::where('status', 1)->pluck('store_url'))->toArray();
    }

    /**
     * @param $storeUrl
     * @return ResponseFactory|Response
     */
    public static function addStore($storeUrl)
    {
        if (!empty($storeUrl) && !self::where('store_url', $storeUrl)->exists()) {
            $store = new self();
            $store->store_url = $storeUrl;
            $store->status = 1;
            $store->save();
            return responseContent(arrayOfResponse(false, $storeUrl . ' added to dev store'));
        } else {
            return responseContent(arrayOfResponse(true, 'Store URl is blank or store already exists'));
        }

    }

    public static function removeStoreFromDevelopment($storeUrl)
    {
        return self::where('store_url', $storeUrl)->delete();
    }
}
