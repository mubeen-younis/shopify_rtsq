<?php


namespace App\CustomClasses\TmsLogistics;

use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;

class TmsLogistics extends CarrierProviders
{
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == 1) {
            return TmsLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }

}
