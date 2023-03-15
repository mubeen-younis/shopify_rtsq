<?php

namespace App\CustomClasses\FreightQuoteChr;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;

class FreightQuoteChr extends CarrierProviders
{
    /**
     * It tests and saves the connection settings and quote settings for the FreightQuote CHR provider.
     *
     * @param request
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return FreightQuoteChrTestConnection::testConnection($request);
        }

        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array) $request);
        $response = $instResponse = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);

        if ($instResponse['error'] == false && (isset($instResponse['data']['save']) && $instResponse['data']['save'] == 1)) {
            QuoteSettings::addOrUpdateQuoteSettings($instResponse['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }

        return responseContent($response);
    }

    /**
     * This function is used to compile the data needed to send to the freight quote provider.
     *
     * @param provSett
     * @param objectData
     *
     * @return The return is a class object.
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new FreightQuoteChrCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }

    /**
     * This function takes a response from a provider, and returns a response that is formatted to be used by the FreightQuote API.
     *
     * @param response The response from the API call
     * @param providerId The provider ID of the provider you want to get rates for.
     * @param objectData
     *
     * @return The return value is an array of objects.
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return FreightQuoteChrCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * It formats the order widget notes.
     *
     * @param orderData This is the order data that is passed to the widget.
     * @param extraParams
     *
     * @return The return value is an array of data that is used to populate the order widget.
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return FreightQuoteChrCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * It returns the formatted order details.
     *
     * @param shipments This is an array of shipment objects.  Each shipment object has the following
     * properties:
     * @param extraParams
     *
     * @return The return value is an array of arrays.
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return FreightQuoteChrCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    /**
     * It returns an array of default settings for the shipping provider
     *
     * @return An array of values.
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => '',
                'truckload_option' => 'VAN',
                'truckload_label_as' => '',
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
