<?php

namespace App\CustomClasses\QuickTransfer;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use Illuminate\Contracts\Routing\ResponseFactory;

class QuickTransfer extends CarrierProviders
{

    /**
     * @param $request
     * @return ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return QuickTransferTestConnection::testConnection($request);
        }

        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = $instResponse = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);

        if ($instResponse['error'] == false && (isset($instResponse['data']['save']) && $instResponse['data']['save'] == 1)) {
            QuoteSettings::addOrUpdateQuoteSettings($instResponse['data']['installed_provider_uuid'], self::defaultQuoteSettings());
        }

        return responseContent($response);
    }


    /**
     * @param $provSett
     * @param $objectData
     * @return array
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new QuickTransferCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return QuickTransferCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * @param $orderData
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return QuickTransferCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }


    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return QuickTransferCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }


    /**
     * @return array
     */
    public static function defaultQuoteSettings(): array
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => '',
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'always_quote_limited_access_delivery' => false,
                'offer_limited_access_delivery' => false,
                'limited_access_delivery_fee' => "",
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
