<?php

namespace App\Http\Traits;

use App\Constants\Constant;

trait PackagingTrait
{
    /**
     * @return string[]
     */
    public function getCommonParmeters(): array
    {
        return [
            'optimization_mode' => 'bins_utilization',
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


    public function arrayFormatOf3dBinResponse($boxDetail = [], $itemDetail = [])
    {
        $arr = array(
            "bin_data" => array(
                "w" => $boxDetail['width'] ?? '',
                "h" => $boxDetail['height'] ?? '',
                "d" => $boxDetail['length'] ?? '',
                "id" => $boxDetail['id'] ?? '',
                "used_space" => 100,
                "weight" => $boxDetail['weight'] ?? '',
                // Will use that index for Ws Request
                "comulative_weight" => $boxDetail['weight'] ?? '',
                "gross_weight" => $boxDetail['weight'] ?? '',
                "used_weight" => $boxDetail['weight'] ?? '',
                "stack_height" => 2,
                "order_id" => "unknown"
            ),
            "image_complete" => Constant::UNPACKED_BOX_URL,
            "images_generation_time" => 0.00252,
            "packing_time" => 0.00327,
            "items" => array(
                array(
                    "id" => $itemDetail['id'] ?? '',
                    "w" => $itemDetail['width'] ?? '',
                    "h" => $itemDetail['height'] ?? '',
                    "d" => $itemDetail['length'] ?? '',
                    "wg" => $itemDetail['weight'] ?? '',
                    "q" => $itemDetail['q'] ?? 1,
                    "image_separated" => Constant::UNPACKED_BOX_URL,
                    "image_sbs" => Constant::UNPACKED_BOX_URL,
                    "coordinates" => array(
                        "x1" => 0,
                        "y1" => 0,
                        "z1" => 0,
                        "x2" => 2,
                        "y2" => 2,
                        "z2" => 2
                    )
                )
            )
        );
        return $arr;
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
