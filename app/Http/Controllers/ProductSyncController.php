<?php

namespace App\Http\Controllers;

use App\Jobs\SyncProductsJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProductSyncController extends Controller
{
    public function syncProducts(Request $request)
    {
        $shop =/* $request['store_url']*/
            'eniture.myshopify.com';
        $recieverEmail = $request['reciever_email'];
        $this->syncShopifyProducts($shop, $recieverEmail);
        //SyncProductsJob::dispatch($shop, $recieverEmail);
        $message = 'Syncing process started! Will notify you when the syncing process is completed';
        return responseContent(arrayOfResponse(false, $message));
    }


    public function syncShopifyProducts($storeUrl, $emailAddress)
    {
        try {
            DB::connection('mysql2')->table('product_settings')->select('*')->where('user_id', $storeUrl)
                ->orderBy('id')
                ->chunk(10, function ($productsChunk) {
                    $this->saveOrUpdateProductsChunk($productsChunk);
                });
        } catch (\Exception $exception) {
            Log::info('Exception on syncing Product : Store : ' . $storeUrl . 'Issue : ' . $exception->getTraceAsString());
            // TODO : Update Table of syncing
            dd(22, $exception);
        }

    }

    public function saveOrUpdateProductsChunk($productsChunk)
    {
        $productVariants = [];
        $dropShipIds = [];
        foreach ($productsChunk as $product) {
            $filtArr['name'] = "";
            $filtArr['variant_id'] = $product->variant_id;
            $filtArr['source_product_id'] = $product->product_id;
            $filtArr['sku'] = $product->product_sku ?? null;
            $filtArr['nmfc'] = $product->nmfc ?? null;
            $filtArr['length'] = $product->product_length ?? null;
            $filtArr['width'] = $product->product_widht ?? null;
            $filtArr['height'] = $product->product_height ?? null;
            $filtArr['weight'] = $product->product_weight ?? null;
            $filtArr['quote_as_ltl'] = $product->freight_enable ?? 0;
            $filtArr['quote_as_parcel'] = $product->small_enable ?? 0;
            $filtArr['freight_class'] = $product->product_freight_class ?? null;
            $filtArr['dropship_enabled'] = $product->dropship_enable ?? 0;
            if (!empty($product->dropship_location) && $product->dropship_location != 0) {
                $dropShipId = $this->getDropshipLocId();
                $filtArr['dropship_location'] = $product->dropship_location ?? null;
            }
            $filtArr['hazardous_enabled'] = $product->hazardous_enable ?? 0;
            $filtArr['insurance'] = 0;
            $filtArr['store_id'] = 2;
            $filtArr['settings'] = jsonEncode([]);
            $productVariants[] = $filtArr;
        }

        // $noOfRowsAffected = DB::table('product_settings')->upsert($productVariants, 'variant_id');
        dd(123, $productVariants);
    }
}
