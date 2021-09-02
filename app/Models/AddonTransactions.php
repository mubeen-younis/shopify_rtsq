<?php

namespace App\Models;

use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class AddonTransactions extends Model
{
    use HasFactory;

    protected $table = 'addon_transactions';

    protected $fillable = ['status'];

    public static function saveTransaction($storeAddonId, $transactionCharge)
    {
        $transaction = new self();
        $transaction->uuid = getUuid();
        $transaction->store_addon_id = $storeAddonId;
        $transaction->transaction_amount = $transactionCharge;
        $transaction->status = 0;
        $transaction->save();
    }

    public static function processPendingTransactions($storeId, $storeUrl)
    {

        $addOnTrans = AddonTransactions::join('store_addons', 'store_addons.id', 'addon_transactions.store_addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addon_transactions.status' => 0])
            ->whereDate('addon_transactions.created_at', '<', Carbon::today()->toDateTimeString())
            ->select('addon_transactions.id', 'addon_transactions.transaction_amount', 'addon_transactions.created_at')
            ->get();
        if (!blank($addOnTrans)) {
            $addOnTransIds = $addOnTrans->pluck('id')->toArray();
            $addOnTransSum = $addOnTrans->sum('transaction_amount');
            $description = Constant::USAGE_BASE_CHARGE_DESC;
            $billingDetails = Billing::getStoreBillingDetails($storeId);
            if (!blank($billingDetails)) {
                $shopifyChargeId = $billingDetails['shopify_charge_id'];
                $details = (new ShopifyFunctions())->getUsageBaseChargeDetails($shopifyChargeId, $storeUrl, $addOnTransSum, $description);
                $response = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
                    $details['headers'], 'POST', false);
                Log::info('Usage Base Transaction Shopify ' . $response['response']);
                $response = jsonDecode($response['response'], true);
                if (isset($response['usage_charge']['id'])) {
                    self::updatePendingTransactions($addOnTransIds);
                    $usageCharge = $response['usage_charge'];
                    Billing::syncCappedAmount($usageCharge['balance_used'], $usageCharge['balance_remaining'], $storeId);
                }
            }
        }

    }

    public static function updatePendingTransactions($transactionIds = [])
    {
        self::whereIn('id', $transactionIds)->update(['status' => 1]);
    }
}
