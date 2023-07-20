<?php


namespace App\CustomClasses\RANDL;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use App\Models\Store;
use Illuminate\Support\Facades\URL;

class RANDL extends CarrierProviders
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
            return RANDLTestConnection::testConnection($request);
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

    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new FedexCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }


    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return FedexCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * @param $orderData
     * @param $extraParams
     * @return mixed
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return FedexCompileOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return mixed
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return FedexCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    /**
     * @return array
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => 'Fedex',
                'show_delivery_estimate' => true,
                'fedex_select_all' => false,
                'fedex_freight_economy' => true,
                'fedex_freight_priority' => false,
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'auto_detected_residential_addresses_Lfg' => false,
                'hold_at_terminal' => false,
                'hold_at_terminal_price' => '',
                'weight_of_handling_unit' => '',
                'max_weight_per_handling_unit' => '',
                'handling_fee' => '',
                'account_discount' => 1,
                'incentive_discount_percentage' => '',
                'quote_details' => 1,
            )
        );

    }

    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => 'Fedex',
                'show_delivery_estimate' => true,
                'fedex_select_all' => false,
                'fedex_freight_economy' => true,
                'fedex_freight_priority' => false,
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'auto_detected_residential_addresses_Lfg' => false,
                'hold_at_terminal' => false,
                'hold_at_terminal_price' => '',
                'weight_of_handling_unit' => '',
                'max_weight_per_handling_unit' => '',
                'handling_fee' => '',
                'account_discount' => 1,
                'incentive_discount_percentage' => '',
                'quote_details' => 1,
            )
        );

    }


}
