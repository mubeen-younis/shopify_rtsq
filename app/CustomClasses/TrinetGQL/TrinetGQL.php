<?php

namespace App\CustomClasses\TrinetGQL;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class TrinetGQL extends CarrierProviders
{

    public function __construct()
    {
        parent::__construct();

    }

   /**
    * It saves the connection settings for the TrinetGQL provider
    * 
    * @param request 
    * 
    * @return The responseContent function is being called.
    */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return TrinetGQLTestConnection::testConnection($request);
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
     * It returns a string.
     * 
     * @param provSett 
     * @param objectData 
     * 
     * @return The return value is a string.
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return TrinetGQLCompileQuotes::getQuotesRequest($provSett, $objectData);
    }

    /**
     * This function takes a response from a provider, and returns a response that is formatted for the TrinetGQL API.
     * 
     * @param response The response from the API call
     * @param providerId The provider ID of the provider you are using.
     * @param objectData This is the object that is being passed to the API.
     * 
     * @return The response from the GraphQL query.
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return TrinetGQLCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * It takes an array of order data and returns an array of order data.
     * 
     * @param orderData This is the order data that is returned from the API.
     * @param extraParams 
     * 
     * @return The return value is an array of objects.
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return TrinetGQLCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * It takes an array of shipments and an array of extra parameters and returns an array of formatted order details.
     * 
     * @param shipments This is an array of shipment objects.
     * @param extraParams 
     * 
     * @return The return value is an array of objects.
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return TrinetGQLCompileOrderWidget::formatOrderDetail($shipments, $extraParams);
    }

    /**
     * It returns an array of default settings for the shipping module.
     * 
     * @return An array of settings.
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(
            self::getProvidersCommonQuoteSettings(),
            array(
                'handling_fee' => null,
                'quote_details' => 1,
                'services' => array(
                    'fedex' => array(
                        'FEDEX_GROUND' => true,
                        'GROUND_HOME_DELIVERY' => true,
                        'FIRST_OVERNIGHT' => true,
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
            )
        );
    }

}
