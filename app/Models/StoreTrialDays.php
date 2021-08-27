<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreTrialDays extends Model
{
    use HasFactory;

    protected $table = 'store_trial_days';


    public static function addStoreToTrialDays($storeId)
    {
        if (!self::where('store_id', $storeId)->exists()) {
            $trial = new self();
            $trial->store_id = $storeId;
            $trial->save();
        }

    }

    public static function getTrialDaysLeft($planTrialDays, $storeId)
    {
        $trialDetail = self::where('store_id', $storeId)->first();
        if (blank($trialDetail)) {
            return $planTrialDays;
        }
        $trialCreatedAt = Carbon::parse($trialDetail->created_at);
        $now = Carbon::now();
        $daysFromSubscription = $trialCreatedAt->diffInDays($now);
        if ($daysFromSubscription >= $planTrialDays) {
            return 0;
        }
        $days = $planTrialDays - $daysFromSubscription;
        return $days;
    }
}
