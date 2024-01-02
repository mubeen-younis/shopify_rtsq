<?php


namespace App\CustomClasses\ODFL;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\Daylight\DaylightCompileOrderWidget;
use App\CustomClasses\Daylight\DaylightCompileQuotes;
use App\CustomClasses\Daylight\DaylightCompileResults;
use App\CustomClasses\Daylight\DaylightTestConnection;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ODFL extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return ODFLTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }
        return responseContent($response);
    }

    /**
     * @param $provSett
     * @param $objectData
     * @return array
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new ODFLCompileQuotes())->getQuotesRequest($provSett, $objectData);

    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return ODFLCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return DaylightCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return DaylightCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'label_as' => 'ODFL',
            'delivery_estimate_options' => 2,
            'order_cut_off_time' => '',
            'fulfillment_offset_days' => '',
            'all_week_days_select' => true,
            'week_days' => [1, 2, 3, 4, 5],
            'always_quote_lift_gate_delivery' => false,
            'offer_lift_gate_delivery' => false,
            'auto_detected_residential_addresses_Lfg' => false,
            'weight_of_handling_unit' => '',
            'max_weight_per_handling_unit' => '',
            'handling_fee' => '',
            'quote_details' => 1
        );
    }

}
