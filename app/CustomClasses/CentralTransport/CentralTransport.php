<?php


namespace App\CustomClasses\CentralTransport;


use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\CustomClasses\Fedex\FedexCompileOrderWidget;
use App\CustomClasses\Polaris\PolarisCompileQuotes;
use App\CustomClasses\Polaris\PolarisCompileResults;
use App\CustomClasses\Polaris\PolarisOrderWidget;
use App\CustomClasses\Polaris\PolarisTestConnection;
use App\CustomClasses\RANDL\RANDLCompileQuotes;
use App\CustomClasses\RANDL\RANDLCompileResults;
use App\CustomClasses\RANDL\RANDLOrderWidget;
use App\CustomClasses\RANDL\RANDLTestConnection;
use App\Models\InstalledProviders;
use App\Models\QuoteSettings;
use App\Models\Store;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;

class CentralTransport extends CarrierProviders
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
            return CentralTransportConnection::testConnection($request);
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
        return (new CentralTransportCompileQuotes())->getQuotesRequest($provSett, $objectData);
    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return CentralTransportCompileResults::getRatesResponse($response, $providerId, $objectData);
    }


    /**
     * @param $orderData
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return PolarisOrderWidget::formatOrderWidgetNotes($orderData, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return PolarisOrderWidget::formatOrderDetail($shipments, $extraParams);

    }


    /**
     * @return array
     */
    public static function defaultQuoteSettings()
    {
        return array_merge(self::getProvidersCommonQuoteSettings(),
            array(
                'label_as' => 'Central Transport',
                'show_delivery_estimate' => true,
                'always_quote_lift_gate_delivery' => false,
                'offer_lift_gate_delivery' => false,
                'auto_detected_residential_addresses_Lfg' => false,
                'inside_delivery_as_option' => false,
                'weight_of_handling_unit' => '',
                'max_weight_per_handling_unit' => '',
                'handling_fee' => '',
                'weight_threshold_limit'=>'150',
                'quote_details' => 1,
            )
        );

    }


}
