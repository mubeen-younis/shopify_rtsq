<?php


namespace App\CustomClasses\CdnLogistics;

use App\Constants\Constants;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;

class CdnLogistics extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constants::TEST_TYPE) {
            return CdnLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }

}
