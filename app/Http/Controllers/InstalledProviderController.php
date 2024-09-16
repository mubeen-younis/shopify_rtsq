<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Http\Traits\PlansTrait;
use App\Models\InstalledProviders;
use Illuminate\Http\Request;

class InstalledProviderController extends Controller
{
    use PlansTrait;

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getStoreInstalledProviders(Request $request)
    {
        return response()->json(InstalledProviders::getStoreInstalledProviders($request->store_url));
        // return [];
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getProviderConnSettings(Request $request)
    {
        return response()->json(InstalledProviders::getProviderConnSettings($request->installed_provider_id));

    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function updateInstalledProviderStatus(Request $request)
    {
        $storeId = $request->store_id;
        $installedProvID = $request->installed_provider_id ?? null;
        if ($request->status == Constant::ACTIVE_PROVIDER_FLAG) {
            $providerID = null;
            if (!empty($installedProvID)) {
                $providerID = InstalledProviders::getProviderIdByUuId($installedProvID);
            }

            if ($this->isPlanLimitReached($storeId, $providerID)) {
                return responseContent(arrayOfResponse(true, Constant::PLAN_LIMIT_MSG));
            }

        }
        $response = InstalledProviders::updateInstalledProviderStatus($installedProvID, $request->status);
        return responseContent($response);
    }
}
