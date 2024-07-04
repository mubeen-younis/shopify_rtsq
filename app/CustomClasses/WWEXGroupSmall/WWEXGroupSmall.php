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
        return WWEXGroupSmallCompileQuotes::getQuotesRequest($provSett, $objectData);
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
        return WWEXGroupSmallCompileResults::getRatesResponse($response, $providerId, $objectData);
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
                        //Domestic services markup
                        'shopify_wwex_GND_mark' => NULL,
                        'shopify_wwex_2DA_mark' => NULL,
                        'shopify_wwex_2DM' => NULL,
                        'shopify_wwex_1DP' => NULL,
                        'shopify_wwex_1DA_mark' => NULL,
                        'shopify_wwex_1DM_mark' => NULL,
                        'shopify_wwex_3DS_mark' => NULL,
                        //Internation services markup
                        'shopify_wwex_01_mark' => NULL,
                        'shopify_wwex_05_mark' => NULL,
                        'shopify_wwex_28_mark' => NULL,
                        'shopify_wwex_03_mark' => NULL,
                        'shopify_wwex_21_mark' => NULL,


                    ),
                'label_as' => NULL,

                'services' =>
                    array(
                        'domestic' =>
                            array(
                                'shopify_wwex_GND' => true,
                                'shopify_wwex_2DA' => true,
                                'shopify_wwex_2DM' => true, //TODO:Need to change
                                'shopify_wwex_1DP' => true, //TODO:Need to change
                                'shopify_wwex_1DA' => true,
                                'shopify_wwex_1DM' => true,
                                'shopify_wwex_3DS' => true,
                            ),
                        'international' =>
                            array(
                                'shopify_wwex_01' => true,
                                'shopify_wwex_05' => true,
                                'shopify_wwex_28' => true,
                                'shopify_wwex_03' => true,
                                'shopify_wwex_21' => true,
                            ),
                    ),
                'handling_fee' => NULL,
                'quote_details' => 1,
                'domestic_select_all' => true,
                'international_select_all' => true,
                'number_of_transit_days' => NULL,
                'show_delivery_estimate' => false,
                'weight_of_handling_unit' => NULL,
                'air_hazardous_material_fee' => NULL,
                'only_quote_ground_hazardous' => false,
                'ground_hazardous_material_fee' => NULL,
                'ground_transit_time_restriction' => 1,
            )
        );
    }


}
