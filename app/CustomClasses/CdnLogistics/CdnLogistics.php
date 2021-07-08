<?php


namespace App\CustomClasses\CdnLogistics;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CdnLogistics extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return CdnLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        return responseContent($response);
    }

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return CdnLogisticsCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return CdnLogisticsCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData)
    {
        return CdnLogisticsCompileOrderWidget::formatOrderWidgetNotes($orderData);
    }

}
