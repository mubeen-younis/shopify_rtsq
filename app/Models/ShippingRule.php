<?php

namespace App\Models;

use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ShippingRule extends Model
{
    use HasFactory;

    protected static $shippingRulesByType;
    protected static $originsWithItems;
    protected static $shippingRulesFilterDetail;
    protected static $currency;
    /**
     * @var array|mixed
     */
    protected $table = 'shipping_rules';
    protected $fillable = ['available'];

    /**
     * @param $storeId
     * @return array
     */
    public static function getStoreFreeShippingRules($storeId)
    {
        return optional(self::where('store_id', $storeId)
            ->where('rule_type', "freeshipping")
            ->where('apply_to', "product")
            ->where('available', 1)
            ->get()->makeHidden(['id']))->toArray() ?? [];

    }

    /**
     * @param $shippingRuleUuid
     * @return array
     */


    public static function getShipRuleDetailByUuid($shippingRuleUuid)
    {
        return optional(
            self::where('uuid', $shippingRuleUuid)
                ->with('installedProviders')
                ->first()
                ->makeHidden(['id'])
        )->toArray() ?? [];
    }


    /**
     * @param $shippingRuleUuid
     * @return array
     */
    public static function deleteShippingRuleByUuid($shippingRuleUuid)
    {
        $detail = self::where(['uuid' => $shippingRuleUuid])->first();
        if (!blank($detail)) {
            self::where(['uuid' => $shippingRuleUuid])->delete();
            return arrayOfResponse(false, 'Shipping rule deleted successfully');
        }
        return arrayOfResponse(true, 'Shipping rule not found');

    }

    /**
     * @param $shippingRuleUuid
     * @param $status
     * @return array
     */
    public static function updateShippingRuleStatus($shippingRuleUuid, $status)
    {
        try {
            self::where(['uuid' => $shippingRuleUuid])->update(['available' => $status]);
            return arrayOfResponse(false, 'Shipping rule updated successfully');
        } catch (\Exception $exception) {
            return arrayOfResponse(true, $exception->getMessage());
        }
    }

    /**
     * @param $params
     * @return array|ResponseFactory|Response
     */
    public static function addOrUpdateShippingRule($params)
    {
        try {
            $messageType = "Shipping rule";
            if (isset($params['shipping_rule_uuid']) && !blank($params['shipping_rule_uuid'])) {
                $shippingRule = self::where('uuid', $params['shipping_rule_uuid'])->first();
                if (blank($shippingRule)) {
                    return responseContent(['error' => true, 'message' => $messageType . ' not found']);
                }
                $message = $messageType . ' updated successfully';
                $save = 0;
            } else {
                $shippingRule = new self();
                $shippingRule->uuid = Str::orderedUuid()->toString();
                $message = $messageType . ' added successfully';
                $save = 1;
            }
            $shippingRule->rule_name = $params['rule_name'];
            $shippingRule->rule_type = $params['rule_type'];
            $shippingRule->filter_name = $params['filter_name'] ?? null;
            $shippingRule->apply_to = $params['apply_to'] ?? null;
            $shippingRule->available = $params['available'] ?? 1;
            $shippingRule->filter_settings = jsonEncode(removeKeyValues([
                'rule_name', 'rule_type', 'apply_to', 'filter_name', 'available'
            ], $params));

            $shippingRule->store_id = $params['store_id'] ?? null;
            $shippingRule->save();


            // ----------------------------------------------------------------

            if ($params['rule_type'] === 'hidemethods') {

                $shippingRuleProviders = !empty($params['selectedProviders']) && is_array($params['selectedProviders']);


                ShippingRuleByInstalledProvider::deleteByShippingRule($shippingRule->id);
                if ($shippingRuleProviders) {
                    ShippingRuleByInstalledProvider::insertRulesByInstProvData($shippingRule->id, $params['selectedProviders']);
                }

            } else {
                ShippingRuleByInstalledProvider::deleteByShippingRule($shippingRule->id);
            }

            // ------------------------------------------------------------------------------------------


            //Removing all cached response of store from DB
            PackagingCache::deleteAllPackingCacheOfStore($params['store_id'] ?? "");

            return arrayOfResponse(false, $message, ['save' => $save, 'shipping_rule_uuid' => $shippingRule->uuid]);
        } catch (\Exception $exception) {
            Log::info('Exception on saving  ' . $messageType . jsonEncode($exception));
            return arrayOfResponse(true, 'Something went wrong');
        }

    }


    /**
     * @param $itemDetails
     * @return array
     */
    public static function shippingRulesShipmentDetail($itemDetails)
    {
        $quantity = 0;
        $price = 0;
        $weight = 0;
        $tags = "";
        $vendor = "";

        foreach ($itemDetails as $key => $item1) {
            $itemQuantity = $item1['quantity'];
            try {
                $quantityPrice = $itemQuantity * $item1['price_dols'];
                $quantityWeight = $itemQuantity * $item1['weight'];
            } catch (\Exception|\Throwable $exception) {
                Log::info('Exception on calculating price or quantity in Shipping rule ' . jsonEncode(getExceptionLogArr($exception)));
                $quantityPrice = 0;
                $quantityWeight = 0;
            }


            $quantity += $itemQuantity;
            $price += $quantityPrice;
            $weight += $quantityWeight;
            $tags .= $key != 0 ? ',' . $item1['tags'] : $item1['tags'];
            $vendor .= $key != 0 ? ',' . $item1['vendor'] : $item1['vendor'];
        }


        $shipmentLevelDetail['quantity'] = $quantity;
        $shipmentLevelDetail['price'] = $price;
        $shipmentLevelDetail['weight'] = $weight;

        $shipmentLevelDetail['tags'] = array_map('trim', explode(',', $tags));
        $shipmentLevelDetail['vendor'] = array_map('trim', explode(',', $vendor));
        return $shipmentLevelDetail;
    }

    /**
     * @param $shipmentFilters
     * @return array
     */
    public static function shippingRulesCartDetail($shipmentFilters)
    {
        $quantity = 0;
        $price = 0;
        $weight = 0;
        $tags = [];
        $vendor = [];

        foreach ($shipmentFilters as $shipmentFilter) {
            $quantity += $shipmentFilter['quantity'];
            $price += $shipmentFilter['price'];
            $weight += $shipmentFilter['weight'];
            $tags = array_merge($tags, $shipmentFilter['tags']);
            $vendor = array_merge($vendor, $shipmentFilter['vendor']);
        }


        $cartLevelDetail['quantity'] = $quantity;
        $cartLevelDetail['price'] = $price;
        $cartLevelDetail['weight'] = $weight;
        $cartLevelDetail['tags'] = $tags;
        $cartLevelDetail['vendor'] = $vendor;
        return $cartLevelDetail;
    }

    /**
     * @param $shippingRulesFiltersDetail
     * @param $originsWithItems
     * @param $shopID
     * @param string $currency
     * @return array
     */
    public static function groupShippingRulesByType(
        $shippingRulesFiltersDetail,
        $originsWithItems,
        $shopID,
        string $currency = "USD"
    )
    {
        $groupedRules = [];
        self::$shippingRulesByType = [];
        self::$shippingRulesFilterDetail = $shippingRulesFiltersDetail;
        self::$currency = $currency;
        self::$originsWithItems = $originsWithItems;

        //Getting all filters except free shipping product which we applied before that
        $shippingRules = optional(self::where('store_id', $shopID)
            ->leftjoin('shipping_rule_by_installed_provider', 'shipping_rules.id', '=', 'shipping_rule_by_installed_provider.shipping_rule_id')
            ->where('rule_type', '!=', 'freeshipping')
            ->where('available', 1)
            ->whereNull('shipping_rule_by_installed_provider.shipping_rule_id') // Exclude shipping rules that exist in the shipping_rule_by_installed_provider table
            ->select('shipping_rules.*')
            ->get())->toArray() ?? [];


        if (blank($shippingRules)) {
            return [];
        }

        $groupedRules = self::getGroupedRulesByType($shippingRules, $groupedRules);

        //Passing filters through switch statement according to there type
        self::manageFiltersByType($groupedRules);

        return self::$shippingRulesByType;


    }

    /**
     * @param $filterSettings
     * @return array|mixed
     */
    public static function getFilterSettings($filterSettings)
    {
        return jsonDecode($filterSettings, true);
    }

    /**
     * @param $groupedRules
     * @return void
     */
    public static function manageFiltersByType($groupedRules)
    {
        foreach ($groupedRules as $type => $rules) {
            switch ($type) {
                case "hidemethods":
                    self::hideMethods($rules);
                    break;
                case "surcharge":
                    if (empty(self::$shippingRulesByType['hidemethods'])) {
                        self::surcharge($rules);
                    }
                    break;
                case "discount":
                    if (empty(self::$shippingRulesByType['hidemethods'])) {
                        self::discount($rules);
                    }
                    break;
                case "overriderates":
                    if (empty(self::$shippingRulesByType['hidemethods'])) {
                        self::overrideRates($rules);
                    }
                    break;
            }
        }

    }

    /**
     * @param $rules
     * @return false|void
     */
    public static function hidemethods($rules)
    {
        foreach ($rules as $rule) {
            if ($rule['apply_to'] == "cart") {
                if (self::fallInFilters(self::$shippingRulesFilterDetail['cart'], $rule)) {
                    self::$shippingRulesByType['hidemethods'] = true;
                    return false;
                }
            } else {
                /*     foreach (self::$shippingRulesFilterDetail['shipment'] as $locID => $shipmentDetail) {
                         if (self::fallInFilters($shipmentDetail, $rule)) {
                             self::$shippingRulesByType['hidemethods'] = true;
                             return false;
                         }
                     }*/

                foreach (self::$shippingRulesFilterDetail['shipment'] as $locID => $shipmentDetail) {
                    if (self::fallInFilters($shipmentDetail, $rule)) {
                        self::$shippingRulesByType['hide_method_by_shipment'][$locID] = true;
                    }
                }
            }


        }

    }

    /**
     * @param $detail
     * @param $rule
     * @return bool
     */
    public static function fallInFilters($detail, $rule)
    {

        try {

            $anyFilterApplied = false;
            $passingEverySpecifiedFilter = true;
            // Remove empty values and trim spaces for 'tags' and 'vendor'
            $detail['tags'] = array_filter(array_map('trim', $detail['tags']));
            $detail['vendor'] = array_filter(array_map('trim', $detail['vendor']));


            $filters = $rule['filters'];

            //Flag to check if we need to check all the specified filter using "AND" Operator
            $checkAllSpecifiedFilters = isset($filters['match_with_logical_operator']) && $filters['match_with_logical_operator'] == 2;


            $betweenFilters = [
                'filter_by_price_check' => [
                    'from' => 'filter_by_price_from', 'to' => 'filter_by_price_to', 'match' => 'price'
                ],
                'filter_by_quantity_check' => [
                    'from' => 'filter_by_quantity_from', 'to' => 'filter_by_quantity_to', 'match' => 'quantity'
                ],
                'filter_by_weight_check' => [
                    'from' => 'filter_by_weight_from', 'to' => 'filter_by_weight_to', 'match' => 'weight'
                ],
            ];

            $stringMatchFilters = [
                'filter_by_product_tag_check' => ['index' => 'filter_by_product_tag_value', 'match' => 'tags'],
                'filter_by_vendor_check' => ['index' => 'filter_by_vendor_value', 'match' => 'vendor']
            ];

            //Checks if any filter customer selected for this rule
            $enabledAnyFilter = false;

            foreach ($betweenFilters as $filterKey => $filter) {
                if (!empty($filters[$filterKey])) {
                    $enabledAnyFilter = true;

                    $from = $filters[$filter['from']] ?? null;
                    $to = $filters[$filter['to']] ?? null;
                    $match = $detail[$filter['match']] ?? null;

                    if (blank($from) || blank($match)) {
                        continue;
                    }

                    if ($match >= $from && (empty($to) || ($match < $to))) {
                        $anyFilterApplied = true;
                        // break;
                    } else {
                        $passingEverySpecifiedFilter = false;
                    }

                }
            }

            //Checking if customer selected the option not check by "All filters" , we're returning true if any filter applied and don't need to check further
            if (!$checkAllSpecifiedFilters && $anyFilterApplied) {
                return true;
            }

            /*
             * Matching string comparison filters*/
            foreach ($stringMatchFilters as $filterKey => $filter) {

                if (!empty($filters[$filterKey])) {
                    $enabledAnyFilter = true;
                    $index = $filters[$filter['index']] ?? null;
                    $match = $detail[$filter['match']] ?? null;

                    if (blank($index) || blank($match) || !is_array($match)) {
                        continue;
                    }

                    $indexedArray = explode(",", $index);
                    if (!empty($indexedArray)) {
                        $indexedArray = array_filter(array_map('trim', $indexedArray));
                    }

                    $arrIntersect = array_intersect($match, $indexedArray);

                    if (!empty($arrIntersect)) {
                        $anyFilterApplied = true;
                        // break;
                        //Added this else block to cater the rule by "AND" logical operator
                    } else {
                        $passingEverySpecifiedFilter = false;
                    }

                }

            }

            //If $checkAllSpecifiedFilters is true , then we need to verify that it validates every condition the rule applied on
            // $passingEverySpecifiedFilter will also be true if customer has none of the filters added
            if ($checkAllSpecifiedFilters) {
                return $passingEverySpecifiedFilter;
            }

            return $enabledAnyFilter ? $anyFilterApplied : true;

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on fall in filter ' . jsonEncode(getExceptionLogArr($exception)));
            return false;
        }

    }


    /**
     * @param $rules
     * @return void
     */
    public static function surcharge($rules)
    {
        foreach ($rules as $rule) {
            if (empty($rule['filters']['discount_or_surcharge_amount'])) {
                continue;
            }
            self::setSurchargeOrDiscount($rule, 'surcharge');

        }


    }

    /**
     * @param $rule
     * @param $type
     * @return void
     */
    public static function setSurchargeOrDiscount($rule, $type)
    {
        if ($rule['apply_to'] == "cart") {

            if (self::fallInFilters(self::$shippingRulesFilterDetail['cart'], $rule)) {

                self::$shippingRulesByType[$type]['cart'][] = $rule['filters']['discount_or_surcharge_amount'];
            }

        } else {

            foreach (self::$shippingRulesFilterDetail['shipment'] as $locID => $shipmentDetail) {
                if (self::fallInFilters($shipmentDetail, $rule)) {
                    self::$shippingRulesByType[$type]['shipment'][$locID][] = $rule['filters']['discount_or_surcharge_amount'];
                }
            }

        }
    }

    /**
     * @param $rules
     * @return void
     */
    public static function discount($rules)
    {
        foreach ($rules as $rule) {
            if (empty($rule['filters']['discount_or_surcharge_amount'])) {
                continue;
            }
            self::setSurchargeOrDiscount($rule, 'discount');

        }
    }

    /**
     * @param $rules
     * @return void
     */
    public static function overrideRates($rules)
    {
        foreach ($rules as $rule) {
            $label = $rule['filters']['display_as'] ?? "Flat Rate";
            $rate = $rule['filters']['flat_rate'] ?? 0;
            $description = $rule['filters']['description'] ?? "";
            $suppressRates = $rule['filters']['suppress_rate'] ?? false;

            if ($rule['apply_to'] == "cart") {

                if (self::fallInFilters(self::$shippingRulesFilterDetail['cart'], $rule)) {
                    self::$shippingRulesByType['overriderates']['cart'][] = shopifyServicesArray($label, $rate,
                        self::$currency, $description, false);

                    if (empty(self::$shippingRulesByType['suppressRates']['cart'])) {
                        self::$shippingRulesByType['suppressRates']['cart'] = $suppressRates;
                    }
                }

            } else {
                foreach (self::$shippingRulesFilterDetail['shipment'] as $locID => $shipmentDetail) {
                    if (self::fallInFilters($shipmentDetail, $rule)) {
                        self::$shippingRulesByType['overriderates']['shipment'][$locID][] = shopifyServicesArray($label,
                            $rate, self::$currency, $description, false);

                        if (empty(self::$shippingRulesByType['suppressRates']['shipment'][$locID])) {
                            self::$shippingRulesByType['suppressRates']['shipment'][$locID] = $suppressRates;
                        }
                    }
                }

            }
        }

    }

    /**
     * @param $price
     * @param $priceArr
     * @return float|int
     */
    public static function getSurchargeOrDiscPriceFromArr($price, $priceArr)
    {
        $totalPrice = 0;

        foreach ($priceArr as $value) {
            if (strrchr($value, "%")) {

                $percentageAmount = (float)str_replace("-", "", $value);
                $amount = (float)$price / 100 * $percentageAmount;

            } else {
                $amount = (float)$value;
            }


            $totalPrice = $totalPrice + $amount;
        }

        return $totalPrice;

    }

    /**
     * @param $overrideRates
     * @return array
     */
    public static function convertCartOverideRatesToCents($overrideRates)
    {

        foreach ($overrideRates as $key => $overrideRate) {
            $overrideRates[$key]['total_price'] = numberFormat(convertDolsToCents($overrideRate['total_price']));
        }
        return $overrideRates;

    }

    /**
     * Checks for large cart setting rule applied and returns true if the cart falls else false
     * @param $originWithItems
     * @param $storeID
     * @return array
     */
    public static function doNotUseSbsForLargeCart($originWithItems, $storeID, $cartItems): array
    {

        try {
            $largeCartRule = self::getLargeCartRule($cartItems, $storeID) ?? [];

            if (empty($largeCartRule) || empty($originWithItems)) {
                return [false, $originWithItems];
            }

            $maxWeightPerPackage = $largeCartRule['max_weight_per_package'] ?? null;
            if (blank($maxWeightPerPackage)) {
                return [false, $originWithItems];
            }


            $originWithItems = self::getOriginWithLCSItems($originWithItems, $maxWeightPerPackage);


            return [true, $originWithItems];
        } catch (\Exception|\Throwable $exception) {

            Log::info('Exception on getting large cart items ' . jsonEncode(getExceptionLogArr($exception)));
            return [false, $originWithItems];
        }


    }

    public static function getLargeCartRule($cartItems, $storeId)
    {
        // Get Large Cart Settings Shipping Rule
        $lcsShippingRules = self::getStoreLargeCartSettingRules($storeId);
        if (blank($lcsShippingRules)) {
            return [];
        }

        //Total number of items in cart
        $shipmentQuantity = collect($cartItems)->sum('quantity') ?? 0;

        //Total of shipment quantity greater than the rule quantity
        //We will get that rule
        foreach ($lcsShippingRules as $rule) {

            $decodedRule = jsonDecode($rule['filter_settings'], true);
            $maxItems = (int)$decodedRule['max_items'] ?? null;

            if (blank($maxItems)) {
                continue;
            }

            // Check: rule is available and meet the condition
            if ($shipmentQuantity > $maxItems) {
                return Arr::only($decodedRule, ['max_weight_per_package', 'max_items']);
            }
        }

        return [];
    }

    public static function getStoreLargeCartSettingRules($storeId)
    {
        return optional(self::where('store_id', $storeId)
            ->where('rule_type', "largecartsettings")
            ->where('available', 1)
            ->get()->makeHidden(['id']))->toArray() ?? [];

    }

    /**
     * @param $originWithItems
     * @param $maxWeightPerPackage
     * @return mixed
     */
    public static function getOriginWithLCSItems($originWithItems, $maxWeightPerPackage)
    {
        foreach ($originWithItems as $originID => $originWithItem) {

            $items = collect($originWithItem['items']);

            $shipmentWeight = $items->sum(function ($item) {
                return (int)$item['quantity'] * (float)$item['weight'];
            });

            $shipmentPrice = $items->sum(function ($item) {
                return (int)$item['quantity'] * (float)$item['price'];
            });


            // calculate total no of packages of the shipment weight
            $totalNoOfPackages = ceil($shipmentWeight / $maxWeightPerPackage);
            Log::info('$totalNoOfPackages ' . $totalNoOfPackages);
            $pricePerPackage = round($shipmentPrice / $totalNoOfPackages, 2);

            // creating custom packages
            for ($i = 0; $i < $totalNoOfPackages; $i++) {
                $shipmentWeight = $shipmentWeight - $maxWeightPerPackage ?? 0;
                $item = self::getLCSOriginItem($shipmentWeight, $maxWeightPerPackage,
                    $pricePerPackage);

                $originWithItems[$originID]['large_cart_items'][] = $item;
            }
        }

        return $originWithItems;
    }

    /**
     * @param $shipmentWeight
     * @param $maxWeightPerPackage
     * @param float $pricePerPackage
     * @return array
     */
    public static function getLCSOriginItem($shipmentWeight, $maxWeightPerPackage, float $pricePerPackage): array
    {
        /**
         * Check: if last package weight is less than the max per package weight
         * then assign only minimum weight not max per package weight
         **/
        if ($shipmentWeight < 0) {
            $lineItemWeight = $shipmentWeight + $maxWeightPerPackage;
        } else {
            $lineItemWeight = $maxWeightPerPackage;
        }

        return self::getLCSAppliedItemArr($lineItemWeight, $pricePerPackage);
    }

    /**
     * @param int $lineItemWeight
     * @param float $pricePerPackage
     * @return array
     */
    public static function getLCSAppliedItemArr(int $lineItemWeight, float $pricePerPackage): array
    {
        $item['quantity'] = 1;
        $item['weight'] = $lineItemWeight ?? 0;
        $item['length'] = '';
        $item['width'] = '';
        $item['height'] = '';
        $item['name'] = '';
        $item['ship_item_alone'] = 1;
        $item['insurance'] = false;
        $item['price'] = $pricePerPackage;
        return $item;
    }

    /**
     * Returns Sbs Boxes
     * @param $storeId
     * @return array
     */
    public static function getStoreShippingRules($storeId)
    {
        return optional(self::where('store_id', $storeId)->get()->makeHidden(['id']))->toArray() ?? [];
    }

    /**
     * @param array $shippingRules
     * @param array $groupedRules
     * @return array
     */
    public static function getGroupedRulesByType($shippingRules, $groupedRules): array
    {
        //Here we are grouping rules according to the rule type, e.g. hide methods,surcharge
        foreach ($shippingRules as $key => $shippingRule) {
            $ruleType = $shippingRule['rule_type'];
            $groupedRules[$ruleType][$key] = $shippingRule;
            $groupedRules[$ruleType][$key]['filters'] = self::getFilterSettings($shippingRule['filter_settings']);
            unset($groupedRules[$ruleType][$key]['filter_settings']);
        }
        return $groupedRules;
    }


    /**
     * Get all hide method rules of an installed provider
     * @param $installedProviderID
     * @return array
     */
    public static function getInstalledProvHideMethodRules($installedProviderID)
    {
        return optional(self::join('shipping_rule_by_installed_provider', 'shipping_rules.id', 'shipping_rule_by_installed_provider.shipping_rule_id')
            ->where('shipping_rule_by_installed_provider.installed_provider_id', $installedProviderID)
            ->where('shipping_rules.available', 1)
            ->select('shipping_rules.*')
            ->get())->toArray() ?? [];
    }


    public function installedProviders()
    {
        return $this->hasMany(ShippingRuleByInstalledProvider::class, 'shipping_rule_id');
    }


}
