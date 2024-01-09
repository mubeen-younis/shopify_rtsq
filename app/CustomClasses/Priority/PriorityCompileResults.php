<?php

namespace App\CustomClasses\Priority;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author
 */
class PriorityCompileResults extends Priority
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

    /**
     * This function is a constructor for the class, and it sets the default values for the class
     * variables.
     */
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

    /**
     * This function takes a response from a shipping provider, and returns a list of shipping rates.
     *
     * @param response This is the response from the API.
     * @param providerId The id of the provider
     * @param objectData This is the object that contains the data that is being sent to the API.
     */
    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception$exception) {
            Log::info('Exception on compiling Priority 1 Rates ' . jsonEncode($exception->getTraceAsString()));
            return [];
        }
    }

    /**
     * It takes an array of quotes from ws and returns an array of compiled quotes
     *
     * @param originsRatesresponse
     * @param providerId
     * @param objectData
     */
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

        foreach ($originsRatesresponse as $locId => $carrierRates) {

            $carrierRates = jsonDecode($carrierRates);
            Log::info('Priority 1 Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($carrierRates));

            if (self::isErrorExists($carrierRates)) {
                return [];
            }

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $serviceArr = [];
            $ratesResponse = optional($carrierRates)->q ?? null;

            if (blank($ratesResponse)) {
                return [];
            }

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);

            if (!blank($serviceArr)) {
                $serviceArr = $this->applyRatingMethods($serviceArr, $locId, $productMarkup);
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

    /**
     * It takes a provider ID, gets the carrier details from
     * the database, gets the carrier SCACs from the carrier details, and returns an array of carrier
     * SCACs
     *
     * @param providerId The id of the provider
     */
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

    /**
     * It takes a response from the API, and returns an array of services with their details
     *
     * @param priorityRatesResponse This is the response from the API call.
     * @param locId The location ID of the origin location
     * @param originAndItems
     */
    public function getRatesServiceArray($priorityRatesResponse, $locId, $originAndItems)
    {
        $servicesWithLevel = [];

        foreach ($priorityRatesResponse as $ratesResponse) {
            if ($this->skipService($ratesResponse)) {
                continue;
            }

            $this->priceDetails = [];
            $responsePrice = $ratesResponse->rateQuoteDetail->total ?? 0;
            $serviceLevel = $ratesResponse->serviceLevelDescription ?? "Standard";
            $this->priceDetails['total_price'] = $responsePrice;

            if ($this->lfgAsOptionEnable) {
                $this->getLiftgatePrice($ratesResponse->rateQuoteDetail->charges);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
            }

            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = $ratesResponse->carrierName ? $ratesResponse->carrierName : 'Freight ';

            $serviceArr['normal'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price_without_liftgate'], $serviceLevel, $this->currency);

            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $serviceArr['normal']['service_name'] = $this->isAutoResidential ? $serviceArr['normal']['service_name'] . $suffix :
                $serviceArr['normal']['service_name'];

            $serviceArr['normal']['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';

            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            $serviceArr['normal']['scac'] = strtolower($ratesResponse->carrierCode);
            $serviceArr['normal']['quote_id'] = $ratesResponse->id;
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
                $serviceArr['liftgate']['scac'] = strtolower($ratesResponse->carrierCode);
                $serviceArr['liftgate']['quote_id'] = $ratesResponse->id;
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

    /**
     * If the carrier code is not in the enabledCarriers array, then skip the service.
     *
     * @param service The service object that is being checked.
     *
     * @return The return value is a boolean.
     */
    public function skipService($service)
    {
        if (!isset($this->enabledCarriers[strtolower($service->carrierCode)])) {
            return true;
        }

        return false;
    }

    /**
     * If the address is residential, add the letter R to the array. If the address is always LFG or is
     * LFG residential, add the letter L to the array.
     *
     * @return An array of strings.
     */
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

    /**
     * It loops through an array of objects, and if the object has a property called "code" with a
     * value of "LGDEL", it adds the value of the "amount" property to the "liftgate" property of the
     * ->priceDetails array.
     *
     * @param surchargeDetail
     */
    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessorType => $accessorValue) {
            $lgCode = $accessorValue->code ?? '';
            $lgAmount = $accessorValue->amount ?? 0;

            if ($lgCode == 'LGDEL') {
                $this->priceDetails['liftgate'] = $lgAmount;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
            }
        }
    }

    /**
     * If the severity is ERROR, log the message and return true, otherwise return false.
     *
     * @param ratesResponse The response from the API call
     *
     * @return boolean
     */
    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") {
            Log::info('Priority Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }

        return false;
    }

    /**
     * If the rating method is 1, return the cheapest rate, if it's 2, return the cheapest options, if
     * it's 3, return the average.
     *
     * @param rates array of rates
     * @param locId The location ID of the warehouse that the order is being shipped from.
     */
    public function applyRatingMethods($rates, $locId, $productMarkup = 0)
    {
        $applyRatMethRates = [];
        $ratingMethod = $this->quoteSettings['rating_method'] ?? 1;

        // 1 fpr cheapest, 2 for cheapest options , 3 for average
        switch ($ratingMethod) {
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

    /**
     * It takes an array of arrays, flattens it, and then returns the cheapest value from the array.
     *
     * @param rates This is the array of rates that are returned from the API.
     *
     * @return An array of arrays.
     */
    public function getCheapest($rates)
    {
        $serviceArr = [];
        $rates = collect($rates)->flatten(1)->toArray();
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

    /**
     * It takes an array of arrays, flattens it, sorts it by price, and returns the cheapest options
     *
     * @param rates This is the array of rates returned from the API.
     */
    public function getCheapestOptions($rates)
    {
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
        $serviceArr = [];
        $rates = collect($rates)->flatten(1)->toArray();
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

    /**
     * It takes an array of arrays, flattens it, sorts it, takes the first two elements, averages them,
     * and returns the average
     *
     * @param rates This is the array of rates returned from the API.
     */
    public function getAverage($rates)
    {
        $serviceArr = [];
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
        $rates = collect($rates)->flatten(1)->toArray();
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
        $serviceArr['normal'][] = $this->getShopifyServiceArr($label, '', $normalAvgPrice, '', $locId, $originAndItems, 'normal');
        //Adding the services used to calculate the average rate for odw
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services', array_values($filteredNormalOdwServices->all()));

        // Creating Liftgate Service Array
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            $sorted = $liftgateArr->sortBy('total_price');
            $optionsTaken = $sorted->take($numberOfOptions);
            $liftgateAvgPrice = $optionsTaken->avg('total_price');
            $filteredLfgOdwServices = $optionsTaken->map(function ($item, $key) {
                return Arr::except($item, 'order_widget_details');
            });

            $serviceArr['liftgate'][] = $this->getShopifyServiceArr($label, '', $liftgateAvgPrice, '', $locId, $originAndItems, 'liftgate');

            data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services', array_values($filteredLfgOdwServices->all()));
        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Average Rate');

        return $serviceArr;
    }

    /**
     * It takes in a bunch of parameters and returns an array with a bunch of keys and values
     *
     * @param label The label of the service
     * @param transit The number of days it will take to deliver the package.
     * @param price the price of the shipping rate
     * @param scac The carrier's SCAC code
     * @param locId The location ID of the warehouse
     * @param originAndItems
     * @param rateType normal, liftgate
     *
     * @return An array of data.
     */
    public function getShopifyServiceArr($label, $transit, $price, $scac, $locId, $originAndItems, $rateType)
    {
        $serviceArr[$rateType] = $this->getServiceArray3pl($label, $transit, $price, '', $this->currency);
        if ($rateType == 'normal') {
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ?
                $serviceArr[$rateType]['service_name'] . $suffix :
                $serviceArr[$rateType]['service_name'];

            $serviceArr[$rateType]['accessorials'] = $this->getAccessorials();
            $serviceArr[$rateType]['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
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

    /**
     * It takes an array of arrays, and returns the array with the lowest value in the 'total_price' key
     *
     * @param locId The location ID of the location that the shipment is being sent from.
     * @param shipmentRates
     */
    public function setCheapestForMultiShipment($locId, $shipmentRates)
    {
        if (!blank($shipmentRates)) {
            foreach ($shipmentRates as $serviceAccsType => $shipmentRate) {
                $rates = collect($shipmentRate);
                $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
                $this->cheapestRateFromShipment[$locId][$serviceAccsType] = $minRate;
            }
        }
    }

    /**
     * It takes an array of quotes, and returns the sum of multihsipment rates
     *
     * @param groups array of compiled quotes
     */
    public function sumServiceRatesForMultiSHip($groups)
    {
        $normalArr = array_column($this->cheapestRateFromShipment, 'normal');
        $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
        $normalSum = collect($normalArr)->sum('total_price');
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;

        if ($this->lfgAsOptionEnable) {
            $liftgateArr = array_column($this->cheapestRateFromShipment, 'liftgate');
            $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
            $liftgateSum = collect($liftgateArr)->sum('total_price');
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
            $multiResp['normal']['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
            $multiResp['normal']['accessorials'] = $this->getAccessorials();

        }

        $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;

        if ((isset($liftgateSum) && $liftgateSum > 0) && $this->lfgAsOptionEnable) {
            $multiResp['liftgate'] = $this->getServiceArray3pl($multiLabel, '', $liftgateSum, '', $this->currency);
            $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R | L)' : $multiResp['liftgate']['service_name'] . ' (L)';

            $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
            $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
        }

        return array_values($multiResp);
    }

    /**
     * It takes an array of carrier quotes and returns a single shipment array.
     *
     * @param rates The rates returned from the carrier.
     */
    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);

        return $services->values()->all();
    }

    /**
     * If the delivery estimate option is set to 2, then the delivery estimate is the number of days
     * until delivery. If the delivery estimate option is set to 3, then the delivery estimate is the
     * estimated delivery date.
     *
     * @param serviceDetail This is the object that contains the delivery date and total transit time
     * in days.
     *
     * @return The delivery estimates for the service detail.
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryDate ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        $deliveryEstimates = "";

        $deliveyEstOption = isset($this->quoteSettings['delivery_estimate_options']) ? $this->quoteSettings['delivery_estimate_options'] : 0;

        if ($deliveyEstOption == 2) {
            $deliveryEstimates = !blank($days) ? " (Estimated number of days until delivery is " . $days . ")" : "";
        } elseif ($deliveyEstOption == 3) {
            $deliveryEstimates = !blank($date) ? " (Estimated delivery date is " . date('m-d-Y', strtotime($date)) . ")" : "";
        }

        return $deliveryEstimates;
    }

    /**
     * It takes an array of objects, and sums the values of a specific column in the array.
     *
     * @param array The array to be searched
     * @param column The column to group by
     * @param toSumColumn The column you want to sum
     */
    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));

        return $sum->sum($toSumColumn);
    }

    /**
     * If the string contains the word "Guaranteed", return "Guaranteed", otherwise return the string
     * with the first letter capitalized
     *
     * @param serviceLevel
     */
    public function getServiceLevelString($serviceLevel)
    {
        return Str::contains($serviceLevel, 'Guaranteed') ? 'Guaranteed' : ucfirst($serviceLevel);
    }

    /**
     * It takes an array of carriers, and returns an array of grouped carriers by the id
     *
     * @param arr The carriers array to be processed
     */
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
