<?php

namespace App\Http\Traits;

use App\Constants\Constant;
use App\Models\PackagingCache;

trait PackagingTrait
{
    /**
     * @return string[]
     */
    public function getCommonParmeters(): array
    {
        return [
            'images_background_color' => '255,255,255',
            'images_bin_border_color' => '59,59,59',
            'images_bin_fill_color' => '230,230,230',
            'images_item_border_color' => '214,79,79',
            'images_item_fill_color' => '177,14,14',
            'images_item_back_border_color' => '215,103,103',
            'images_sbs_last_item_fill_color' => '99,93,93',
            'images_sbs_last_item_border_color' => '145,133,133',
            'images_width' => '100',
            'images_height' => '100',
            'images_source' => 'file',
            'images_sbs' => '1',
            'stats' => '1',
            'item_coordinates' => '1',
            'images_complete' => '1',
            'images_separated' => '1'
        ];
    }


    /**
     * Get Cached response from DB
     * @param $packagingRequest
     * @param $storeID
     * @return array|mixed
     */
    public function getCachedResponse($packagingRequest, $storeID, $type)
    {
        $packagingRequest['store_id'] = $storeID;
        return PackagingCache::getCachedResponse(hashedRequest($packagingRequest), $storeID, $type);
    }

    /**
     * Stores cache response in DB
     * @param $params
     * @return void
     */
    public function storeCachedResponseInDB($params)
    {
        is_array($params) ? $params['payload']['store_id'] = $params['store_id'] : null;
        $params['payload'] = hashedRequest($params['payload']);
        PackagingCache::savePackagingData($params);

    }


    public function boxingMultiCurl($boxingRequestArr)
    {
        $chs = [];
        // create array for responses
        $responses = [];
        // init curl multi handle
        $mh = curl_multi_init();
        // create running flag
        $running = null;
        // cycle through requests and set up
        foreach ($boxingRequestArr as $locIdWithType => $request) {
            $requestKey = $locIdWithType;
            $requestData = $request['request'];
            $header = $request['headers'];
            $hittingUrl = $request['endpoint'];
            // init individual curl handle
            $chs[$requestKey] = curl_init();
            // set url
            curl_setopt($chs[$requestKey], CURLOPT_URL, $hittingUrl);
            // check for post data and handle if present
            curl_setopt($chs[$requestKey], CURLOPT_POST, 1);
            curl_setopt($chs[$requestKey], CURLOPT_POSTFIELDS, $requestData);

            curl_setopt($chs[$requestKey], CURLOPT_RETURNTRANSFER, 1);
            curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYHOST, 0);
            curl_setopt($chs[$requestKey], CURLOPT_HTTPHEADER, $header);
            curl_multi_add_handle($mh, $chs[$requestKey]);
        }

        do {
            // execute curl requests
            curl_multi_exec($mh, $running);
        } while ($running > 0);

        // cycle through requests
        foreach ($chs as $requestKey => $ch) {
            $response = curl_multi_getcontent($ch);

            $info = curl_getinfo($ch);
            $responses[$requestKey] = $response;
            // close individual handle
            curl_multi_remove_handle($mh, $ch);
        }
        // close multi handle
        curl_multi_close($mh);

        return $responses;
    }
}
