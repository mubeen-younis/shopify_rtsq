<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProductSettings extends Model
{
    use HasFactory;

    protected $table = 'product_settings';

    // protected $hidden = ['id']; // add all columns which you want to hide

    protected $fillable = ['source_product_id', 'variant_id', 'dropship_location'];

    public static function getProductVariant($productId, $variantId)
    {
        $product = self::where(['source_product_id' => $productId, 'variant_id' => $variantId])->first();
        if (!blank($product)) {
            return $product;
        }
        return [];
    }

    public static function getProductVariantForFdo($productId, $variantId)
    {
        $product = self::where(['source_product_id' => $productId, 'variant_id' => $variantId])
            ->select(
                'id as _id',
                'source_product_id as product_id',
                'variant_id',
                'quote_as_ltl as freight_enable',
                'quote_as_parcel as small_enable',
                'freight_class as product_freight_class',
                'weight as product_weight',
                'width as product_widht',
                'height as product_height',
                'length as product_length',
                'hazardous_enabled as hazardous_enable',
                'dropship_enabled as dropship_enable',
                'nmfc',
                'dropship_location',
                'sku as product_sku',
                DB::raw('null as hazmat_details'),
                DB::raw('null as handle'),
                DB::raw('null as hazmat_class')
            )
            ->first();
        return $product;
    }


    public static function addOrUpdate($productId, $variantId, $storeId, $variant)
    {
        try {
            Log::info('Product INfo :' . $productId . ' ' . jsonEncode($variant));
            $productWhere = ['source_product_id' => $productId, 'variant_id' => $variantId];
            $product = ProductSettings::firstOrNew($productWhere);
            //$product->name = $variant['name'] ?? null;
            $product->variant_id = $variantId;
            $product->source_product_id = $productId;
            $product->image_src = $variant['img_src'] ?? null;
            $product->nmfc = $variant['nmfc'] ?? null;
            $product->price = $variant['price'] ?? 0;
            $product->markup = $variant['markup'] ?? null;
            $product->sku = $variant['sku'] ?? null;
            $product->width = $variant['width'] ?? null;
            $product->height = $variant['height'] ?? null;
            $product->length = $variant['length'] ?? null;
            $product->weight = $variant['weight'] ?? null;
            $product->insurance = $variant['insurance'] ?? false;
            $product->quote_as_ltl = $variant['quote_as_ltl'] ?? false;
            $product->quote_as_parcel = $variant['quote_as_parcel'] ?? false;
            $product->freight_class = $variant['freight_class'] ?? null;
            $product->dropship_enabled = $variant['dropship_enabled'] ?? false;
            $product->hazardous_enabled = $variant['hazardous_enabled'] ?? false;
            $product->item_ship_as = $variant['item_ship_as'] ?? 0;
            $product->allow_vertically = $variant['allow_vertically'] ?? 0;
            $product->pallet_item_ship_as = $variant['pallet_item_ship_as'] ?? 0;
            $product->pallet_allow_vertically = $variant['pallet_allow_vertically'] ?? 0;
            $product->store_id = $storeId;
            $product->settings = jsonEncode(Arr::only($variant, ['offset_days']));
            $product->dropship_location = $variant['dropship_location'] ?? null;
            $product->save();
            return $product->variant_id;
        } catch (\Exception $exception) {
            Log::info('produt settings exception' . $storeId . jsonEncode($exception));
            return $exception->getMessage();
        }

    }

    public static function getMultiBoxProducts($storeId, $getPallets = false)
    {
        $whereCond = ['store_id' => $storeId];
        if ($getPallets) {
            $whereCond['pallet_item_ship_as'] = 2;
        } else {
            $whereCond['item_ship_as'] = 2;
        }
        return optional(self::where($whereCond)->select('id', 'name', 'sku', 'variant_id', 'source_product_id')->get())->toArray() ?? [];
    }

}
