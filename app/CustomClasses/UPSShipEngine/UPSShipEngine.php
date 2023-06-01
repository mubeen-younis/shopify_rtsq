<?php


namespace App\CustomClasses\UPSShipEngine;


use App\CustomClasses\CarrierProviders;

use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class UPSShipEngine extends CarrierProviders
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


    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return UPSShipEngineCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function defaultQuoteSettings()
    {
//        $domestic = [
//            "ups_ground" => "UPS Ground®",
//            "ups_2nd_day_air" => "UPS 2nd Day Air®",
//            "ups_next_day_air_saver" => "UPS Next Day Air Saver®",
//            "ups_next_day_air" => "UPS Next Day Air®",
//            "ups_standard" => "UPS Standard®",
//            "ups_next_day_air_early_am" => "UPS Next Day Air® Early",
//            "ups_2nd_day_air_am" => "UPS 2nd Day Air AM®",
//            "ups_3_day_select" => "UPS 3 Day Select®",
//        ];
//
//        $international = [
//            "ups_worldwide_express" => "UPS Worldwide Express®",
//            "ups_worldwide_expedited" => "UPS Worldwide Expedited®",
//            "ups_worldwide_saver" => "UPS Worldwide Saver®",
//            "ups_standard_international" => "UPS Standard®",
//            "ups_ground_international" => "UPS Ground® (International)",
//            "ups_worldwide_express_plus" => "UPS Worldwide Express Plus®",
//        ];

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
