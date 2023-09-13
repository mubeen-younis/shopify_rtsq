<?php


namespace App\CustomClasses\LocationGroups;


use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\BoxSizes;
use App\Models\Locations;
use App\Models\ProductSettings;
use App\CustomClasses\LocationGroups\GetDistance;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;


class ProductLocation
{
    public static $warehouseHazardous = false;

    public static function groupProductsLocation($objectData)
    {
        $groupedItems = [];
        $shopId = $objectData['shopId'];
        $items = $objectData['items'];
        $destination = (object)$objectData['destination'];

        dd(33,$shopId);

        $items = self::attachProductDetailsWithItems($items);


        $dropShipLocationIds = [];
        $dropShipLocations = [];

        dd(33, $items);


        foreach ($items as $item) {
            $productSettings = optional(collect(ProductSettings::getProductVariant($item['product_id'], $item['variant_id']))->except(['settings',
                'created_at',
                'updated_at', 'store_id', 'name']))->toArray();
            if (blank($productSettings)) {
                continue;
            }
            $item = array_merge($productSettings, $item);
            $item['price_dols'] = !empty($item['price']) && $item['price'] != 0 ? $item['price'] / 100 : $item['price'];
            // if items weight greater then 150 will be treat as ltl
            if ($item['quote_as_parcel']) {
                // $item['quote_as_ltl'] = ($item['weight'] * $item['quantity']) > 150 ? true : false;
                $item['quote_as_ltl'] = ($item['weight']) > 150 ? true : false;

            }

            $item['total_weight'] = (float)self::calculateTotalWeight($item);
            /*  if (!self::$isHazardous) {
                  self::checkHazardous($productSettings);
              }*/

            /*
             * Here we are first checking if a product is dropship enabled or not.
             * If it is enabled then we will get the dropship location from database and then send it for that location
             *
             * Else in warehouse if there are multiple warehouses we will find the nearist warehouse and then use
             * that one to group items.
             */

            if ($item['dropship_enabled'] == true) {

                $dropShipLocationId = (int)data_get($item, 'dropship_location', false);
                if (!$dropShipLocationId) {
                    continue;
                }

                if (!in_array($dropShipLocationId, $dropShipLocationIds)) {
                    $dropShipLocation = optional(Locations::getDropship($dropShipLocationId))->toArray();
                    $dropShip = (new self)->getLocationDistance($dropShipLocation, $destination);
                    $dropShipLocationIds[] = $dropShipLocationId;
                    $dropShipLocations[$dropShipLocationId] = $dropShip;
                    $dropShipLocations[$dropShipLocationId]['is_hazardous'] = self::checkHazardous($item);
                }
                $groupedItems['d' . $dropShipLocationId]['items'][] = $item;
                $groupedItems['d' . $dropShipLocationId]['location_info'] = $dropShipLocations[$dropShipLocationId];
                //  $groupedItems['d' . $dropShipLocationId]['hazardous'] = ;
            } else {
                /*
                 * We will choose one location if there are multiple warehouses added. And to choose from multiple warehouses
                 * what we are doing is one by one for each warehouse we will get the distance between origin and the
                 * destination and the warehouse with the nearest warehouse will then be choosen as the origin for it.
                 */
                if (!self::$warehouseHazardous) {
                    self::$warehouseHazardous = self::checkHazardous($item);
                }

                $nearestAddr = (isset($nearestAddr) && !empty($nearestAddr)) ? $nearestAddr : (new self)->findNearest($destination, $shopId);
                $groupedItems['w' . $nearestAddr['id']]['items'][] = $item;
                $groupedItems['w' . $nearestAddr['id']]['location_info'] = $nearestAddr;
                $groupedItems['w' . $nearestAddr['id']]['location_info']['is_hazardous'] = self::$warehouseHazardous;
            }
        }
// Checking if Ltl Item Exists IN SHipment then treating whole shipment as ltl
        foreach ($groupedItems as $locID => $itemDetails) {
            if (self::checkLtlItemExists($itemDetails['items'])) {
                $groupedItems[$locID]['is_ltl'] = 1;
                $groupedItems[$locID]['is_shipment_parcel'] = 0;
            } else {
                $groupedItems[$locID]['is_ltl'] = 0;
                $groupedItems[$locID]['is_shipment_parcel'] = 1;
            }
        }


        if (isset($_GET['show_error'])) {
            echo '<pre>';
            echo '<============== Location Groups: =====================>';
            dump($groupedItems);
        }
        return $groupedItems;
    }


    public static function attachProductDetailsWithItems($items)
    {
        $productIDs = Arr::pluck($items, 'product_id');

        $productIDs = implode(',', $productIDs);
        $queryString = 'limit=250&fields=id,title,variants&ids=' . $productIDs;
        $details = (new ShopifyFunctions())->getStoreProducts($shop, $queryString);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);
        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);

        $shopifyProductsResponse = collect($shopifyResponse['products'] ?? []);

        foreach ($multiBoxProducts as $index => $prodSettings) {
            $sourceProductId = $prodSettings['source_product_id'];
            $variantIdDb = $prodSettings['variant_id'];
            $product = $shopifyProductsResponse->where('id', $sourceProductId)->first();

            if (blank($product)) {
                continue;
            }

            $variantDetail = collect($product['variants'])->where('id', $variantIdDb)->first();

            if (!blank($variantDetail)) {
                $name = blank($variantDetail['title']) || $variantDetail['title'] == "Default Title" ? $product['title'] : $variantDetail['title'];
                if (count($product['variants']) > 1) {
                    $name = $product['title'] . " - " . $variantDetail['title'];
                }
            }


            $multiBoxProductsArr[$index]['name'] = $name;
            $multiBoxProductsArr[$index]['sku'] = $variantDetail['sku'] ?? $prodSettings['sku'] ?? null;
            $multiBoxProductsArr[$index]['product_id'] = $prodSettings['id'];
            $multiBoxProductsArr[$index]['boxes'] = BoxSizes::getBoxesFromProductSettingsId($prodSettings['id']);
        }
    }

    public static function checkHazardous($productSettings)
    {
        return $productSettings['hazardous_enabled'] ?? false;
    }

    /**
     * Calculates item total weight
     * @param $item
     * @return string
     */
    public static function calculateTotalWeight($item)
    {
        return number_format($item['quantity'] * $item['weight'], 2);
    }

    public function getLocationDistance($location, $destination)
    {
        $distance = GetDistance::findDistance([[
            'city' => $location['city'] ?? '',
            'state' => $location['state'] ?? '',
            'zip' => $location['zip_code'] ?? '',
            'country' => $location['country'] ?? ''
        ]], $destination);

        $location['miles'] = !empty($distance[0]['distance_mi']) ? removeString($distance[0]['distance_mi']) : '';
        $location['metres'] = !empty($distance[0]['distance_m']) ? removeString($distance[0]['distance_m']) : '';


        return $location;
    }

    public function findNearest($destination, $shopId)
    {

        $warehouses = Locations::locations(['type' => Constant::WAREHOUSE, 'store_id' => $shopId]);

        if (count($warehouses) > 0) {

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

            try {
                $distances = GetDistance::findDistance($origins, $destination);
            } catch (\Exception $exception) {
                Log::info('Exception on getting nearest address ' . jsonEncode($exception->getTraceAsString()));
                $distances = null;
            }

            if (!blank($distances)) {
                $distances = collect($distances);
                Log::info('Distances ' . jsonEncode($distances) . "Warehouses " . jsonEncode($warehouses));
                $minDistanceOrigin = $distances->where('distance_m', $distances->min('distance_m'))->first();
                $minOriginZip = $minDistanceOrigin['origin_zip'] ?? "";
                $nearestWarehouse = $warehouses->where('zip_code', $minOriginZip)->first();

                if (blank($minOriginZip) || blank($nearestWarehouse)) {
                    $nearestWarehouse = $warehouses->first();
                    $nearestWarehouse->miles = null;
                    $nearestWarehouse->metres = null;
                } else {
                    $nearestWarehouse->miles = !empty($minDistanceOrigin['distance_mi']) ? removeString($minDistanceOrigin['distance_mi']) : null;
                    $nearestWarehouse->metres = !empty($minDistanceOrigin['distance_m']) ? removeString($minDistanceOrigin['distance_m']) : null;
                }


            } else {
                $nearestWarehouse = $warehouses->first();
                $nearestWarehouse->miles = null;
                $nearestWarehouse->metres = null;
            }
            return $nearestWarehouse->toArray();
        } else {
            return arrayOfResponse(true, 'No Warehouse Found');
        }

    }

    public static function checkLtlItemExists($itemDetails)
    {

        return collect($itemDetails)->contains('quote_as_ltl', 1);
    }


}
