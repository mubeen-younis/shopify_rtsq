<?php


namespace App\CustomClasses;


use App\Models\Locations;
use App\Models\ProductSettings;

class ProductLocation
{
    public static function groupProductsLocation($objectData)
    {
        $groupedItems = [];
        $items = $objectData['items'];
        foreach ($items as $item) {
            $product = optional(ProductSettings::getProductVariant($item['product_id'], $item['variant_id']))->toArray();
            $productSettings = !empty($product['settings']) ? jsonDecode($product['settings'], true) : [];
            if (blank($product) || blank($productSettings)) {
                continue;
            }
            if ($productSettings['dropship_enabled'] == true) {
                $groupedItems['d' . $productSettings['dropship_location']] = $item;
            } else {
                $groupedItems[323] = $item;
            }
        }
        return $groupedItems;
    }
}
