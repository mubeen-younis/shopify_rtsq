<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Constant;
use App\CustomClasses\CanadaPostSmall\CanadaPostSmallCompileOrderWidget;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class CanadaPostSmall extends CarrierProviders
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
            return CanadaPostSmallTestConnection::testConnection($request);
        }

        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array) $request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);

        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }

        return responseContent($response);
    }

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return CanadaPostSmallCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return CanadaPostSmallCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return CanadaPostSmallCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return CanadaPostSmallCompileOrderWidget::formatOrderDetail($shipments, $extraParams);
    }

    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(), array(
            'markups' => array(
                'shopify_UPS_Ground_mark' => null,
                'shopify_UPS_2nd_Day_AM_mark' => null,
                'shopify_UPS_2nd_Day_PM_mark' => null,
                'shopify_UPS_3_Day_Select_mark' => null,
                'shopify_UPS_Next_Day_Air_mark' => null,
                'shopify_UPS_SurePost_Media_mark' => null,
                'shopify_UPS_SurePost_EG_1LB_mark' => null,
                'shopify_UPS_SurePost_LT_1LB_mark' => null,
                'shopify_UPS_worldwide_saver_mark' => null,
                'shopify_UPS_worldwide_express_mar' => null,
                'shopify_UPS_Next_Day_Early_AM_mark' => null,
                'shopify_UPS_Next_Day_Air_Saver_mark' => null,
                'shopify_UPS_standard_to_canada_mark' => null,
                'shopify_UPS_worldwide_expedited_mark' => null,
                'shopify_UPS_worldwide_express_plus_mark' => null,
                'shopify_UPS_Ground_with_Freight_Pricing_mark' => null,
                'shopify_UPS_SurePost_Bound_Printed_Matter_mark' => null,
            ),
            'label_as' => null,
            'services' => array(
                'contract' => array(
                    'shopify_UPS_SurePost_Media' => false,
                    'shopify_UPS_SurePost_EG_1LB' => false,
                    'shopify_UPS_SurePost_LT_1LB' => false,
                    'shopify_UPS_Ground_with_Freight_Pricing' => false,
                    'shopify_UPS_SurePost_Bound_Printed_Matter' => false,
                ),
                'domestic' => array(
                    'shopify_UPS_Ground' => true,
                    'shopify_UPS_2nd_Day_AM' => true,
                    'shopify_UPS_2nd_Day_PM' => true,
                    'shopify_UPS_3_Day_Select' => true,
                    'shopify_UPS_Next_Day_Air' => true,
                    'shopify_UPS_Next_Day_Early_AM' => true,
                    'shopify_UPS_Next_Day_Air_Saver' => true,
                ),
                'international' => array(
                    'ups_worldwide_saver' => true,
                    'ups_worldwide_express' => true,
                    'ups_standard_to_canada' => true,
                    'ups_worldwide_expedited' => true,
                    'ups_worldwide_express_plus' => true,
                ),
            ),
            'handling_fee' => null,
            'negotiated_rates' => 1,
            'quote_details' => 1,
            'contract_select_all' => false,
            'domestic_select_all' => true,
            'international_select_all' => true,
            'number_of_transit_days' => null,
            'show_delivery_estimate' => false,
            'weight_of_handling_unit' => null,
            'offer_lift_gate_delivery' => false,
            'air_hazardous_material_fee' => null,
            'only_quote_ground_hazardous' => false,
            'max_weight_per_handling_unit' => null,
            'ground_hazardous_material_fee' => null,
            'always_quote_lift_gate_delivery' => false,
            'ground_transit_time_restriction' => 1,
        )
        );
    }

}
