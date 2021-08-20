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
            'label_as' => 'Fedex',
            'show_delivery_estimate' => true,
            'fedex_select_all' => false,
            'fedex_freight_economy' => true,
            'fedex_freight_priority' => false,
            'delivery_estimate_options' => 3,
            'order_cut_off_time' => '',
            'fulfillment_offset_days' => '',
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
            'quote_details' => 1
        );
    }


}
