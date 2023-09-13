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

    protected $table = 'shipping_rules';

    protected $fillable = ['available'];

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






}
