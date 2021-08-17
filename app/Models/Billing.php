<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Billing extends Model
{
    use HasFactory;

    protected $fillable = ['store_id', 'plan_id', 'status', 'capped_amount_balance_used', 'capped_amount_balance_remaining'];

    public static function addorUpdateBilling($details, $storeId, $planId)
    {
        try {
            $billingWhere = ["store_id" => $storeId];
            $billing = self::firstOrNew($billingWhere);
            $billing->plan_id = $planId;
            $billing->store_id = $storeId;
            $billing->shopify_charge_id = $details['id'];
            $billing->capped_amount = $details['capped_amount'] ?? 0;
            $billing->capped_amount_balance_used = $details['balance_used'] ?? 0;
            $billing->capped_amount_balance_remaining = $details['balance_remaining'] ?? 0;
            $billing->status = $details['status'] ?? '';
            $billing->return_url = $details['return_url'] ?? '';
            $billing->decorated_return_url = $details['decorated_return_url'] ?? '';
            $billing->confirmation_url = $details['confirmation_url'] ?? '';
            $billing->trial_ends_on = $details['trial_ends_on'] ?? '';
            $billing->activated_on = $details['activated_on'] ?? '';
            $billing->billing_on = $details['billing_on'] ?? '';
            $billing->cancelled_on = $details['cancelled_on'] ?? '';
            $billing->charge_created_at = $details['created_at'] ?? now();
            $billing->charge_updated_at = $details['updated_at'] ?? now();
            $billing->test = $details['test'] ?? '';
            $billing->updated_at = now();
            $billing->save();
            return $billing->id;
        } catch (\Exception $e) {

            //
        }
    }

    public static function checkIfActivePlanExist($storeId)
    {
        return self::where(['store_id' => $storeId, 'status' => 'active'])->exists();
    }

    public static function getActivePlanIdFromStoreId($storeId)
    {

        return optional(Billing::where('store_id', $storeId)->select('plan_id')
            ->where('status', 'active')->first())->plan_id;
    }

    public static function deleteBillingFromStoreId($storeId)
    {
        return self::where('store_id', $storeId)->delete();
    }

    public static function getStoreCappedAmount($storeId)
    {
        return optional(self::where('store_id', $storeId))->capped_amount ?? 0;
    }

    public static function getStoreBillingDetails($storeId)
    {
        return self::where(['store_id' => $storeId, 'status' => 'active'])->first();
    }

    public static function syncCappedAmount($balanceUsed, $balanceRemaining, $storeId)
    {
        self::where('store_id', $storeId)->update(['capped_amount_balance_used' => $balanceUsed,
            'capped_amount_balance_remaining' => $balanceRemaining]);
    }
}
