<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InstalledProviderCarrier extends Model
{
    use HasFactory;

    protected $table = 'installed_multi_carrier_providers';
    protected $fillable = ['installed_provider_id'];


    /**
     * @param $installedProviderUuid
     * @return array|mixed
     */
    public static function getInstCarriersFromInstProvider($installedProviderUuid)
    {
        return optional(self::join('installed_providers', 'installed_providers.id', 'installed_multi_carrier_providers.installed_provider_id')
                ->where('installed_providers.uuid', $installedProviderUuid)
                ->first())->installed_provider_carriers ?? [];

    }

    /**
     * @param $installedProviderId
     * @return array|mixed
     */
    public static function getInstCarriersFromInstProviderId($installedProviderId)
    {
        return optional(self::join('installed_providers', 'installed_providers.id', 'installed_multi_carrier_providers.installed_provider_id')
                ->where('installed_providers.id', $installedProviderId)
                ->first())->installed_provider_carriers ?? [];

    }


    /**
     * @param $providerCarriers
     * @param $installedProvId
     * @return array
     */
    public static function addOrUpdateData($providerCarriers, $installedProvId)
    {
        $where = ['installed_provider_id' => $installedProvId];
        $insProvCar = self::firstOrNew($where);
        $insProvCar->installed_provider_id = $installedProvId;
        $insProvCar->installed_provider_carriers = jsonEncode($providerCarriers);
        $insProvCar->updated_at = now();
        $insProvCar->save();
        return arrayOfResponse(false, 'Updated Successfully');
    }
}
