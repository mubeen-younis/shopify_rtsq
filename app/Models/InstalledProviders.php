<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class InstalledProviders extends Model
{
    use HasFactory;

    protected $table = 'installed_providers';

    protected $fillable = ['status', 'connection_settings'];

    public static function getStoreInstalledProviders($shop)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->leftjoin('provider_components', 'providers.id', 'provider_components.provider_id')
            ->join('stores', 'stores.id', 'installed_providers.store_id')
            ->leftjoin('quote_settings', 'quote_settings.installed_provider_id', 'installed_providers.id')
            ->select('providers.*', 'installed_providers.id as installed_provider_id', 'installed_providers.status as status'
                , 'installed_providers.uuid as uuid', 'installed_providers.nickname', 'provider_components.slug',
                'provider_components.is_multi_tab'
                , 'quote_settings.uuid as q_uuid')
            ->where('stores.store_url', $shop)
            ->get();
    }

    public static function getStoreInstalledProvider($installedId)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->leftjoin('provider_components', 'providers.id', 'provider_components.provider_id')
            ->join('stores', 'stores.id', 'installed_providers.store_id')
            ->select('providers.*', 'installed_providers.id as installed_provider_id', 'installed_providers.status as status', 'installed_providers.uuid as uuid', 'installed_providers.nickname', 'provider_components.slug')
            ->where('installed_providers.id', $installedId)
            ->first();
    }

    public static function isSmallProviderEnabled($shopId)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('stores', 'stores.id', 'installed_providers.store_id')
            ->select('installed_providers.id as installed_provider_id', 'installed_providers.uuid as uuid')
            ->where('installed_providers.store_id', $shopId)
            ->where('providers.type', 1)
            ->where('installed_providers.status', 1)
            ->first();
    }

    /**
     * Checks LTL provider enabled
     * @param $shopId
     * @return mixed
     */
    public static function isLtlProviderEnabled($shopId)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('stores', 'stores.id', 'installed_providers.store_id')
            ->select('installed_providers.id as installed_provider_id', 'installed_providers.uuid as uuid')
            ->where('installed_providers.store_id', $shopId)
            ->where('providers.type', 2)
            ->where('installed_providers.status', 1)
            ->first();
    }

    public static function getProviderConnSettings($id)
    {
        $settings = self::where('uuid', $id)->first();
        return jsonDecode(optional($settings)->connection_settings);
    }

    public static function updateInstalledProviderStatus($id, $status)
    {
        if ($status == 1) {
            $message = "Provider activated successfully";

        } else {
            $message = "Provider deactivated successfully";
        }
        self::where('uuid', $id)->update(['status' => $status]);
        return arrayOfResponse(false, $message);

    }

    public static function disableAllStoreInstProv($storeId)
    {
        self::where('store_id', $storeId)->update(['status' => 0]);
    }

    /**
     * @param $id
     * @return mixed
     */
    public static function getStoreInstalledProvidersById($id)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('stores', 'stores.id', 'installed_providers.store_id')
            ->leftjoin('provider_components', 'providers.id', 'provider_components.provider_id')
            ->leftjoin('quote_settings', 'quote_settings.installed_provider_id', 'installed_providers.id')
            ->leftjoin('installed_multi_carrier_providers', 'installed_multi_carrier_providers.installed_provider_id', 'installed_providers.id')
            ->select('providers.*', 'installed_providers.id as installed_provider_id', 'installed_providers.nickname'
                , 'installed_providers.connection_settings', 'quote_settings.settings as quote_settings', 'provider_components.slug',
                'installed_multi_carrier_providers.installed_provider_carriers as installed_carriers')
            ->where('stores.id', $id)
            ->where('installed_providers.status', 1)
            ->get();
    }

    /**
     * @param $request
     * @param $connectionSettings
     * @return array|ResponseFactory|Response
     */
    public static function addOrUpdateProviderAndConSett($request, $connectionSettings)
    {
        try {
            if (isset($request['installed_provider_id'])) {
                $InsProvider = self::where('uuid', $request['installed_provider_id'])->first();
                if (blank($InsProvider)) {
                    return responseContent(['error' => true, 'message' => 'Provider not found']);
                }
                $message = 'Provider updated successfully';
                $save = 0;
            } else {
                $InsProvider = new InstalledProviders();
                $InsProvider->status = 1;
                $InsProvider->uuid = Str::orderedUuid()->toString();
                $message = 'Provider added successfully';
                $save = 1;
            }
            $InsProvider->store_id = $request['store_id'];
            $InsProvider->provider_id = $request['provider_id'];
            $InsProvider->nickname = $request['nickname'];
            $InsProvider->connection_settings = jsonEncode($connectionSettings);
            $InsProvider->save();
            $data = self::getStoreInstalledProvider($InsProvider->id);

            // save and enable all carriers of 3pl provider upon installation
            $providerData = Provider::join('provider_components', 'providers.id', 'provider_components.provider_id')
                ->select('provider_components.*')
                ->where('provider_components.provider_id', $InsProvider->provider_id)
                ->first();

            if (!blank($providerData) && isset($providerData->is_multi_tab) && $providerData->is_multi_tab == 1) {
                $carrierIds = optional(MultiCarrierProvider::where('provider_id', $providerData->id)
                    ->pluck('three_pl_carrier_id')) ?? [];

                if (!blank($carrierIds)) {
                    $threePLCarriers = optional(MultiCarrierProvider::getCarriersFromInstalledProvider($InsProvider->uuid))->toArray() ?? [];
                    $installedMulCarrProviders = [];

                    if (!blank($threePLCarriers)) {
                        foreach ($threePLCarriers as $carr) {
                            $installedMulCarrProviders[] = ['id' => $carr['id'], 'value' => $carr['scac']];
                        }
                    }

                    if (!blank($installedMulCarrProviders)) {
                        $installedProviderId = InstalledProviders::getInsprovIdByUuId($InsProvider->uuid);
                        $enabledCarriers = $installedMulCarrProviders;
                        InstalledProviderCarrier::addOrUpdateData($enabledCarriers, $installedProviderId);
                    }
                }
            }

            return arrayOfResponse(false, $message, ['installed_provider' => $data, 'save' => $save,
                'installed_provider_id' => $InsProvider->id, 'installed_provider_uuid' => $InsProvider->uuid]);
        } catch (\Exception $exception) {
            return arrayOfResponse(true, 'Something went wrong');
        }

    }

    public static function getInsprovIdByUuId($uuId)
    {
        $insProv = self::where('uuid', $uuId)->first();
        return $insProv->id;

    }

    public static function getProviderIdByUuId($uuId)
    {
        return optional(self::where('uuid', $uuId)->first())->provider_id;

    }

    /**
     * @param $id
     * @return mixed
     */
    public static function getRouteIdByInstProviderId($id)
    {
        $insProv = self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->where('installed_providers.id', $id)->select('providers.route')->first();
        return $insProv->route;
    }

    /**
     * @param $id
     * @return mixed
     */
    public static function getProvNameByInstProviderId($id)
    {
        $insProv = self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->where('installed_providers.id', $id)->select('providers.name')->first();
        return $insProv->name;
    }

    /**
     * @param $slug
     * @param $storeID
     * @return mixed
     */
    public static function getInstProvBySlug($slug, $storeID)
    {
        return self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->where('installed_providers.store_id', $storeID)
            ->where('providers.route', $slug)
            ->where('installed_providers.status', 1)
            ->select('installed_providers.id', 'installed_providers.connection_settings')->get();

    }

    public static function getProviderDetailsForFdo($id)
    {
        $insProvDetail = optional(self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->where('installed_providers.id', $id)
            ->select('providers.*', 'installed_providers.id as installed_provider_id')
            ->first())->toArray() ?? [];
        return $insProvDetail;
    }

    /**
     * @param $storeId
     * @param $providerID
     * @return int
     */
    public static function countOfStoreActiveProviders($storeId, $providerID = null)
    {
        /*Date Mar 11 2024
          Ticket#2443250967
           Paul mentioned that the customer can add multiple accounts
           of one provider, and it will be treated as 1*/
        if (!blank($providerID) && self::where(['store_id' => $storeId,
                'status' => Constant::ACTIVE_PROVIDER_FLAG,
                'provider_id' => $providerID,
            ])->exists()
        ) {
            return 0;
        }

        return self::where(['store_id' => $storeId, 'status' => Constant::ACTIVE_PROVIDER_FLAG])
            ->distinct('provider_id')
            ->count();
    }

    public static function getFedexSmallActiveProviders($storeId)
    {
        $fedexSMallProviders = self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('quote_settings', 'installed_providers.id', 'quote_settings.installed_provider_id')
            ->where('installed_providers.store_id', $storeId)
            ->where('providers.route', Constant::FEDEX_SMALL_NAME)
            ->where('installed_providers.status', Constant::ACTIVE_PROVIDER_FLAG)
            ->select('providers.route', 'installed_providers.id', 'installed_providers.connection_settings', 'quote_settings.settings')->get();
        return $fedexSMallProviders;
    }

    public static function getUspsSmallActiveProviders($storeId)
    {
        $UspsSMallProviders = self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('quote_settings', 'installed_providers.id', 'quote_settings.installed_provider_id')
            ->where('installed_providers.store_id', $storeId)
            ->where('providers.route', Constant::USPS_SMALL_NAME)
            ->where('installed_providers.status', Constant::ACTIVE_PROVIDER_FLAG)
            ->select('providers.route', 'installed_providers.id', 'installed_providers.connection_settings', 'quote_settings.settings')->get();
        return $UspsSMallProviders;
    }

    /**
     * Get all the active providers for a given store that are of the Canada Post Small route.
     *
     * @param storeId 1
     *
     * @return <code>Illuminate\Database\Eloquent\Collection
     */
    public static function getCanadaPostActiveProviders($storeId)
    {
        $CanadaPostSmallProviders = self::join('providers', 'providers.id', 'installed_providers.provider_id')
            ->join('quote_settings', 'installed_providers.id', 'quote_settings.installed_provider_id')
            ->where('installed_providers.store_id', $storeId)
            ->where('providers.route', Constant::CANADA_POST_SMALL_NAME)
            ->where('installed_providers.status', Constant::ACTIVE_PROVIDER_FLAG)
            ->select('providers.route', 'installed_providers.id', 'installed_providers.connection_settings', 'quote_settings.settings')->get();

        return $CanadaPostSmallProviders;
    }

    public static function getStoreInsProvCount($storeID)
    {
        return self::where(['store_id' => $storeID, 'status' => 1])->count() ?? 0;
    }
}
