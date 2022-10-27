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
        if ($palletPackDetails['status'] == 0) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $billingDetails = optional(Billing::getStoreBillingDetails($shopId))->toArray();
        if (blank($billingDetails) || !Boxing::canGetPackagingFrom3dBin($palletPackDetails['usage_charge'], $billingDetails['capped_amount_balance_remaining'])) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $activeSmallCarrier = InstalledProviders::isSmallProviderEnabled($shopId);
        if (blank($activeSmallCarrier)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $orig = collect($originWithItems);
        $smallShipmentExist = $orig->where('is_shipment_parcel', 1)->first();
        if (blank($smallShipmentExist)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }
        $detail['pallet_pack_enabled'] = true;
        $detail['pallet_packaging'] = $palletPackDetails;
        return $detail;
    }
}

