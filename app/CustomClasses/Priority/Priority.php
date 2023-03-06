<?php

namespace App\CustomClasses\Priority;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

/**
 * @author
 */
class Priority extends CarrierProviders
{
    /**
     * It takes a request, removes some keys from it, then adds or updates the provider and connection settings
     *
     * @param request
     *
     * @return The responseContent function is being called.
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return PriorityTestConnection::testConnection($request);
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

    /**
     * This funciton returns the provider quotes request for WS
     *
     * @param provSett
     * @param objectData
     *
     * @return The return value is an object of type PriorityCompileQuotes.
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new PriorityCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }

    /**
     * This function calls the function to get compiled quotes response
     *
     * @param response The response from the API call
     * @param providerId The ID of the provider you want to use.
     * @param objectData
     *
     * @return The return value is an array of compiled response.
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return PriorityCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * It takes an array of order data, and returns the order widget data.
     *
     * @param orderData This is the order data that is passed to the widget.
     * @param extraParams
     *
     * @return The return value is an array of data.
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return PriorityCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * It takes an array of shipments and an array of extra parameters and returns an array of
     * shipments.
     *
     * @param shipments This is an array of shipment objects.
     * @param extraParams
     *
     * @return The return value is an array of the order details
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return PriorityCompileOrderWidget::formatOrderDetail($shipments, $extraParams);
    }

    /**
     * It returns an array of default quote settings.
     *
     * @return An array of values.
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => '',
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'auto_detected_residential_addresses_Lfg' => false,
                'weight_of_handling_unit' => '',
                'max_weight_per_handling_unit' => '',
                'rating_method' => 1,
                'number_of_options' => '',
                'handling_fee' => '',
                'quote_details' => 1,
            )
        );
    }

}
