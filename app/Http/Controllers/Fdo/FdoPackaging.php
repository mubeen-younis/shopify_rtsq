<?php

namespace App\Http\Controllers\Fdo;


use App\Models\PackagingDetail;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FdoPackaging
{

    /**
     * @param $locId
     * @param $packagingId
     * @return array
     */
    public static function getPackagingDetail($locId, $packagingId)
    {
        $packagingDetail = PackagingDetail::getPackagingDataById($packagingId);
        if (blank($packagingDetail)) {
            return [];
        }

        $packagingDetail = self::decodePackagingDetail($packagingDetail);
        if (blank($packagingDetail)) {
            return [];
        }
        $allBoxes = $packagingDetail[$locId]['boxes'] ?? $packagingDetail[$locId]['canada_post']['boxes'] ?? [];
        if (blank($allBoxes)) {
            return [];
        }

        return self::returnBoxesArr($allBoxes);
    }

    /**
     * @param $locId
     * @param $packagingId
     * @return array|array[]
     */
    public static function getPalletPackagingDetail($locId, $packagingId)
    {
        $packagingDetail = PackagingDetail::getPalletPackagingDataById($packagingId);
        if (blank($packagingDetail)) {
            return [];
        }

        $packagingDetail = self::decodePackagingDetail($packagingDetail, 'pallet_packaging_detail');
        if (blank($packagingDetail)) {
            return [];
        }

        $allBoxes = self::getAllBoxes($packagingDetail, $locId);

        if (blank($allBoxes)) {
            return [];
        }

        return self::returnBoxesArr($allBoxes);
    }


    /**
     * @param $packagingDetail
     * @return array|mixed
     */
    public static function decodePackagingDetail($packagingDetail, $index = 'packaging_detail')
    {
        return !blank($packagingDetail[$index]) ? jsonDecode($packagingDetail[$index], true) : [];
    }

    /**
     * @param $packagingDetail
     * @param $locId
     * @return array|mixed
     */
    public static function getAllBoxes($packagingDetail, $locId)
    {
        return $packagingDetail[$locId]['boxes'] ?? [];
    }

    /**
     * @param $allBoxes
     * @return array
     */
    public static function returnBoxesArr($allBoxes): array
    {
        return ['all_boxes_rtsq' => $allBoxes];
    }


}
