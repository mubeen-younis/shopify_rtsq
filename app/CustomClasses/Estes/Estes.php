<?php


namespace App\CustomClasses\Estes;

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
class Estes extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return EstesTestConnection::testConnection($request);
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

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new EstesCompileQuotes())->getQuotesRequest($provSett, $objectData);

    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return EstesCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * @param $orderData
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return EstesCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return EstesCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'label_as' => 'Estes',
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
            'hold_at_terminal' => false,
            'hold_at_terminal_label' => '',
            'handling_fee' => '',
            'quote_details' => 1
        );
    }

}
