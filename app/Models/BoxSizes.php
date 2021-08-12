<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BoxSizes extends Model
{
    use HasFactory;

    protected $table = 'box_sizes';

    public static function getStoreBoxSizes($storeId)
    {
        return optional(self::where('store_id', $storeId)->where('product_id', null)->get())->toArray() ?? [];
    }

    public static function getBoxesFromProductSettingsId($prodSettingsId)
    {
        return optional(self::where('product_id', $prodSettingsId)->get())->toArray() ?? [];
    }
}
