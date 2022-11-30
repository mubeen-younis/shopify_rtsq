<?php


namespace App\CustomClasses\Tql;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviderCarrier;
use App\Models\InstalledProviders;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;

class Tql extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return TqlTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = $instResponse = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        // For Getting Carriers On Saving Connection Settings
        // $instResponse['data']['save'] == 1 means first time adding provider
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
        return (new TqlCompileQuotes())->getQuotesRequest($provSett, $objectData);

    }


    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return TqlCompileResults::getRatesResponse($response, $providerId, $objectData);
    }


    /**
     * @param $accountCarriers
     * @param $installedProvId
     */
    public static function saveAccountCarriers($accountCarriers, $installedProvId)
    {
        if (!blank($accountCarriers)) {
            $accountCarriers = optional(collect($accountCarriers)->pluck('id'))->toArray($accountCarriers);
            if (!blank($accountCarriers)) {
                $multiProvCarr = MultiCarrierProvider::join('providers', 'providers.id', 'multi_carrier_providers.provider_id')
                    ->whereIn('multi_carrier_providers.value', $accountCarriers)
                    ->where('providers.route', 'TmsLogistics')
                    ->select('multi_carrier_providers.id', 'multi_carrier_providers.value')
                    ->get();
                $toSaveCarr = [];
                foreach ($multiProvCarr as $value) {
                    if (in_array($value->value, $accountCarriers)) {
                        $toSaveCarr[] = ['id' => $value->id, 'value' => $value->value];
                    }
                }
                if (!blank($toSaveCarr)) {
                    InstalledProviderCarrier::addOrUpdateData($toSaveCarr, $installedProvId);
                }
            }
        }
    }


    /**
     * @param $orderData
     * @param array $extraParams
     * @return array
     */
    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return TqlCompileOrderWidget::formatOrderWidgetNotes($orderData,$extraParams);
    }


    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return TqlCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }


    /**
     * @return array
     */
    public static function defaultQuoteSettings()
    {
        return array(
            'label_as' => 'Tql Freight',
            'delivery_estimate_options' => 2,
            'order_cut_off_time' => '',
            'fulfillment_offset_days' => '',
            'all_week_days_select' => true,
            'week_days' => [1, 2, 3, 4, 5],
            'always_quote_lift_gate_delivery' => false,
            'offer_lift_gate_delivery' => false,
            'auto_detected_residential_addresses_Lfg' => false,
            'weight_of_handling_unit' => '',
            'max_weight_per_handling_unit' => '',
            'rating_method' => 1,
            'number_of_options' => '',
            'handling_fee' => '',
            'quote_details' => 1
        );
    }

}
