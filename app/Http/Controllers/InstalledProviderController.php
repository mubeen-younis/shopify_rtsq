<?php

namespace App\Http\Controllers;

use App\Models\InstalledProviders;
use Illuminate\Http\Request;

class InstalledProviderController extends Controller
{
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
        return InstalledProviders::updateInstalledProviderStatus($request->installed_provider_id, $request->status);
    }
}
