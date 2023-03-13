<?php

namespace App\CustomClasses\FreightQuoteChr;

use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FreightQuoteChrCompileResults extends FreightQuoteChr
{
    public $rates;
    public $lfgAsOptionEnable;
    public $isMultiShipment;
    public $priceDetails;
    public $quoteSettings;
    public $isResidential;
    public $currency;
    public $orderWidgetDetails;
    /**
     * @var false
     */
    public $isAutoResidential;
    /**
     * @var bool
     */
    public $isAlwaysLfg;
    /**
     * @var bool
     */
    public $isLfgResidential;

    public $enabledCarriers;
    public $cheapestRateFromShipment;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];
        $this->enabledCarriers = [];
        $this->cheapestRateFromShipment = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception$exception) {
            Log::info('Exception on compiling Freight Quote Rates ' . jsonEncode($exception->getTraceAsString()));

            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();

        if (blank($quoteSettings)) {
            return [];
        }

        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);
        $this->enabledCarriers = $this->getEnabledCarriers($providerId);
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;
        $this->isAlwaysLfg = ($this->quoteSettings['always_quote_lift_gate_delivery']) ?
        true : false;
        $this->isLfgResidential = ($this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = ($this->quoteSettings['offer_lift_gate_delivery']) ? true : false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }

        foreach ($originsRatesresponse as $locId => $chrCarrierRates) {

            $chrCarrierRates = jsonDecode($chrCarrierRates);
            Log::info('FreightQuote Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($chrCarrierRates));

            if (self::isErrorExists($chrCarrierRates)) {
                return [];
            }

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $serviceArr = [];
            $ratesResponse = optional($chrCarrierRates)->q ?? null;
            $truckloadRatesResponse = optional($chrCarrierRates)->Truckload ?? null;

            if (isset($truckloadRatesResponse->severity) && $truckloadRatesResponse->severity === 'ERROR') {
                $truckloadRatesResponse = [];
            }

            $ratesResponse = array_merge($ratesResponse, $truckloadRatesResponse);

            if (blank($ratesResponse)) {
                return [];
            }

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);

            if (!blank($serviceArr)) {
                $serviceArr = $this->applyRatingMethods($serviceArr, $locId);
                $this->setCheapestForMultiShipment($locId, $serviceArr);
            } else {
                $serviceArr = [];
            }

            $groups[$locId] = $serviceArr;
        }

        if (blank($serviceArr)) {
            return [];
        }

        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = $this->singleShipmentRates($serviceArr);
        }

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl', $this->isMultiShipment);

        return $this->rates;
    }

    public function getEnabledCarriers($providerId)
    {
        $enabledCarriersJson = InstalledProviderCarrier::getInstCarriersFromInstProviderId($providerId);

        if (blank($enabledCarriersJson)) {
            return [];
        }

        $enabledCarriersId = collect(jsonDecode($enabledCarriersJson, true))->pluck('id')->toArray();
        $enabledCarrierDetail = MultiCarrierProvider::getCarrierDetails($enabledCarriersId);
        $enabledCarriersScac = collect($enabledCarrierDetail)->pluck('scac')->toArray();
        $enabledCarriersScac = array_map('nestedLowercase', $enabledCarriersScac);

        return array_flip($enabledCarriersScac);
    }

    public function getRatesServiceArray($freightQuoteRatesResponse, $locId, $originAndItems)
    {
        $servicesWithLevel = [];

        foreach ($freightQuoteRatesResponse as $ratesResponse) {

            if ($this->skipService($ratesResponse)) {
                continue;
            }

            $this->priceDetails = [];
            $responsePrice = $ratesResponse->totalNetCharge ?? 0;
            $serviceLevel = "Standard";
            $this->priceDetails['total_price'] = $responsePrice;

            if ($this->lfgAsOptionEnable) {
                $this->getLiftgatePrice($ratesResponse->surcharges);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
            }

            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = $ratesResponse->serviceDesc ? $ratesResponse->serviceDesc : 'Freight ';
            $serviceArr['normal'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price_without_liftgate'], $serviceLevel, $this->currency);
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';

            $serviceArr['normal']['service_name'] = $this->isAutoResidential ?
            $serviceArr['normal']['service_name'] . $suffix :
            $serviceArr['normal']['service_name'];
            $serviceArr['normal']['description'] = $this->isAutoResidential ?
            ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';

            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            $serviceArr['normal']['scac'] = strtolower($ratesResponse->serviceType);
            $serviceArr['normal']['quote_id'] = $ratesResponse->quoteId;
            $serviceArr['normal']['transit'] = $this->isAutoResidential ? $transit . $suffix : $transit;

            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
            $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];

            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price'], $serviceLevel, $this->currency);
                $serviceArr['liftgate']['service_name'] = $this->isAutoResidential ? $serviceArr['liftgate']['service_name'] . ' (R|L)' : $serviceArr['liftgate']['service_name'] . ' (L)';
                $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $serviceArr['liftgate']['scac'] = strtolower($ratesResponse->serviceType);
                $serviceArr['liftgate']['quote_id'] = $ratesResponse->quoteId;
                $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $transit . ' (R|L)' : $transit . ' (L)';

                // For Order Widget
                $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
                $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
                $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
            }

            $servicesWithLevel[$serviceLevel][] = $serviceArr;
        }

        return $servicesWithLevel;
    }

    public function skipService($service)
    {
        if (!isset($this->enabledCarriers[strtolower($service->serviceType)])) {
            return true;
        }

        return false;
    }

    public function getAccessorials()
    {
        $accessorialsArray = [];

        if ($this->isResidential) {
            $accessorialsArray[] = 'R';
        }

        if ($this->isAlwaysLfg || $this->isLfgResidential) {
            $accessorialsArray[] = 'L';
        }

        return $accessorialsArray;
    }

    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessorType => $accessorValue) {
            if ($accessorType == 'liftgateFee') {
                $this->priceDetails['liftgate'] = $accessorValue;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
            }
        }
    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") {
            Log::info('FreightQuote Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }

        return false;
    }

    public function getShopifyServiceArr($label, $transit, $price, $scac, $locId, $originAndItems, $rateType)
    {
        $serviceArr[$rateType] = $this->getServiceArray3pl($label, $transit, $price, '', $this->currency);

        if ($rateType == 'normal') {
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ?
            $serviceArr[$rateType]['service_name'] . $suffix :
            $serviceArr[$rateType]['service_name'];
            $serviceArr[$rateType]['accessorials'] = $this->getAccessorials();
            $serviceArr[$rateType]['description'] = $this->isAutoResidential ?

            ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
        } elseif ($rateType == 'liftgate') {
            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ? $serviceArr[$rateType]['service_name'] . ' (R|L)' : $serviceArr[$rateType]['service_name'] . ' (L)';
            $serviceArr[$rateType]['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $serviceArr[$rateType]['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
        }

        if (!empty($scac)) {
            $serviceArr[$rateType]['scac'] = $scac;
        }

        // For Order Widget
        $ordWidget['order_widget_details'][$locId] = $originAndItems;
        $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$rateType];
        $serviceArr[$rateType]['order_widget_details'] = $ordWidget['order_widget_details'];

        return $serviceArr[$rateType];
    }

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);

        return $services->values()->all();
    }

    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;

        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days);
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));

        return $sum->sum($toSumColumn);
    }

    public function getServiceLevelString($serviceLevel)
    {
        return Str::contains($serviceLevel, 'Guaranteed') ? 'Guaranteed' : ucfirst($serviceLevel);
    }

}
