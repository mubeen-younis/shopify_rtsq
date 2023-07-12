<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UpdateBoxVariant extends Model
{
    use HasFactory;

    protected $table = "update_box_variant_store";

    /**
     * Updates box variants for initial stores whom we programmed product only
     * @param $multiBoxProducts
     * @param $storeID
     * @return void
     */
    public static function updateBoxVariant($multiBoxProducts, $storeID)
    {
        if (!blank($multiBoxProducts)) {
            foreach ($multiBoxProducts as $multiBoxProduct) {
                BoxSizes::where(['store_id' => $storeID, 'product_id' => $multiBoxProduct['id']])->update(['variant_id' => $multiBoxProduct['variant_id']]);
            }
        }
        self::insert(['store_id' => $storeID]);
    }
}
