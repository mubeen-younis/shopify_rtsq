<?php

namespace App\CustomClasses\Trinet;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class Trinet extends CarrierProviders
{

    public function __construct()
    {
        parent::__construct();

    }

    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */

    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return TrinetTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array) $request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'],
                self::defaultQuoteSettings());
        }
        return responseContent($response);
    }

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return TrinetCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return TrinetCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return TrinetCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return TrinetCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'delivery_estimate_options' => 2,
            'order_cut_off_time' => '',
            'fulfillment_offset_days' => '',
            'all_week_days_select' => true,
            'week_days' => [1, 2, 3, 4, 5],
            'handling_fee' => null,
            'quote_details' => 1,
            'services' => array(
                'fedex' => array(
                    'FEDEX_GROUND' => true,
                    'GROUND_HOME_DELIVERY' => true,
                    'PRIORITY_OVERNIGHT' => true,
                    'STANDARD_OVERNIGHT' => true,
                    'FEDEX_2_DAY_AM' => true,
                    'FEDEX_2_DAY' => true,
                    'FEDEX_EXPRESS_SAVER' => true,
                    'INTERNATIONAL_PRIORITY' => true,
                    'INTERNATIONAL_ECONOMY' => true,
                ),
                'purolator' => array(
                    'PUR_PurolatorExpress9AM' => true,
                    'PUR_PurolatorExpress10:30AM' => true,
                    'PUR_PurolatorExpress' => true,
                    'PUR_Ground' => true,
                ),
            ),
            'number_of_transit_days' => null,
            'ground_transit_time_restriction' => 1,
            'only_quote_ground_hazardous' => false,
            'ground_hazardous_material_fee' => null,
            'air_hazardous_material_fee' => null,
            'hazardous_enabled' => false,
            'fedex_select_all' => true,
            'purolator_select_all' => true,
        );
    }

}
