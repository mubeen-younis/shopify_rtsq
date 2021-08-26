<?php


namespace App\CustomClasses\FedexSmall;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

class FedexSmall extends CarrierProviders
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
            return FedexSmallTestConnection::testConnection($request);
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
        return FedexSmallCompileQuotes::getQuotesRequest($provSett, $objectData);
    }


    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return FedexSmallCompileResults::getRatesResponse($response, $providerId, $objectData);
    }


    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return FedexSmallCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }


    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return FedexSmallCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'show_delivery_estimate' => true,
            'handling_fee' => NULL,
            'quote_details' => 1,
            'services' =>
                array(
                    'domestic' =>
                        array(
                            'GROUND_HOME_DELIVERY' => true,
                            'HOME_DELIVERY_DATE_CERTAIN' => true,
                            'HOME_DELIVERY_EVENING' => true,
                            'HOME_DELIVERY_APPOINTMENT' => true,
                            'FEDEX_GROUND' => true,
                            'FEDEX_EXPRESS_SAVER' => true,
                            'FEDEX_2_DAY' => true,
                            'FEDEX_2_DAY_AM' => true,
                            'STANDARD_OVERNIGHT' => true,
                            'PRIORITY_OVERNIGHT' => true,
                            'FIRST_OVERNIGHT' => true,
                            'SMART_POST' => true,
                        ),
                    'one_rate' =>
                        array(
                            'FEDEX_EXPRESS_SAVER' => false,
                            'FEDEX_2_DAY' => false,
                            'FEDEX_2_DAY_AM' => false,
                            'STANDARD_OVERNIGHT' => false,
                            'PRIORITY_OVERNIGHT' => false,
                            'FIRST_OVERNIGHT' => false,
                        ),
                    'international' =>
                        array(
                            'INTERNATIONAL_DISTRIBUTION_FREIGHT' => true,
                            'INTERNATIONAL_ECONOMY' => true,
                            'INTERNATIONAL_ECONOMY_DISTRIBUTION' => true,
                            'INTERNATIONAL_ECONOMY_FREIGHT' => true,
                            'INTERNATIONAL_FIRST' => false,
                            'INTERNATIONAL_PRIORITY' => false,
                            'INTERNATIONAL_PRIORITY_DISTRIBUTION' => true,
                            'INTERNATIONAL_PRIORITY_FREIGHT' => false,
                            'PRIORITY_OVERNIGHT' => true,
                            'STANDARD_OVERNIGHT' => true,
                            'FEDEX_GROUND' => true,
                        ),
                ),
            'markups' =>
                array(
                    'GROUND_HOME_DELIVERY_mark' => NULL,
                    'HOME_DELIVERY_DATE_CERTAIN_mark' => NULL,
                    'HOME_DELIVERY_EVENING_mark' => NULL,
                    'HOME_DELIVERY_APPOINTMENT_mark' => NULL,
                    'FEDEX_GROUND_mark' => NULL,
                    'FEDEX_EXPRESS_SAVER_mark' => NULL,
                    'FEDEX_2_DAY_mark' => NULL,
                    'FEDEX_2_DAY_AM_mark' => NULL,
                    'STANDARD_OVERNIGHT_mark' => NULL,
                    'PRIORITY_OVERNIGHT_mark' => NULL,
                    'FIRST_OVERNIGHT_mark' => NULL,
                    'SMART_POST_mark' => NULL,
                    'INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_mark' => NULL,
                    'INTERNATIONAL_ECONOMY_INT_mark' => NULL,
                    'INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_mark' => NULL,
                    'INTERNATIONAL_ECONOMY_FREIGHT_INT_mark' => NULL,
                    'INTERNATIONAL_FIRST_INT_mark' => NULL,
                    'INTERNATIONAL_PRIORITY_INT_mark' => NULL,
                    'INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_mark' => NULL,
                    'INTERNATIONAL_PRIORITY_FREIGHT_INT_mark' => NULL,
                    'PRIORITY_OVERNIGHT_INT_mark' => NULL,
                    'STANDARD_OVERNIGHT_INT_mark' => NULL,
                    'FEDEX_GROUND_INT_mark' => NULL,
                    'GROUND_HOME_DELIVERY' => NULL,
                    'HOME_DELIVERY_DATE_CERTAIN' => NULL,
                ),
            'international_service_description' => NULL,
            'delivery_estimate_options' => 2,
            'order_cut_off_time' => NULL,
            'fulfillment_offset_days' => NULL,
            'all_week_days_select' => true,
            'week_days' =>
                array(
                    0 => 1,
                    1 => 2,
                    2 => 3,
                    3 => 4,
                    4 => 5,
                ),
            'number_of_transit_days' => NULL,
            'ground_transit_time_restriction' => 1,
            'only_quote_ground_hazardous' => false,
            'ground_hazardous_material_fee' => NULL,
            'air_hazardous_material_fee' => NULL,
            'negotiated_rates' => 1,
            'return_rates' => false,
            'economy_label' => NULL,
            'rating_method' => '1',
            'priority_label' => NULL,
            'account_discount' => 1,
            'fedex_select_all' => false,
            'hazardous_enabled' => false,
            'number_of_options' => '1',
            'domestic_select_all' => false,
            'one_rate_select_all' => false,
            'hold_at_terminal_price' => NULL,
            'always_lift_gate_pickup' => false,
            'international_select_all' => false,
            'incentive_discount_percentage' => NULL,

        );
    }


}
