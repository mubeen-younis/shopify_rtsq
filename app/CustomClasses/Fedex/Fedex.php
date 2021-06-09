<?php


namespace App\CustomClasses\Fedex;


use App\Constants\Constants;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\Store;

class Fedex extends CarrierProviders
{

    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constants::TEST_TYPE) {
            return FedexTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        return InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
    }
// You Can Override if you want to do customization in quote settings
    /*  public static function saveQuoteSettings($params)
      {
          dd(29);
      }*/


}
