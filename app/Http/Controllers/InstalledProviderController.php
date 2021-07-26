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
        if ($request->status == Constant::ACTIVE_PROVIDER_FLAG) {
            if ($this->isPlanLimitReached($storeId)) {
                return responseContent(arrayOfResponse(true, 'Plan limit reached ! You are not allowed to activate more providers, deactivate an installed provider Or upgarade your plan'));
            }
        }
        $response = InstalledProviders::updateInstalledProviderStatus($request->installed_provider_id, $request->status);
        return responseContent($response);
    }
}
