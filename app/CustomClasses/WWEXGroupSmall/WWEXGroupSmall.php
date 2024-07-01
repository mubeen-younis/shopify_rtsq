<?php


namespace App\CustomClasses\WWEXGroupSmall;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;

use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class WWEXGroupSmall extends CarrierProviders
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
            return WWEXGroupSmallTestConnection::testConnection($request);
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
     * Returns request of UPS via Shipengine
     * @param $provSett
     * @param $objectData
     * @return array
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return UPSShipEngineCompileQuotes::getQuotesRequest($provSett, $objectData);
    }


    /**
     * Returns provider rates response
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return UPSShipEngineCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * Returns provider order widget data
     * @param $orderData
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return UPSShipEngineCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }


    /**
     * Return detail for order detail page
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return UPSShipEngineCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    /**
     * @return array
     */
    public static function defaultQuoteSettings()
    {

        return array_merge(self::getProvidersCommonQuoteSettings(), array(
                'markups' =>
                    array(
                        'shopify_shipeng_ups_ground_mark' => NULL,
                        'shopify_shipeng_ups_2nd_day_air_mark' => NULL,
                        'shopify_shipeng_ups_next_day_air_saver_mark' => NULL,
                        'shopify_shipeng_ups_next_day_air_mark' => NULL,
                        'shopify_shipeng_ups_standard_mark' => NULL,
                        'shopify_shipeng_ups_next_day_air_early_am_mark' => NULL,
                        'shopify_shipeng_ups_2nd_day_air_am_mark' => NULL,
                        'shopify_shipeng_ups_3_day_select_mark' => NULL,
                        'shopify_shipeng_ups_worldwide_express_mark' => NULL,
                        'shopify_shipeng_ups_worldwide_expedited_mark' => NULL,
                        'shopify_shipeng_ups_worldwide_saver_mark' => NULL,
                        'shopify_shipeng_ups_standard_international_mark' => NULL,
                        'shopify_shipeng_ups_ground_international_mark' => NULL,
                        'shopify_shipeng_ups_worldwide_express_plus_mark' => NULL,
                    ),
                'label_as' => NULL,

                'services' =>
                    array(
                        'domestic' =>
                            array(
                                'shopify_shipeng_ups_ground' => true,
                                'shopify_shipeng_ups_2nd_day_air' => true,
                                'shopify_shipeng_ups_next_day_air_saver' => true,
                                'shopify_shipeng_ups_next_day_air' => true,
                                'shopify_shipeng_ups_standard' => true,
                                'shopify_shipeng_ups_next_day_air_early_am' => true,
                                'shopify_shipeng_ups_2nd_day_air_am' => true,
                                'shopify_shipeng_ups_3_day_select' => true,
                            ),
                        'international' =>
                            array(
                                'shopify_shipeng_ups_worldwide_express' => true,
                                'shopify_shipeng_ups_worldwide_expedited' => true,
                                'shopify_shipeng_ups_worldwide_saver' => true,
                                'shopify_shipeng_ups_standard_international' => true,
                                'shopify_shipeng_ups_ground_international' => true,
                                'shopify_shipeng_ups_worldwide_express_plus' => true,
                            ),
                    ),
                'handling_fee' => NULL,
                'negotiated_rates' => 1,
                'quote_details' => 1,
                'domestic_select_all' => true,
                'international_select_all' => true,
                'number_of_transit_days' => NULL,
                'show_delivery_estimate' => false,
                'weight_of_handling_unit' => NULL,
                'offer_lift_gate_delivery' => false,
                'air_hazardous_material_fee' => NULL,
                'only_quote_ground_hazardous' => false,
                'max_weight_per_handling_unit' => NULL,
                'ground_hazardous_material_fee' => NULL,
                'always_quote_lift_gate_delivery' => false,
                'ground_transit_time_restriction' => 1,
            )
        );
    }


}
