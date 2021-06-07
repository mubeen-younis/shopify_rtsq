<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreWebhooks extends Model
{
    use HasFactory;

    protected $fillable = ['store_id', 'webhooks'];

    protected $table = 'store_webhooks';

    public static function saveWebHooksResponse($storeId, $response)
    {
        $storeWhere = ['store_id' => $storeId];
        $store = self::firstOrNew($storeWhere);
        $store->store_id = $storeId;
        $store->webhooks = jsonEncode($response);
        $store->updated_at = now();
        $store->save();
        return $store->id;
    }
}
