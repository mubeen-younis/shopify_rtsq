<?php

namespace App\Http\Controllers;

use App\CustomClasses\RANDL\RANDL;
use App\Http\Traits\PlansTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\InstalledProviders;
use App\Models\Provider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SettingsController extends Controller
{
    use PlansTrait;

    /**
     * @param Request $request
     * @param $provider
     * @return mixed
     */
    public function saveConnectionSettings(Request $request, $provider)
    {
        $storeId = $request->store_id;
        $action = $request->action;
        $editProvider = $action == 'edit_provider';

        // if (!isset($request['installed_provider_id']) && !isset($request['testType'])) {
        if (!$editProvider) {
            if (!isset($request['testType'])) {
                $slugRoute = $provider ?? null;
                $providerID = Provider::getProvIDBySlug($slugRoute);
                if ($this->isPlanLimitReached($storeId, $providerID)) {
                    return responseContent(arrayOfResponse(true, 'Plan limit reached ! You are not allowed to add more providers, deactivate an installed provider Or upgrade your plan'));
                }
            }
        }

        $providerClass = $this->getProviderClass($provider);
        if (class_exists($providerClass)) {
            return $providerClass::saveConnectionSettings($request->all());
        } else {
            return responseContent(arrayOfResponse(true, 'Class Not Found'));
        }
    }

    /**
     * @param Request $request
     * @param $provider
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function saveQuoteSettings(Request $request, $provider)
    {
        $providerClass = self::getProviderClass($provider);
        if (class_exists($providerClass)) {
            //TODO:Save global settings first e.g weight threshold,error management and remove that indexes from the request
            return $providerClass::saveQuoteSettings($request->all());
        } else {
            return responseContent(arrayOfResponse(true, 'Class Not Found'));
        }
    }

    /**
     * @param Request $request
     * @param $provider
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getQuoteSettings(Request $request, $provider)
    {
        $providerClass = self::getProviderClass($provider);
        if (class_exists($providerClass)) {
            //TODO:return global settings and append the quote settings global settings first
            return $providerClass::getQuoteSettings($request->all());
        } else {
            return responseContent(arrayOfResponse(true, 'Class Not Found'));
        }
    }

    /**
     * @param Request $request
     * @param $provider
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveEnabledCarriers(Request $request, $provider)
    {
        $installedProviderUuid = $request->installed_provider_id;
        $installedProviderId = InstalledProviders::getInsprovIdByUuId($installedProviderUuid);
        $enabledCarriers = $request->enabled_carriers;
        $response = InstalledProviderCarrier::addOrUpdateData($enabledCarriers, $installedProviderId);
        return responseContent($response);
    }

    /**
     * @param $provider
     * @return string
     */
    public static function getProviderClass($provider)
    {
        // Calling Provider CLass to save,update, or test connection settings
        return 'App\\CustomClasses\\' . $provider . '\\' . $provider;
    }


    public static function getPalletsRANDL(Request $request)
    {
        return RANDL::getAccountPallets($request->all());

    }

}
