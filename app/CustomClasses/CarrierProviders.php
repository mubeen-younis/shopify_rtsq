<?php

namespace App\CustomClasses;


use App\Http\Traits\ProvidersHelperTrait;
use App\Http\Traits\QuoteSettingTrait;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CarrierProviders
{
    use QuoteSettingTrait, ProvidersHelperTrait;


    /**
     * CarrierProviders constructor.
     */
    public function __construct()
    {

    }

    /**
     * Will get Quotes From WS and group response by providers
     * @param $provRequestArray
     * @return array
     */
    public static function getQuotesFromWs($provRequestArray)
    {
        $curlResp = self::providersCurl($provRequestArray);
        $groupedResp = self::groupResponseByProvider($curlResp);
        return $groupedResp;
    }

    /**
     * Will Sum up small and ltl shipment rates
     * @param $provRequestArray
     * @return array
     */
    public static function getCheapestFromSMallAndLtlShipment($ratesResponse)
    {
        $combinedRates = [];
        $multiInstalledProviderDetails = [];
        $ratesResponse = collect($ratesResponse);
        $smallCarriersRatesResponse = $ratesResponse->where('shipment_type', 'small')->values()->all();
        $ltlCarriersRatesResponse = $ratesResponse->where('shipment_type', 'ltl')->values()->all();
        if (blank($smallCarriersRatesResponse) || blank($ltlCarriersRatesResponse)) {
            Log::info('Order is of both ltl and small shipment : but one of shipment type didnt returned results : Small Results' . jsonEncode($smallCarriersRatesResponse) .
                '   Ltl Results : ' . jsonEncode($ltlCarriersRatesResponse));
            return [];
        }
        $smallCheapestRate = collect($smallCarriersRatesResponse);
        $smallCheapestRate = $smallCheapestRate->where('total_price', $smallCheapestRate->min('total_price'))->first();

        // This is for the case of being ltl and small shipment in same order
        $multiInstalledProviderDetails[$smallCheapestRate['provider_id']] = $smallCheapestRate['order_widget_details'];
        $combinedRates[] = $smallCheapestRate;

        $ltlCheapestRate = collect($ltlCarriersRatesResponse);
        $ltlCheapestRate = $ltlCheapestRate->where('total_price', $ltlCheapestRate->min('total_price'))->first();
        $multiInstalledProviderDetails[$ltlCheapestRate['provider_id']] = $ltlCheapestRate['order_widget_details'];
        $combinedRates[] = $ltlCheapestRate;

        $shipmentsSum = collect($combinedRates)->sum('total_price');
        $currency = $combinedRates[0]['currency'] ?? 'USD';
        $orderWidgetDet = call_user_func_array('array_merge', array_column($combinedRates, 'order_widget_details'));
        $multiResp['multi'] = shopifyServicesArray('Freight', $shipmentsSum, $currency, '', false);
        $multiResp['multi']['accessorials'] = [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDet;
        // This is for the case of being ltl and small shipment in same order
        $multiResp['multi']['order_widget_details']['multi_provider_order_widget'] = $multiInstalledProviderDetails;
        Log::info('Order is of multi type shipment');
        return array_values($multiResp);
    }


}
