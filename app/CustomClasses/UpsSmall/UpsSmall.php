<?php


namespace App\CustomClasses\UpsSmall;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

class UpsSmall extends CarrierProviders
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
            return UpsSmallTestConnection::testConnection($request);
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

// You Can Override if you want to do customization in quote settings
    /*  public static function saveQuoteSettings($params)
      {
          dd(29);
      }*/

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return UpsSmallCompileQuotes::getQuotesRequest($provSett, $objectData);
    }


    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return UpsSmallCompileResults::getRatesResponse($response, $providerId, $objectData);
    }


    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return UpsSmallCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }


    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return UpsSmallCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array (
            'markups' =>
                array (
                    'shopify_UPS_Ground_mark' => NULL,
                    'shopify_UPS_2nd_Day_AM_mark' => NULL,
                    'shopify_UPS_2nd_Day_PM_mark' => NULL,
                    'shopify_UPS_3_Day_Select_mark' => NULL,
                    'shopify_UPS_Next_Day_Air_mark' => NULL,
                    'shopify_UPS_SurePost_Media_mark' => NULL,
                    'shopify_UPS_SurePost_EG_1LB_mark' => NULL,
                    'shopify_UPS_SurePost_LT_1LB_mark' => NULL,
                    'shopify_UPS_worldwide_saver_mark' => NULL,
                    'shopify_UPS_worldwide_express_mar' => NULL,
                    'shopify_UPS_Next_Day_Early_AM_mark' => NULL,
                    'shopify_UPS_Next_Day_Air_Saver_mark' => NULL,
                    'shopify_UPS_standard_to_canada_mark' => NULL,
                    'shopify_UPS_worldwide_expedited_mark' => NULL,
                    'shopify_UPS_worldwide_express_plus_mark' => NULL,
                    'shopify_UPS_Ground_with_Freight_Pricing_mark' => NULL,
                    'shopify_UPS_SurePost_Bound_Printed_Matter_mark' => NULL,
                ),
            'label_as' => NULL,
            'services' =>
                array (
                    'contract' =>
                        array (
                            'shopify_UPS_SurePost_Media' => false,
                            'shopify_UPS_SurePost_EG_1LB' => false,
                            'shopify_UPS_SurePost_LT_1LB' => false,
                            'shopify_UPS_Ground_with_Freight_Pricing' => false,
                            'shopify_UPS_SurePost_Bound_Printed_Matter' => false,
                        ),
                    'domestic' =>
                        array (
                            'shopify_UPS_Ground' => false,
                            'shopify_UPS_2nd_Day_AM' => false,
                            'shopify_UPS_2nd_Day_PM' => false,
                            'shopify_UPS_3_Day_Select' => false,
                            'shopify_UPS_Next_Day_Air' => false,
                            'shopify_UPS_Next_Day_Early_AM' => false,
                            'shopify_UPS_Next_Day_Air_Saver' => false,
                        ),
                    'international' =>
                        array (
                            'ups_worldwide_saver' => false,
                            'ups_worldwide_express' => false,
                            'ups_standard_to_canada' => false,
                            'ups_worldwide_expedited' => false,
                            'ups_worldwide_express_plus' => false,
                        ),
                ),
            'week_days' =>
                array (
                    0 => 1,
                    1 => 2,
                    2 => 3,
                    3 => 4,
                    4 => 5,
                ),
            'handling_fee' => NULL,
            'quote_details' => 1,
            'negotiated_rates' => 1,
            'order_cut_off_time' => NULL,
            'contract_select_all' => true,
            'domestic_select_all' => true,
            'all_week_days_select' => true,
            'number_of_transit_days' => NULL,
            'show_delivery_estimate' => false,
            'fulfillment_offset_days' => NULL,
            'weight_of_handling_unit' => NULL,
            'international_select_all' => true,
            'offer_lift_gate_delivery' => false,
            'delivery_estimate_options' => 1,
            'air_hazardous_material_fee' => NULL,
            'only_quote_ground_hazardous' => false,
            'max_weight_per_handling_unit' => NULL,
            'ground_hazardous_material_fee' => NULL,
            'always_quote_lift_gate_delivery' => false,
            'ground_transit_time_restriction' => 1,
        );
    }


}
