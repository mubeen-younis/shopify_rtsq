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
        return self::where('provider_id', $providerId)->get();
    }
}
