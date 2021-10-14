<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Models\ProductSettings;
use Illuminate\Http\Request;

class ProductsController extends Controller
{
    /*    public function getVariantDetail(Request $request)
        {
            $productId = $request->product_id ?? null;
            $variantId = $request->variant_id ?? null;
            if (blank($productId) || blank($variantId)) {
                return fdoError('Required parameters are missing', 403);
            }

            $productDetail = ProductSettings::getProductVariantForFdo($productId, $variantId);
            if (blank($productDetail)) {
                return fdoError('Variant detail not found', 404);
            }
            return fdoSuccess($productDetail);
        }*/


    public function getProductDetail(Request $request, $productId, $variantId)
    {
        if (blank($productId) || blank($variantId)) {
            return fdoError('Required parameters are missing', 403);
        }

        $productDetail = ProductSettings::getProductVariantForFdo($productId, $variantId);
        if (blank($productDetail)) {
            return fdoError('Variant detail not found', 404);
        }
        return fdoSuccess($productDetail);
    }
}
