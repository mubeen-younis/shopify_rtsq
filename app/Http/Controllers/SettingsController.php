<?php

namespace App\Http\Controllers;

use App\CustomClasses\RANDL\RANDL;
use App\Http\Traits\PlansTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\InstalledProviders;
use App\Models\Provider;
use App\Models\StoreGlobalSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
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
            $quoteSettingsFilteredReq = $this->saveGlobalSettingsAndFilterRequest($request->all());
            return $providerClass::saveQuoteSettings($quoteSettingsFilteredReq);
        } else {
            return responseContent(arrayOfResponse(true, 'Class Not Found'));
        }
    }

    /**
     * @param $requestParams
     * @return array
     */
    public function saveGlobalSettingsAndFilterRequest($requestParams): array
    {
        try {
            $storeID = $requestParams['store_id'];
            //Removing global settings params
            $filteredRequest = Arr::except($requestParams, ['weight_threshold_limit', 'suppress_parcel']);
            $weightThresholdRequest = Arr::only($requestParams, ['weight_threshold_limit', 'suppress_parcel']);
            StoreGlobalSettings::saveThresholdSettings($weightThresholdRequest, $storeID);
            return $filteredRequest;
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on getting global setting ' . jsonEncode(getExceptionLogArr($exception)));
            return $requestParams;
        }


    }

    /**
     * @param Request $request
     * @param $provider
     * @return \Illuminate\Contracts\Routing\ResponseFactory|JsonResponse|\Illuminate\Http\Response
     */
    public function getQuoteSettings(Request $request, $provider)
    {
        $providerClass = self::getProviderClass($provider);
        if (class_exists($providerClass)) {
            $storeID = $request->store_id ?? null;
            $quoteSettings = $providerClass::getQuoteSettings($request->all());
            return $this->appendGlobalLevelSettings($quoteSettings, $storeID);

        } else {
            return responseContent(arrayOfResponse(true, 'Class Not Found'));
        }
    }

    /**
     * @param $quoteSettings
     * @param $storeID
     * @return JsonResponse
     */
    public function appendGlobalLevelSettings($quoteSettings, $storeID): JsonResponse
    {
        try {
            $decodedSettings = jsonDecode($quoteSettings->getContent(), true);
            $settings = $decodedSettings['data']['quote_settings'] ?? [];
            if (blank($settings)) {
                return $quoteSettings;
            }

            $settings = StoreGlobalSettings::appendWeightThresholdSetting($settings, $storeID);

            $decodedSettings['data']['quote_settings'] = $settings;
            return response()->json($decodedSettings);

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on appending global setting ' . jsonEncode(getExceptionLogArr($exception)));
            return $quoteSettings;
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

    /**
     * @return string
     */
    public function moveRANDLPolarisWeightThresSett()
    {
        $randlAndPolarSettings = optional(InstalledProviders::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('quote_settings', 'quote_settings.installed_provider_id', 'installed_providers.id')
            ->whereIn('providers.route', ['RANDL', 'Polaris'])
            ->select('store_id', 'route', 'settings')
            ->get())->toArray();

        foreach ($randlAndPolarSettings as $randlAndPolarSetting) {
            $storeID = $randlAndPolarSetting['store_id'];

            if (StoreGlobalSettings::where('store_id', $storeID)->exists()) {
                continue;
            }

            $setting = jsonDecode($randlAndPolarSetting['settings'], true);
            if (empty($setting['weight_threshold_limit']) || ($setting['weight_threshold_limit'] == 150)) {
                continue;
            }

            $toSaveSetting['weight_threshold_limit'] = $setting['weight_threshold_limit'];
            $toSaveSetting['suppress_parcel'] = 1;
            StoreGlobalSettings::saveThresholdSettings($toSaveSetting, $storeID);
        }

        return "Successfully moved";
    }


}
