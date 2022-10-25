<?php

namespace App\CustomClasses\PalletPackaging;

use App\CustomClasses\Boxing3dBin\Boxing;
use App\Models\Billing;
use App\Models\InstalledProviders;
use App\Models\StoreAddons;

class PalletPackaging
{
    /**
     * Sets pallet Packaging Flag and Details
     */
    public static function setPalletPackStatusAndDetails($shopId, $originWithItems)
    {
        $detail = ['pallet_pack_enabled' => false, 'pallet_packaging' => []];
        $palletPackDetails = StoreAddons::getSbsAddonDetails($shopId);
        if (blank($palletPackDetails)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }

    }
}

