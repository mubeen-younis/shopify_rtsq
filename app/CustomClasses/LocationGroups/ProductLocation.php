<?php


namespace App\CustomClasses\LocationGroups;


use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Controllers\LocationsController;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\Locations;
use App\Models\LocationSetting;
use App\Models\ProductSettings;
use App\CustomClasses\LocationGroups\GetDistance;
use App\Models\ShippingRule;
use App\Models\ShopifyLocations;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;


class ProductLocation
{
    public static $warehouseHazardous = false;
    public static $weightThresholdSettings = [];
    public static $errorManagementSettings = [];

    public static $shopifyLocationID = null;

    /**
     * @param $objectData
     * @return array
     */
    public static function groupProductsLocation($objectData): array
    {
        $groupedItems = [];
        $shopId = $objectData['shopId'];
        $shop = $objectData['shop'];
        $items = $objectData['items'];
        $shopifyOrigin = $objectData['requestPayload']['rate']['origin'] ?? [];


        try {
            $installedProviders = $objectData['installedProviders'] ?? [];
            $smallProvider = collect($installedProviders)->where('type', 1)->first();
            $smallProviderExist = !blank($smallProvider);
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on marking small carrier ' . jsonEncode(getExceptionLogArr($exception)));
            $smallProviderExist = true;
        }

        //Getting the type of location
        $getUseLocationType = LocationSetting::getLocationSetting($shopId);


        self::$weightThresholdSettings = $objectData['storeGlobalSettings']['weightThresholdSettings'] ?? [];
        self::$errorManagementSettings = $objectData['storeGlobalSettings']['errorManagementSettings'] ?? [];
        self::$shopifyLocationID = null;
        $destination = (object)$objectData['destination'];

        $items = self::attachTagsWithItems($items, $shop);

        $dropShipLocationIds = [];
        $dropShipLocations = [];

        $freeShipAppliedOnAnyProd = false;
        $freeShippingRules = ShippingRule::getStoreFreeShippingRules($shopId);

        $errorManagementValue = self::$errorManagementSettings['quote_shipping_unknown'] ?? 1;

        $returnArray = ['groupedItems' => [],
            'freeShipAppliedOnAnyProd' => $freeShipAppliedOnAnyProd];

        foreach ($items as $item) {
            $productSettings = optional(collect(ProductSettings::getProductVariant($item['product_id'], $item['variant_id']))->except(['created_at',
                'updated_at', 'store_id', 'name']))->toArray() ?? [];


            //Error management value 2 means Don't quote shipping if one or more items are missing the required shipping parameters
            if ($errorManagementValue == 2) {
                if ($smallProviderExist && (empty($productSettings) || empty($productSettings['weight']))) {
                    return $returnArray;
                }
                if (!$smallProviderExist && !self::itemSatisfyLtlReqParam($productSettings)) {
                    return $returnArray;
                }
            }

            //Error management value 2 means Quote shipping using known shipping parameters, even if other items are missing shipping parameters
            if ($errorManagementValue == 1) {
                if ($smallProviderExist && (empty($productSettings) || empty($productSettings['weight']))) {
                    continue;
                }

                if (!$smallProviderExist && !self::itemSatisfyLtlReqParam($productSettings)) {
                    continue;
                }
            }


            $additionalSettings = jsonDecode($productSettings['settings'], true);
            unset($productSettings['settings']);
            $productSettings['offset_days'] = $additionalSettings['offset_days'] ?? 0;


            $productSettings['weight'] = removeThousandSeperator($productSettings['weight']);
            $productSettings['length'] = removeThousandSeperator($productSettings['length']);
            $productSettings['width'] = removeThousandSeperator($productSettings['width']);
            $productSettings['height'] = removeThousandSeperator($productSettings['height']);


            $item = array_merge($productSettings, $item);
            $item['price_dols'] = $item['price'];

            // if items weight greater than 150 will be treated as ltl
            if ($item['quote_as_parcel']) {
                $item['quote_as_ltl'] = ($item['weight']) > 150;
            }

            $item['total_weight'] = (float)self::calculateTotalWeight($item);

            if (!blank($freeShippingRules)) {
                $freeShipApplied = self::checkFreeShipApplied($freeShippingRules, $item);
                //It means product fall in free ship category
                if ($freeShipApplied) {
                    $freeShipAppliedOnAnyProd = true;
                    continue;
                }
            }


            /*
             * Ticket# https://app.hubspot.com/contacts/4155451/record/0-5/2702366058/
             * Date Jun 5,2024
             * Added this if block for shopify locations*/
            if ($getUseLocationType == 2) {
                //Means we don't need to set self::$shopifyLocationID with every item
                if (blank(self::$shopifyLocationID)) {
                    [self::$shopifyLocationID, $nickname] = self::getShopifyLocationIDAndName($shopifyOrigin, $shop);
                }

                //Formatting origin only one type in items loops
                $formattedOrigin = !empty($formattedOrigin) ? $formattedOrigin : self::getFormattedOriginForShopifyLoc($shopifyOrigin, $nickname ?? null);

                //Getting location miles detail for only once
                $shopifyLocationDetails = !empty($shopifyLocationDetails) ? $shopifyLocationDetails : (new self)->getLocationDistance($formattedOrigin, $destination, $shop);

                //Setting hazardous if any of the items hazardous is set
                if (!self::$warehouseHazardous) {
                    self::$warehouseHazardous = self::checkHazardous($item);
                }
                //Setting items in $groupedItems array
                //sl stands for shopify location
                $groupedItems['sl' . self::$shopifyLocationID]['items'][] = $item;
                $groupedItems['sl' . self::$shopifyLocationID]['location_info'] = $shopifyLocationDetails;
                //Setting hazardous flag
                $groupedItems['sl' . self::$shopifyLocationID]['location_info']['is_hazardous'] = self::$warehouseHazardous;


            } else {
                //Using default app's warehouses and dropship locations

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
                        $dropShip = (new self)->getLocationDistance($dropShipLocation, $destination, $shop);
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

                    $nearestAddr = (isset($nearestAddr) && !empty($nearestAddr)) ? $nearestAddr : (new self)->findNearest($destination, $shopId, $shop);
                    $groupedItems['w' . $nearestAddr['id']]['items'][] = $item;
                    $groupedItems['w' . $nearestAddr['id']]['location_info'] = $nearestAddr;
                    $groupedItems['w' . $nearestAddr['id']]['location_info']['is_hazardous'] = self::$warehouseHazardous;

                }
            }
        }

        //Setting shipment types e.g ltl or parcel according to the items
        $groupedItems = self::markShipmentTypeInGroupedItems($groupedItems);


        return [
            'groupedItems' => $groupedItems,
            'freeShipAppliedOnAnyProd' => $freeShipAppliedOnAnyProd
        ];

    }


    /**
     * @param $origin
     * @param $shop
     * @return array
     */
    public static function getShopifyLocationIDAndName($origin, $shop)
    {
        $shopifyLocations = (new LocationsController())->getShopifyLocations($shop);

        if (blank($shopifyLocations)) {
            return [$origin['postal_code'], ''];
        }

        //Getting location id by the filters from shopify locations
        $location = collect($shopifyLocations)
            ->where('zip', $origin['postal_code'])
            ->where('city', $origin['city'])
            ->where('province_code', $origin['province'])
            ->where('country_code', $origin['country'])
            ->first();

        return [$location['id'] ?? $origin['postal_code'], $location['name'] ?? ''];

    }


    /**
     * @param $origin
     * @param $nickname
     * @return array
     */
    public static function getFormattedOriginForShopifyLoc($origin, $nickname = ""): array
    {
        $formattedOrigin['city'] = $origin['city'];
        $formattedOrigin['state'] = $origin['province'] ?? "";
        $formattedOrigin['zip_code'] = $origin['postal_code'] ?? "";
        $formattedOrigin['country'] = $origin['country'] ?? "";
        $formattedOrigin['shopify_location'] = true;
        $formattedOrigin['nickname'] = $nickname;

        $formattedOrigin['additionals'] = null;
        //Appending instore and local delivery details
        if (!empty(self::$shopifyLocationID)) {
            $locationParamsDetail = ShopifyLocations::getLocationByShopifyID(self::$shopifyLocationID);
            $formattedOrigin['additionals'] = !empty($locationParamsDetail) ? $locationParamsDetail : null;
        }

        return $formattedOrigin;
    }

    public static function markShipmentTypeInGroupedItems($groupedItems): array
    {
        // Checking if Ltl Item Exists IN SHipment then treating whole shipment as ltl
        foreach ($groupedItems as $locID => $itemDetails) {

            $groupedItems[$locID]['is_ltl'] = 0;
            $groupedItems[$locID]['is_shipment_parcel'] = 0;

            if (self::checkLtlItemExists($itemDetails['items'])) {
                $groupedItems[$locID]['is_ltl'] = 1;
            } else if (self::weightThresholdSuppressParcel($itemDetails['items'])) {
                $groupedItems[$locID]['is_ltl'] = 1;
            } else {
                $groupedItems[$locID]['is_shipment_parcel'] = 1;
            }

            // Combining shipments product markups wo we can add later
            $groupedItems[$locID]['location_info']['product_markup'] = ProvidersHelperTrait::addProductLevelMarkup($itemDetails['items']);

        }

        return $groupedItems;
    }

    /**
     * @param $productSettings
     * @return bool
     */
    public static function itemSatisfyLtlReqParam($productSettings)
    {
        if (blank($productSettings)) {
            return false;
        }

        if (!empty($productSettings['weight']) && !empty($productSettings['freight_class'])) {
            return true;
        }

        if (!empty($productSettings['weight']) && !empty($productSettings['length']) && !empty($productSettings['width'])
            && !empty($productSettings['height'])) {
            return true;
        }

        return false;

    }


    /**
     * @param $items
     * @param $shop
     * @return mixed
     */
    public static function attachTagsWithItems($items, $shop)
    {
        try {
            $productIDs = Arr::pluck($items, 'product_id');
            $productIDs = implode(',', $productIDs);
            $queryString = 'limit=250&fields=id,title,tags&ids=' . $productIDs;
            $details = (new ShopifyFunctions())->getStoreProducts($shop, $queryString);
            $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
                $details['headers'], $details['method'], false);
            $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
            $shopifyProductsResponse = collect($shopifyResponse['products'] ?? []);


            foreach ($items as $index => $item) {
                $sourceProductId = $item['product_id'];
                $product = $shopifyProductsResponse->where('id', $sourceProductId)->first();
                $items[$index]['tags'] = $product['tags'] ?? null;
            }
        } catch (\Exception $exception) {
            Log::info('Exception on getting tags ' . jsonEncode([$exception->getMessage(), $exception->getLine()]));
        }
        return $items;
    }


    /**
     * @param $productSettings
     * @return false|mixed
     */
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
        try {
            return numberFormat((float)$item['quantity'] * (float)$item['weight']);
        } catch (\Exception $exception) {
            Log::info('Exception on calculating weight ' . jsonEncode(getExceptionLogArr($exception)));
            return 0;
        }
    }


    /**
     * @param $rules
     * @param $item
     * @return bool
     */
    public static function checkFreeShipApplied($rules, $item): bool
    {
        try {
            foreach ($rules as $rule) {

                $formattedItemDetail = self::formatItemDetail($item);
                $formattedRuleDetail = self::formatRuleDetail($rule);
                if (ShippingRule::fallInFilters($formattedItemDetail, $formattedRuleDetail)) {
                    //Returning true if any of the shipping rule fall in the mentioned filters
                    //So no need to loop next
                    return true;
                }
            }

            //No rule applied on item
            return false;

        } catch (\Exception|\Throwable $exception) {
            return false;
        }
    }

    /**
     * @param $item
     * @return array
     */
    public static function formatItemDetail($item)
    {
        $itemQuantity = $item['quantity'];
        $itemPrice = $item['price_dols'] ?? 0;
        $totalPrice = $itemPrice > 0 ? $itemQuantity * $itemPrice : 0;
        $itemTotalWeight = $item['total_weight'] ?? 0;
        $tags = !empty($item['tags']) ? explode(",", $item['tags']) : [];
        //Vendor is actually one but to campare in fallFilters function we are converting it to array
        $vendor = !empty($item['vendor']) ? explode(",", $item['vendor']) : [];

        return [
            "price" => $totalPrice,
            "quantity" => $itemQuantity,
            "weight" => $itemTotalWeight,
            "tags" => $tags,
            "vendor" => $vendor,
        ];
    }

    /**
     * @param $item
     * @return array
     */
    public static function formatRuleDetail($rule): array
    {
        $rule['filters'] = ShippingRule::getFilterSettings($rule['filter_settings']);
        unset($rule['filter_settings']);
        return $rule;
    }

    /**
     * @param $location
     * @param $destination
     * @return mixed
     */
    public function getLocationDistance($location, $destination, $shop = null)
    {
        $distance = GetDistance::findDistance([[
            'city' => $location['city'] ?? '',
            'state' => $location['state'] ?? '',
            'zip' => $location['zip_code'] ?? '',
            'country' => $location['country'] ?? ''
        ]], $destination, $shop);

        $location['miles'] = !empty($distance[0]['distance_mi']) ? removeString($distance[0]['distance_mi']) : '';
        $location['metres'] = !empty($distance[0]['distance_m']) ? removeString($distance[0]['distance_m']) : '';


        return $location;
    }

    /**
     * @param $destination
     * @param $shopId
     * @return array
     */
    public function findNearest($destination, $shopId, $shopURL)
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
                $distances = GetDistance::findDistance($origins, $destination, $shopURL);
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

    /**
     * @param $itemDetails
     * @return bool
     */
    public static function checkLtlItemExists($itemDetails)
    {

        return collect($itemDetails)->contains('quote_as_ltl', 1);
    }

    /**
     * @param $items
     * @return bool
     */
    public static function weightThresholdSuppressParcel($items): bool
    {
        try {
            if (empty(self::$weightThresholdSettings)) {
                return false;
            }

            $shipmentWeight = self::getItemsCombinedWeight($items);
            $weightThreshold = self::$weightThresholdSettings['weight_threshold_limit'] ?? null;
            if (empty($shipmentWeight) || empty($weightThreshold)) {
                return false;
            }

            //Suppress parcel 2 means, we need to suppress parcel rates as the customer selected it on quote settings
            if ((isset(self::$weightThresholdSettings['suppress_parcel']) && self::$weightThresholdSettings['suppress_parcel'] == 2) &&
                $shipmentWeight >= $weightThreshold
            ) {
                return true;
            }

            return false;
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on calculating weight threshold ' . jsonEncode(getExceptionLogArr($exception)));
            return false;
        }

    }

    /**
     * @param $items
     * @return float
     */
    public static function getItemsCombinedWeight($items)
    {
        $shipmentWeight = 0;
        foreach ($items as $item) {
            $shipmentWeight += $item['weight'] * $item['quantity'];
        }
        return (float)$shipmentWeight;
    }


}
