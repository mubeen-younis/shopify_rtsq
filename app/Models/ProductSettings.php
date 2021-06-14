<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductSettings extends Model
{
    use HasFactory;

    protected $table = 'product_settings';

    public static function getProductVariant($productId, $variantId)
    {
        $product = self::where(['source_product_id' => $productId, 'variant_id' => $variantId])->first();
        if (!blank($product)) {
            return $product;
        }
        return [];
    }
}
