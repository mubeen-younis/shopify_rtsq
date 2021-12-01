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
            'show_delivery_estimate' => true,
            'handling_fee' => null,
            'quote_details' => 1,
            'services' => array(
                'fedex' => array(
                    'fedex_ground' => false,
                    'fedex_ground_home_delivery' => false,
                    'fedex_priority_night' => false,
                    'fedex_standard_overnight' => false,
                    'fedex_2_day_am' => false,
                    'fedex_2_day' => false,
                    'fedex_express_saver' => false,
                    'fedex_international_priority' => false,
                    'fedex_international_economy' => false,
                ),
                'purolator' => array(
                    'purolator_express_9_am' => false,
                    'puralator_express_10_30_am' => false,
                    'purolator_express' => false,
                    'purolator_ground' => false,
                ),
            ),
            'number_of_transit_days' => null,
            'ground_transit_time_restriction' => 1,
            'only_quote_ground_hazardous' => false,
            'ground_hazardous_material_fee' => null,
            'air_hazardous_material_fee' => null,
            'hazardous_enabled' => false,
            'fedex_select_all' => false,
            'purolator_select_all' => false,
        );
    }

}
