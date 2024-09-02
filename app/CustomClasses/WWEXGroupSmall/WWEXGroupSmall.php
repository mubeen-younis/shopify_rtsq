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
        $connectionSettings = removeKeyValues($toRemoveKeys, (array) $request);
        $response = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        if (isset($response['data']['save']) && $response['data']['save'] == 1) {
            QuoteSettings::addOrUpdateQuoteSettings($response['data']['installed_provider_uuid'],
                self::defaultQuoteSettings());
        }
        return responseContent($response);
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
                        'shopify_wwex_GND_mark' => null,
                        'shopify_wwex_2DA_mark' => null,
                        'shopify_wwex_2DM' => null,
                        'shopify_wwex_1DP' => null,
                        'shopify_wwex_1DA_mark' => null,
                        'shopify_wwex_1DM_mark' => null,
                        'shopify_wwex_3DS_mark' => null,
                        //Internation services markup
                        'shopify_wwex_01_mark' => null,
                        'shopify_wwex_05_mark' => null,
                        'shopify_wwex_28_mark' => null,
                        'shopify_wwex_03_mark' => null,
                        'shopify_wwex_21_mark' => null,


                    ),
                'label_as' => null,

                'services' =>
                    array(
                        'domestic' =>
                            array(
                                'shopify_wwex_GND' => true,
                                'shopify_wwex_2DA' => true,
                                'shopify_wwex_2DM' => true,
                                'shopify_wwex_1DP' => true,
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
                'handling_fee' => null,
                'quote_details' => 1,
                'domestic_select_all' => true,
                'international_select_all' => true,
                'number_of_transit_days' => null,
                'show_delivery_estimate' => false,
                'weight_of_handling_unit' => null,
                'air_hazardous_material_fee' => null,
                'only_quote_ground_hazardous' => false,
                'ground_hazardous_material_fee' => null,
                'ground_transit_time_restriction' => 1,
            )
        );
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
        return WWEXGroupSmallCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * Return detail for order detail page
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return WWEXGroupSmallCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }


}
