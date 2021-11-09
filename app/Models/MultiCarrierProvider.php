<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MultiCarrierProvider extends Model
{
    use HasFactory;

    protected $table = 'multi_carrier_providers';

    public static function getCarriersFromInstalledProvider($installedProviderUuid)
    {
        $providerId = InstalledProviders::getProviderIdByUuId($installedProviderUuid);
        return self::join('three_pl_carriers', 'three_pl_carriers.id', 'multi_carrier_providers.three_pl_carrier_id')
            ->where('multi_carrier_providers.provider_id', $providerId)
            ->select('multi_carrier_providers.id', 'three_pl_carriers.carrier_name', 'three_pl_carriers.scac', 'three_pl_carriers.value', 'three_pl_carriers.image_src')
            ->orderBy('three_pl_carriers.carrier_name', 'asc')
            ->get();
    }

    public static function getCarrierDetails($carrierIds)
    {
        return optional(self::join('three_pl_carriers', 'three_pl_carriers.id', 'multi_carrier_providers.three_pl_carrier_id')
                ->whereIn('multi_carrier_providers.id', $carrierIds)
                ->select('three_pl_carriers.carrier_name', 'three_pl_carriers.scac')->get())->toArray() ?? [];
    }
}
