<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SyncProduct extends Model
{
    use HasFactory;

    protected $table = 'sync_products';
    protected $fillable = ['queue_status'];

    public static function addOrUpdateStatus($storeId, $status)
    {
        $sync = self::firstOrNew(['store_id' => $storeId]);
        $sync->store_id = $storeId;
        $sync->queue_status = $status;
        $sync->save();
    }

    public static function getStatus($storeId)
    {
        return optional(self::where('store_id', $storeId)->first())->queue_status ?? false;
    }
}
