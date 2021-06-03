<?php


namespace App\CustomClasses\Fedex;


use App\Models\InstalledProviders;
use App\Models\Store;

class Fedex
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == 1) {
            return FedexTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }

    public static function saveQuoteSettings($params)
    {
        dd(25);
    }


}
