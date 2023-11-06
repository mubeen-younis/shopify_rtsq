<?php


namespace App\CustomClasses\FedexCHR;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;

use App\CustomClasses\UPSShipEngine\UPSShipEngineCompileOrderWidget;
use App\CustomClasses\UPSShipEngine\UPSShipEngineCompileQuotes;
use App\CustomClasses\UPSShipEngine\UPSShipEngineCompileResults;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class FedexCHR extends CarrierProviders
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
            return FedexCHRTestConnection::testConnection($request);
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
        return FedexCHRCompileQuotes::getQuotesRequest($provSett, $objectData);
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
        return FedexCHRCompileResults::getRatesResponse($response, $providerId, $objectData);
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

    public static function defaultQuoteSettings()
    {

        return array_merge(self::getProvidersCommonQuoteSettings(), array(
                'markups' =>
                    array(
                        'shopify_fedex_chr_ground_mark' => NULL,
                        'shopify_fedex_chr_ground_home_delivery_mark' => NULL,
                        'shopify_fedex_chr_first_overnight_mark' => NULL,
                        'shopify_fedex_chr_priority_overnight_mark' => NULL,
                        'shopify_fedex_chr_standard_overnight_mark' => NULL,
                        'shopify_fedex_chr_express_saver_mark' => NULL,
                        'shopify_fedex_chr_2_day_am_mark' => NULL,
                        'shopify_fedex_chr_2_day_mark' => NULL,
                        'shopify_fedex_chr_international_first_mark' => NULL,
                        'shopify_fedex_chr_international_priority_express_mark' => NULL,
                        'shopify_fedex_chr_international_priority_mark' => NULL,
                        'shopify_fedex_chr_international_economy_mark' => NULL,
                        'shopify_fedex_chr_international_ground_mark' => NULL,

                    ),
                'label_as' => NULL,

                'services' =>
                    array(
                        'domestic' =>
                            array(
                                'shopify_fedex_chr_ground' => true,
                                'shopify_fedex_chr_ground_home_delivery' => true,
                                'shopify_fedex_chr_first_overnight' => true,
                                'shopify_fedex_chr_priority_overnight' => true,
                                'shopify_fedex_chr_standard_overnight' => true,
                                'shopify_fedex_chr_express_saver' => true,
                                'shopify_fedex_chr_2_day_am' => true,
                                'shopify_fedex_chr_2_day' => true,

                            ),
                        'international' =>
                            array(
                                'shopify_fedex_chr_international_first' => true,
                                'shopify_fedex_chr_international_priority_express' => true,
                                'shopify_fedex_chr_international_priority' => true,
                                'shopify_fedex_chr_international_economy' => true,
                                'shopify_fedex_chr_international_ground' => true,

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
