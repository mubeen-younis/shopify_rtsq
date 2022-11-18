<?php


namespace App\CustomClasses\TmsLogistics;

use App\Constants\Constant;
use App\CustomClasses\CarrierProviders;
use App\Models\InstalledProviderCarrier;
use App\Models\InstalledProviders;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

class TmsLogistics extends CarrierProviders
{
    /**
     * @param $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveConnectionSettings($request)
    {
        if (isset($request['testType']) && $request['testType'] == Constant::TEST_TYPE) {
            return TmsLogTestConnection::testConnection($request);
        }
        // Removing Extra data from request
        $toRemoveKeys = removeCommonKeys();
        $connectionSettings = removeKeyValues($toRemoveKeys, (array)$request);
        $response = $instResponse = InstalledProviders::addOrUpdateProviderAndConSett($request, $connectionSettings);
        // For Getting Carriers On Saving Connection Settings
        // $instResponse['data']['save'] == 1 means first time adding provider
        if ($instResponse['error'] == false && (isset($instResponse['data']['save']) && $instResponse['data']['save'] == 1)) {
            $installedProvId = $instResponse['data']['installed_provider_id'] ?? null;
            QuoteSettings::addOrUpdateQuoteSettings($instResponse['data']['installed_provider_uuid'], self::defaultQuoteSettings());
            $getAccountCarriers = TmsLogisticsGetCarriers::getCarriers($request);
            Log::info('Tms Carriers ' . jsonEncode($getAccountCarriers));
            if ($getAccountCarriers['error'] == true || blank($installedProvId)) {
                return responseContent($response);
            }
            $accountCarriers = $getAccountCarriers['data']['providerResp']['data'] ?? [];
            if (!blank($accountCarriers)) {
                self::saveAccountCarriers($accountCarriers, $installedProvId);
            }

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
        return (new TmsLogisticsCompileQuotes())->getQuotesRequest($provSett, $objectData);

    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array
     */
    public static function getProviderRatesResponse($response, $providerId, $objectData)
    {
        return TmsLogisticsCompileResults::getRatesResponse($response, $providerId, $objectData);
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
                    ->join('three_pl_carriers', 'three_pl_carriers.id', 'multi_carrier_providers.three_pl_carrier_id')
                    ->whereIn('three_pl_carriers.value', $accountCarriers)
                    ->where('providers.route', 'TmsLogistics')
                    ->select('multi_carrier_providers.id', 'three_pl_carriers.value')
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

    public static function getProviderOrderWidgetData($orderData, $extraParams = [])
    {
        return TmsLogisticsCompileOrderWidget::formatOrderWidgetNotes($orderData,$extraParams);
    }


    public static function getProviderOrderDetails($shipments, $extraParams)
    {
        return TmsLogisticsCompileOrderWidget::formatOrderDetail($shipments, $extraParams);

    }

    public static function defaultQuoteSettings()
    {
        return array(
            'label_as' => 'Tms Logistics',
            //'show_delivery_estimate' => true,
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
