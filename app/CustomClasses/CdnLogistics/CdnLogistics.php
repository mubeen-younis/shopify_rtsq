<?php


namespace App\CustomClasses\CdnLogistics;

use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;

class CdnLogistics extends CarrierProviders
{
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == 1) {
            return CdnLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }

}
