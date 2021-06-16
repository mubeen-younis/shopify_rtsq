<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductSettings extends Model
{
    use HasFactory;

    protected $table = 'product_settings';

    // protected $hidden = ['id']; // add all columns which you want to hide

    protected $fillable = ['source_product_id', 'variant_id'];

    public static function getProductVariant($productId, $variantId)
    {
        $product = self::where(['source_product_id' => $productId, 'variant_id' => $variantId])->first();
        if (!blank($product)) {
            return $product;
        }
        return [];
    }


    public static function addOrUpdate($productId, $variantId, $storeId, $variant)
    {
        try {
            $productWhere = ['source_product_id' => $productId, 'variant_id' => $variantId];
            $product = ProductSettings::firstOrNew($productWhere);
            $product->name = $request['name'] ?? '';
            $product->variant_id = $variantId;
            $product->source_product_id = $productId;
            $product->image_src = $variant['img_src'] ?? '';
            $product->nmfc = $variant['nmfc'] ?? '';
            $product->price = $variant['price'] ?? 0;
            $product->store_id = $storeId;
            $product->settings = jsonEncode(removeKeyValues(['nmfc', 'price', 'name', 'variant_id'], $variant));
            $product->save();
            return $product->id;
        } catch (\Exception $exception) {
            return $exception->getMessage();
        }

    }
}
