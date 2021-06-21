<?php


namespace App\CustomClasses\LocationGroups;


use App\Constants\Constants;
use App\Models\Locations;
use App\Models\ProductSettings;
use App\CustomClasses\LocationGroups\GetDistance;


class ProductLocation
{
    public $instorePickUpEnabled = false;
    public static $isHazardous = false;

    public static function groupProductsLocation($objectData)
    {
        $groupedItems = [];
        $shopId = $objectData['shopId'];
        $items = $objectData['items'];
        $destination = (object)$objectData['destination'];
        $dropShipLocationIds = [];

        foreach ($items as $item) {
            $product = optional(ProductSettings::getProductVariant($item['product_id'], $item['variant_id']))->toArray();
            $productSettings = !empty($product['settings']) ? jsonDecode($product['settings'], true) : [];
            $item = array_merge($item, $productSettings);
            if (blank($product) || blank($productSettings)) {
                continue;
            }
            $item['total_weight'] = self::calculateTotalWeight($item);
            if (!self::$isHazardous) {
                self::checkHazardous($productSettings);
            }

            /*
             * Here we are first checking if a product is dropship enabled or not.
             * If it is enabled then we will get the dropship location from database and then send it for that location
             *
             * Else in warehouse if there are multiple warehouses we will find the nearist warehouse and then use
             * that one to group items.
             */

            if ($productSettings['dropship_enabled'] == true) {
                if (!in_array((int)data_get($productSettings, 'dropship_location', 0), $dropShipLocationIds)) {
                    $dropshipLocation = optional(Locations::getDropship($productSettings['dropship_location']))->toArray();
                    $dropShipLocationIds[] = $productSettings['dropship_location'];
                }
                $groupedItems['d' . $productSettings['dropship_location']]['items'][] = $item;
                $groupedItems['d' . $productSettings['dropship_location']]['location_info'] = $dropshipLocation;
            } else {
                /*
                 * We will choose one location if there are multiple warehouses added. And to choose from multiple warehouses
                 * what we are doing is one by one for each warehouse we will get the distance between origin and the
                 * destination and the warehouse with the nearest warehouse will then be choosen as the origin for it.
                 */
                $nearestAddr = (isset($nearestAddr) && !empty($nearestAddr)) ? $nearestAddr : (new self)->findNearest($destination, $shopId);
                $groupedItems['w' . $nearestAddr['id']]['items'][] = $item;
                $groupedItems['w' . $nearestAddr['id']]['location_info'] = $nearestAddr;
            }
        }

        $groupedItems['is_hazardous'] = self::$isHazardous;
        return $groupedItems;
    }

    public static function checkHazardous($productSettings)
    {
        self::$isHazardous = $productSettings['hazardous_enabled'];
    }

    public static function calculateTotalWeight($item)
    {
        return number_format((float)$item['quantity'] * $item['weight'], 2);
    }

    public function findNearest($destination, $shopId)
    {

        $warehouses = Locations::locations(['type' => Constants::WAREHOUSE, 'store_id' => $shopId]);
        // if there is more than 1 warehouse then we will create combinations and send request to google api

        if (count($warehouses) > 0) {
            if (count($warehouses) == 1) {
                $warehouse = $warehouses->toArray();
                return $warehouse[0];
            }
            $origins = [];

            foreach ($warehouses as $value) { // start loop for fetching multiple warehouses

                $city = trim($value->city);
                $state = trim($value->state);
                $zip = str_replace(' ', '', trim($value->zip_code)); // remove the white-spaces in the zip.
                $country = trim($value->country);
                // make an array of all origins.
                $origins[] = [
                    'city' => $city,
                    'state' => $state,
                    'zip' => $zip,
                    'country' => $country
                ];
            }

            $distances = GetDistance::findDistance($origins, $destination);
            $distances = collect($distances);
            $minDistanceOrigin = $distances->where('distance_m', $distances->min('distance_m'))->first();
            $nearestWarehouse = $warehouses->where('zip_code', $minDistanceOrigin['origin_zip'])->first();

            return $nearestWarehouse->toArray();
        } else {
            return arrayOfResponse(true, 'No Warehouse Found');
        }

    }


}
