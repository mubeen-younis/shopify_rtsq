<?php


namespace App\CustomClasses\CdnLogistics;

use Illuminate\Support\Facades\Log;

class CdnLogisticsCompileResults
{
    public static $rates;

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        self::$rates = [];
        foreach ($response as $ratesResponse) {
            $ratesResponse = jsonDecode($ratesResponse, true);
            if (self::isErrorExists($ratesResponse)) {
                continue;
            }
            dd($ratesResponse);
        }
        return self::$rates;
    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse['error']) && $ratesResponse['error'] == 1) {
            Log::info('Cdn Rates Error ' . jsonEncode($ratesResponse['error_desc']));
            return true;
        }
        return false;
    }
}
