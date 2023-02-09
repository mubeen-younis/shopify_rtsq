<?php

namespace App\Http\Controllers\Fdo;


use App\Models\PackagingDetail;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FdoPackaging
{

    /**
     * CarrierProviders constructor.
     */
    public function __construct()
    {

    }

    public static function getPackagingDetail($locId, $packagingId)
    {
        $packagingDetail = PackagingDetail::getPackagingDataById($packagingId);
        if (blank($packagingDetail)) {
            return [];
        }
        $packagingDetail = !blank($packagingDetail['packaging_detail']) ? jsonDecode($packagingDetail['packaging_detail'], true) : [];
        if (blank($packagingDetail)) {
            return [];
        }
        $allBoxes = $packagingDetail[$locId]['boxes'] ?? $packagingDetail[$locId]['canada_post']['boxes'] ?? [];
        if (blank($allBoxes)) {
            return [];
        }
        return ['all_boxes_rtsq' => $allBoxes];
    }


}
