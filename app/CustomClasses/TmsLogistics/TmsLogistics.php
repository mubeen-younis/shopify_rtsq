<?php


namespace App\CustomClasses\TmsLogistics;

use App\Models\InstalledProviders;

class TmsLogistics
{
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == 1) {
            // TODO: Will Test Credentials
            return TmsLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        // TODO: Will Update or Save Provider and Connection Settings
    }


    public static function saveQuoteSettings($params)
    {

        dd(25);
    }
}
