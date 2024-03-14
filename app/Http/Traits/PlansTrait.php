<?php

namespace App\Http\Traits;

use App\Constants\Constant;
use App\Models\Billing;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
trait PlansTrait
{

    /**
     * @param $storeId
     * @return bool
     */
    public function isPlanLimitReached($storeId, $providerID = null): bool
    {
        $planId = Billing::getActivePlanIdFromStoreId($storeId);
        $countOfActiveProviders = InstalledProviders::countOfStoreActiveProviders($storeId, $providerID);
        Log::info('count of active providers : ' . $countOfActiveProviders);
        if ($countOfActiveProviders == 0) {
            return false;
        }
        // 1 for Basic, 2 for Standard , 3 for Advanced
        switch ($planId) {
            case 1:
                if ($countOfActiveProviders < Constant::BASIC_PROVIDER_LIMIT) {
                    return false;
                }
                return true;
            case 2:
                if ($countOfActiveProviders < Constant::STANDARD_PROVIDER_LIMIT) {
                    return false;
                }
                return true;
            case 3:
                if ($countOfActiveProviders < Constant::ADVANCED_PROVIDER_LIMIT) {
                    return false;
                }

        }
        return true;
    }

    /**
     * @param $storeId
     * @param $planId
     * @return bool
     */
    public function isPlanAllowedToDegrade($storeId, $planId): bool
    {
        $activePlanId = Billing::getActivePlanIdFromStoreId($storeId);
        if (blank($activePlanId)) {
            return true;
        }
        if ($planId > $activePlanId) {
            return true;
        }
        if ($planId < $activePlanId) {
            $countOfActiveProviders = InstalledProviders::countOfStoreActiveProviders($storeId);
            if ($planId == 1) {
                if ($countOfActiveProviders <= Constant::BASIC_PROVIDER_LIMIT) {
                    return true;
                }
                return false;
            }
            if ($planId == 2) {
                if ($countOfActiveProviders <= Constant::STANDARD_PROVIDER_LIMIT) {
                    return true;
                }
                return false;
            }
        }
        return true;
    }
}
