<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\Locations;
use App\Models\ProductSettings;
use App\Models\Store;
use App\Models\StoreAddons;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ProductSettingsController extends Controller
{
    public static $variantsInfo = [];

    public static $productTitle = '';
    public static $productImage = '';


    public function getProductSettings(Request $request)
    {
        $shop = $request->shop;
        $productId = $request->product_id;
        $storeId = $request->store_id;
        $sbsStatus = StoreAddons::isSbsAddonEnabled($storeId);
        $palletStatus = StoreAddons::isPalletAddonEnabled($storeId);
        $productVariants = self::getProductVariants($shop, $productId);
        if (isset($productVariants['error'])) {
            return responseContent($productVariants);
        }
        self::getVariantsFromDb($productId, $productVariants);
        $dropshipLocations = Locations::getStoreDropships($storeId);
        return responseContent(arrayOfResponse(false, '', ['variants' => self::$variantsInfo,
            'product_id' => $productId,
            'title' => self::$productTitle,
            'image' => self::$productImage,
            'dropships' => $dropshipLocations,
            'is_sbs_enabled' => $sbsStatus,
            'is_pallet_enabled' => $palletStatus
        ]));


    }

    public function saveProductSettings(Request $request)
    {
        $variantsResp = [];
        $productId = $request->product_id;
        $storeId = $request->store_id;
        foreach ($request->variants as $variant) {
            $variantId = $variant['variant_id'];
            $variantsResp[] = ProductSettings::addOrUpdate($productId, $variantId, $storeId, $variant);
        }
        return responseContent(arrayOfResponse(false, 'Successfully saved product settings', ['products' => $variantsResp]));

    }

    public static function getProductVariants($shop, $productId)
    {
        $shopifyProductDetails = (new ShopifyFunctions())->getProductDetails($shop, $productId);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($shopifyProductDetails['endpoint'],
            $shopifyProductDetails['request'], $shopifyProductDetails['headers'], $shopifyProductDetails['method'], false);
        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        if (isset($shopifyResponse['errors'])) {
            Log::info('Shopify Error ' . jsonEncode($shopifyResponse));
            return arrayOfResponse(true, 'Product Not Found');
        }
        self::$productImage = $shopifyResponse['product']['image']['src'] ?? null;
        self::$productTitle = $shopifyResponse['product']['title'];
        return $shopifyResponse['product']['variants'];

    }

    public static function getVariantsFromDb($productId, $productVariants)
    {
        foreach ($productVariants as $variant) {
            $variantId = $variant['id'];
            $variantInfo = ['variant_title' => $variant['title'] == "Default Title" && count($productVariants) == 1 ? '' :
                $variant['title'],
                'variant_price' => $variant['price'] ?? '',
                'variant_sku' => $variant['sku'] ?? '',
                'variant_image' => $variant['image_id'] ?? '',
                'shopify_variant_id' => $variantId ?? '',
            ];
            $variantDbInfo = optional(ProductSettings::getProductVariant($productId, $variantId))->toArray() ?? [];
            self::$variantsInfo[] = array_merge($variantInfo, $variantDbInfo);
        }
    }
}
