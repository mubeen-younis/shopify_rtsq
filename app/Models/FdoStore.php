<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FdoStore extends Model
{
    use HasFactory;

    protected $fillable = ['store_id', 'status'];

    public static function saveOrUpdateFdoConnection($fdoCompanyId, $storeId, $status)
    {
        $fdo = self::firstOrNew(['store_id' => $storeId]);
        $fdo->store_id = $storeId;
        $fdo->company_id = $fdoCompanyId;
        $fdo->status = $status;
        $fdo->save();
    }

    public static function checkFdoConnectivity($storeId)
    {
        return optional(self::where('store_id', $storeId)->first())->toArray() ?? [];
    }

    public static function updateFdoStore($storeId, $status)
    {
        self::where('store_id', $storeId)->update(['status' => $status]);
    }
}
