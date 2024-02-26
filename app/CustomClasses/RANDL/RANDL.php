<?php


namespace App\CustomClasses\RANDL;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\Fedex\FedexCompileOrderWidget;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use App\Models\Store;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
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

    /**
     * @param $provSett
     * @param $objectData
     * @return array
     */
    public static function getProviderQuoteRequest($provSett, $objectData)
    {
        return (new RANDLCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return RANDLCompileResults::getRatesResponse($response, $providerId, $objectData);
    }

    /**
     * @param $orderData
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return RANDLOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return RANDLOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    /**
     * @param $request
     * @return ResponseFactory|Response
     */
    public static function getAccountPallets($request)
    {
        $settings = InstalledProviders::getProviderConnSettings($request['uuid']);
        if (blank($settings)) {
            return responseContent(arrayOfResponse(true, ''));
        }
        $settings = (array)$settings;
        $settings['store_url'] = $request['store_url'] ?? "";
        $pallets = (new RANDLTestConnection())->getPalletsOfAccount($settings);
        return responseContent(arrayOfResponse(false, '', $pallets));
    }


    /**
     * @return array
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => '',
                'show_delivery_estimate' => true,
                'randl_select_all' => true,
                'randl_standard_service' => true,
                'randl_guaranteed_am' => true,
                'randl_guaranteed_pm' => true,
                'randl_hourly_window' => true,
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'auto_detected_residential_addresses_Lfg' => false,
                'inside_delivery_as_option' => false,
                'hold_at_terminal' => false,

                'randl_standard_service_htm' => false,
                'randl_standard_service_htm_label' => "",

                'randl_guaranteed_am_htm' => false,
                'randl_guaranteed_am_htm_label' => "",

                'randl_guaranteed_pm_htm' => false,
                'randl_guaranteed_pm_htm_label' => "",

                'randl_hourly_window_htm' => false,
                'randl_hourly_window_htm_label' => "",


                'hold_at_terminal_price' => '',
                'weight_of_handling_unit' => '',
                'max_weight_per_handling_unit' => '',
                'handling_fee' => '',
                'selected_pallet' => '',
                'max_weight_per_pallet' => '',
                'weight_threshold_limit' => '150',
                'quote_details' => 1,
            )
        );

    }


}
