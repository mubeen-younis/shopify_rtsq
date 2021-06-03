<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    public static function getPlanIdFromLevel($level)
    {
        $plan = self::where('level', $level)->first();
        return optional($plan)->id;

    }

    public static function getPlanWithActiveStatus($shop)
    {
        $plans = self::leftJoin('billings', 'plans.id', 'billings.plan_id')
            ->leftJoin('stores', 'billings.store_id', 'stores.id')
            ->select('plans.id', 'billings.status')
            ->where('stores.store_url', $shop)
            ->where('billings.status', 'active')
            ->first();
        if (blank($plans)) {
            return [];
        }
        return $plans->toArray();
    }

    public static function getPlansWithActivePlan($shop)
    {
        $plans = self::leftJoin('billings', 'plans.id', 'billings.plan_id')
            ->leftJoin('stores', 'billings.store_id', 'stores.id')
            ->select('plans.*', 'billings.status')
            // ->where('stores.store_url', $shop)
            ->get()->toArray();
        dd($plans);
    }
}
