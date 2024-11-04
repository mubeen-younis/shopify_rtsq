<?php


namespace App\CustomClasses\TmsLogistics;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TmsLogisticsCompileResults extends TmsLogistics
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

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Gc Rates ' . jsonEncode($exception->getTrace()));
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

        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;
        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'];

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesresponse as $locId => $tmsCarrierRates) {

            $tmsCarrierRates = jsonDecode($tmsCarrierRates);
            Log::info('Tms Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($tmsCarrierRates));
            if (self::isErrorExists($tmsCarrierRates)) {
                return [];
            }
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $serviceArr = [];
            $tmsCarrierRates = collect($tmsCarrierRates)->except(['residentialStatus', 'liftGateStatus', 'debug']);

            foreach ($tmsCarrierRates as $carrierId => $ratesResponse) {
                if (self::isErrorExists($ratesResponse) || blank($ratesResponse)) {
                    continue;
                }
                $serviceArr[$carrierId] = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);

            }
            if (blank($serviceArr)) {
                continue;
            }
            $serviceArr = $this->applyRatingMethods($serviceArr, $locId, $productMarkup);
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
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
            $this->isMultiShipment);

        return $this->rates;

    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->error) || (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR")) {
            Log::info('Tms Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }
        return false;
    }

    public function getRatesServiceArray($ratesResponse, $locId, $originAndItems)
    {
        $this->priceDetails = [];
        $serviceArr = [];
        $responsePrice = $ratesResponse->total_cost;

        $this->priceDetails['total_price'] = $responsePrice;

        if ($this->lfgAsOptionEnable) {
            $this->getLiftgatePrice($ratesResponse->accessorials);
        } else {
            // If there is no liftgate option enabled then actual price is without liftgate price
            $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
        }
        $transit = $this->getDeliveryEstimates($ratesResponse);
        $label = $ratesResponse->carrier_name ? $ratesResponse->carrier_name . ' ' : 'Freight ';
        $serviceArr['normal'] = $this->getServiceArray3pl($label, $transit,
            $this->priceDetails['total_price_without_liftgate'], 'nrm', $this->currency);
        $suffix = $this->isAutoResidential ? $this->isLfgResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::R_SUFFIX : '';
        $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
        $serviceArr['normal']['suffix'] = $suffix;

        $serviceArr['normal']['description'] = $this->isAutoResidential ?
            $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
        $serviceArr['normal']['accessorials'] = $this->getAccessorials();
        $serviceArr['normal']['scac'] = $ratesResponse->carrier_scac;
        $serviceArr['normal']['transit'] = $this->isAutoResidential ? $transit . $suffix : $transit;
        // For Order Widget
        $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
        $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
        $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];

        if ($this->lfgAsOptionEnable) {
            $serviceArr['liftgate'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price'],
                'lfg', $this->currency);
            $suffix = $this->isAutoResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::L_SUFFIX;
            $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
            $serviceArr['liftgate']['suffix'] = $suffix;
            $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
            $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $serviceArr['liftgate']['scac'] = $ratesResponse->carrier_scac;
            $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $transit . ' (R|L)' : $transit . ' (L)';

            // For Order Widget
            $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
            $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
            /////
        }

        return $serviceArr;
    }

    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessor) {
            if ($accessor->accessorial_type == 'delivery_liftgate_service' && !empty($accessor->charge)) {
                $this->priceDetails['liftgate'] = $accessor->charge;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
            }
        }
    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->delivery_date ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days);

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

    public function applyRatingMethods($rates, $locId, $productMarkup = 0)
    {
        $applyRatMethRates = [];
        // 1 fpr cheapest, 2 for cheapest options , 3 for average
        switch ($this->quoteSettings['rating_method']) {
            case 1:
                $applyRatMethRates = $this->getCheapest($rates);
                break;
            case 2:
                $applyRatMethRates = $this->getCheapestOptions($rates);
                break;
            case 3:
                $applyRatMethRates = $this->getAverage($rates);
                break;
        }

        $applyRatMethRates = $this->addProductMarkup3pl($applyRatMethRates, $productMarkup, $locId);

        return $this->addHandlingAmount3pl($applyRatMethRates, $this->quoteSettings['handling_fee'] ?? 0, $locId);
    }

    public function getCheapest($rates)
    {
        $serviceArr = [];
        $normalArr = collect(array_column($rates, 'normal'));
        $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();
        //Setting the service name for displaying on checkout
        $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestNormalService['transit'];
        $cheapestNormalService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestNormalService['service_name'];
        $serviceArr['normal'][] = $cheapestNormalService;

        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            $cheapestLfgService = $liftgateArr->where('total_price', $liftgateArr->min('total_price'))->first();
            $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestLfgService['transit'];
            $cheapestLfgService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestLfgService['service_name'];
            $serviceArr['liftgate'][] = $cheapestLfgService;
        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest');

        return $serviceArr;
    }

    public function getCheapestOptions($rates)
    {
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
        $serviceArr = [];
        $normalArr = collect(array_column($rates, 'normal'));
        $sorted = $normalArr->sortBy('total_price');
        $serviceArr['normal'] = $sorted->take($numberOfOptions)->all();
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            $sorted = $liftgateArr->sortBy('total_price');
            $serviceArr['liftgate'] = $sorted->take($numberOfOptions)->all();
        }
        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest Options');
        return $serviceArr;
    }

    public function getAverage($rates)
    {
        $serviceArr = [];
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
        $normalArr = collect(array_column($rates, 'normal'));
        $label = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $this->quoteSettings['label_as'] : 'Freight';

        $sorted = $normalArr->sortBy('total_price');
        $optionsTaken = $sorted->take($numberOfOptions);

        $filteredNormalOdwServices = $optionsTaken->map(function ($item, $key) {
            return Arr::except($item, 'order_widget_details');
        });
        $normalAvgPrice = $optionsTaken->avg('total_price');


        $originAndItems = (head(data_get($normalArr, '*.order_widget_details')));
        $locId = key($originAndItems);
        unset($originAndItems[$locId]['service']);
        $originAndItems = reset($originAndItems);
        // Creating Normal Service Array
        $serviceArr['normal'][] = $this->getShopifyServiceArr($label, '', $normalAvgPrice, '', $locId, $originAndItems,
            'normal');
        //Adding the services used to calculate the average rate for odw
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services',
            array_values($filteredNormalOdwServices->all()));
        // Creating Liftgate Service Array
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            $sorted = $liftgateArr->sortBy('total_price');
            $optionsTaken = $sorted->take($numberOfOptions);
            $liftgateAvgPrice = $optionsTaken->avg('total_price');

            $filteredLfgOdwServices = $optionsTaken->map(function ($item, $key) {
                return Arr::except($item, 'order_widget_details');
            });
            $serviceArr['liftgate'][] = $this->getShopifyServiceArr($label, '', $liftgateAvgPrice, '', $locId,
                $originAndItems, 'liftgate');
            data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services',
                array_values($filteredLfgOdwServices->all()));
        }
        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Average Rate');

        return $serviceArr;
    }

    public function getShopifyServiceArr($label, $transit, $price, $scac, $locId, $originAndItems, $rateType)
    {
        $serviceArr[$rateType] = $this->getServiceArray3pl($label, $transit, $price, '', $this->currency);
        if ($rateType == 'normal') {
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ?
                $serviceArr[$rateType]['service_name'] . $suffix :
                $serviceArr[$rateType]['service_name'];
            $serviceArr[$rateType]['accessorials'] = $this->getAccessorials();;
            $serviceArr[$rateType]['description'] = $this->isAutoResidential ?
                $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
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

    public function sumServiceRatesForMultiSHip($groups)
    {
        $normalArr = array_column($groups, 'normal');
        $flattened = collect($normalArr)->flatten(1);
        $normalOrderWidgetDet = call_user_func_array('array_merge',
            array_column($flattened->toArray(), 'order_widget_details'));
        $normalSum = $flattened->sum('total_price');
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = array_column($groups, 'liftgate');
            $flattened = collect($liftgateArr)->flatten(1);
            $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                array_column($flattened->toArray(), 'order_widget_details'));
            $liftgateSum = $flattened->sum('total_price');
        }
        $multiResp = [];
        $multiResp['normal'] = $this->getServiceArray3pl($multiLabel, '', $normalSum, '', $this->currency);
        $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
        /*Added for Free Shipping Case*/
        if ($normalSum <= 0) {
            $multiResp['normal']['service_name'] = Constant::FREE_SHIPPING;
            $multiResp['normal']['description'] = '';
            $multiResp['normal']['accessorials'] = [];
        } else {
            $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
            $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
            $multiResp['normal']['accessorials'] = $this->getAccessorials();

        }
        $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
        if ((isset($liftgateSum) && $liftgateSum > 0) && $this->lfgAsOptionEnable) {
            $multiResp['liftgate'] = $this->getServiceArray3pl($multiLabel, '', $liftgateSum, 'ms', $this->currency);
            $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R | L)' : $multiResp['liftgate']['service_name'] . ' (L)';
            $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
            $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
        }
        return array_values($multiResp);
    }

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        return sumQuoteTypesResults($array, $column, $toSumColumn);
    }

    public static function groupedCarrierArr($arr)
    {
        $processed = array();
        foreach ($arr as $subarr) {
            foreach ($subarr as $id => $value) {
                if (!isset($processed[$id])) {
                    $processed[$id] = array();
                }

                $processed[$id][] = $value;
            }
        }
        return $processed;
    }


}
