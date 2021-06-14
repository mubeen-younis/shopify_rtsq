<?php


namespace App\CustomClasses\TmsLogistics;

use App\Constants\Constants;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;

class TmsLogistics extends CarrierProviders
{
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constants::TEST_TYPE) {
            return TmsLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        $abc[90]='kdkd';
        return 1;
        return TmsLogisticsCompileQuotes::getQuotesRequest();
    }

}
