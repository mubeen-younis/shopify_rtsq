<?php

namespace App\Models;

use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ShippingRule extends Model
{
    use HasFactory;

    /**
     * @var array|mixed
     */
    protected $table = 'shipping_rules';

    protected $fillable = ['available'];

    protected static $shippingRulesByType;
    protected static $shippingRulesFilterDetail;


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
     * @param $shippingRuleUuid
     * @return array
     */
    public static function getShipRuleDetailByUuid($shippingRuleUuid)
    {
        return optional(self::where(['uuid' => $shippingRuleUuid])->first()->makeHidden(['id']))->toArray() ?? [];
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
            $shippingRule->filter_settings = jsonEncode(removeKeyValues(['rule_name', 'rule_type', 'apply_to', 'filter_name', 'available'], $params));

            $shippingRule->store_id = $params['store_id'] ?? null;
            $shippingRule->save();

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
            $quantityPrice = $item1['quantity'] * $item1['price_dols'];
            $quantityWeight = $item1['weight'] * $item1['quantity'];

            $quantity += $item1['quantity'];
            $price += $quantityPrice;
            $weight += $quantityWeight;
            $tags .= $key != 0 ? ',' . $item1['tags'] : $item1['tags'];
            $vendor .= $key != 0 ? ',' . $item1['vendor'] : $item1['vendor'];
        }


        $shipmentLevelDetail['quantity'] = $quantity;
        $shipmentLevelDetail['price'] = $price;
        $shipmentLevelDetail['weight'] = $weight;
        $shipmentLevelDetail['tags'] = explode(',', $tags);
        $shipmentLevelDetail['vendor'] = explode(',', $vendor);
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


    public static function groupShippingRulesByType($shippingRulesFiltersDetail, $shopID)
    {
        $groupedRules = [];
        self::$shippingRulesByType = [];
        self::$shippingRulesFilterDetail = $shippingRulesFiltersDetail;
        $shippingRules = optional(self::where('store_id', $shopID)->get())->toArray() ?? [];
        if (blank($shippingRules)) {
            return [];
        }

        foreach ($shippingRules as $key => $shippingRule) {
            $ruleType = $shippingRule['rule_type'];
            $groupedRules[$ruleType][$key] = $shippingRule;
            $groupedRules[$ruleType][$key]['filters'] = jsonDecode($shippingRule['filter_settings'], true);
            unset($groupedRules[$ruleType][$key]['filter_settings']);
        }

        $filters = self::manageFiltersByType($groupedRules);


        dd(44, $groupedRules);


    }


    public static function manageFiltersByType($groupedRules)
    {

        foreach ($groupedRules as $type => $rules) {
            switch ($type) {
                case "hidemethods":
                    self::hideMethods($rules);
                    break;
                case "surcharge":
                    self::surcharge($rules);
                    break;
                case "discount":
                    self::discount($rules);
                    break;
                case "overriderates":
                    self::overrideRates($rules);
                    break;
            }
        }
    }


    public static function hidemethods($rules)
    {
        foreach ($rules as $rule) {


        }

    }

    public static function surcharge($rules)
    {
        foreach ($rules as $rule) {
            if (empty($rule['filters']['discount_or_surcharge_amount'])) {
                continue;
            }

            if ($rule['apply_to'] == "cart") {

                if (self::fallInFilters(self::$shippingRulesFilterDetail['cart'])) {
                    $surchargeCart = self::$shippingRulesByType['surcharge']['cart'] ?? 0;
                    $surchargeAmount = $surchargeCart + $rule['filters']['discount_or_surcharge_amount'];
                    self::$shippingRulesByType['surcharge']['cart'] = $surchargeAmount;
                }

            } else {

                foreach (self::$shippingRulesFilterDetail['shipment'] as $shipmentDetail) {
                    if (self::fallInFilters($shipmentDetail)) {
                        $surchargeCart = self::$shippingRulesByType['surcharge']['cart'] ?? 0;
                        $surchargeAmount = $surchargeCart + $rule['filters']['discount_or_surcharge_amount'];
                        self::$shippingRulesByType['surcharge']['cart'] = $surchargeAmount;
                    }
                }

            }
            dd(11, $rule);
            dd(333, self::$shippingRulesFilterDetail);
            if (self::fallInFilters())
                dd(331, $rule);
        }
    }

    public static function discount($rules)
    {
        foreach ($rules as $rule) {

        }
    }

    public static function overrideRates($rules)
    {
        foreach ($rules as $rule) {

        }
    }


    public static function fallInFilters($detail)
    {

        dd(4444, $detail);
    }


}

