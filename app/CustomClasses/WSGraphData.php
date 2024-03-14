<?php

namespace App\CustomClasses;

use App\Constants\Endpoints;
use App\Models\Store;
use Illuminate\Support\Facades\Log;

class WSGraphData
{
    /**
     * @return void
     */
    public static function updateGraphData()
    {
        try {
            $url = Endpoints::wsGraphCronUrl();
            $totalRevenue = 0;
            $activeStoresCount = Store::getProdActiveStoreCount();
            $request = self::getRequest($activeStoresCount, $totalRevenue);
            $curlResponse = (new CurlRequest())->enSingleCurlRequest($url, $request, [], 'POST');
            Log::info('Curl Response for WS graph Cron ' . jsonEncode($curlResponse));
        } catch (\Exception|\Throwable $exception) {
            Log::info('Graph Update Exception ' . jsonEncode(getExceptionLogArr($exception)));

        }
    }


    /**
     * @param $activeStores
     * @param $totalRevenue
     * @return string
     */
    public static function getRequest($activeStores, $totalRevenue): string
    {
        $requestArray = [
            'platform' => 'shopify',
            'licenseKey' => 'V1T9ZEOG-RTSQAPPS-01MMZZ3W-O0TOJAQG',
            'totalInstallCount' => $activeStores, // total active apps count
            'totalRevenue' => $totalRevenue
        ];

        return http_build_query($requestArray);
    }

}
