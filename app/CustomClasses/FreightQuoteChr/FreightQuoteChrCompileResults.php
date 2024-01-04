<?php

namespace App\CustomClasses\FreightQuoteChr;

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
    public $cheapestTLRatesFromShipment;
    public $isTruckloadEnabled;

    /**
     * This function is a constructor that sets the class variables.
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
        $this->cheapestTLRatesFromShipment = [];
        $this->isTruckloadEnabled = false;
    }

    /**
     * This function takes a response from a freight quote API, and returns an array of rates.
     *
     * @param response This is the response from the API call.
     * @param providerId The id of the provider in the database
     * @param objectData
     */
    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception$exception) {
            Log::info('Exception on compiling Freight Quote Rates ' . jsonEncode(['line' => $exception->getLine(),
                    'file' => $exception->getFile(), 'message' => $exception->getMessage()]));

            return [];
        }
    }

    /**
     * It takes an array of objects, and returns an array of compile rates
     *
     * @param originsRatesresponse This is the response from the API.
     * @param providerId The ID of the provider in the database.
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

        if ($this->isMultiShipment) {
            foreach ($originsRatesresponse as $locId => $rates) {
                $rates = jsonDecode($rates);

                $truckloadRatesResponse = optional($rates)->Truckload ?? null;
                if (!blank($truckloadRatesResponse)) {
                    $this->isTruckloadEnabled = true;
                    break;
                }
            }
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

            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            if (isset($ratesResponse->severity) && $ratesResponse->severity === 'ERROR') {
                $ratesResponse = [];
            }

            if (isset($truckloadRatesResponse->severity) && $truckloadRatesResponse->severity === 'ERROR') {
                $truckloadRatesResponse = [];
            }

            if (blank($ratesResponse) && blank($truckloadRatesResponse)) {
                return [];
            }

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);
            $trcukloadServiceArr = $this->getTruckloadServiceArray($truckloadRatesResponse, $locId, $originAndItems);

            if (!blank($serviceArr)) {
                $serviceArr = $this->applyRatingMethods($serviceArr, $locId, $productMarkup);
            } else {
                $serviceArr = [];
            }

            if (!blank($trcukloadServiceArr)) {
                $trcukloadServiceArr = $this->formatTruckloadServiceArr($trcukloadServiceArr, $locId);
                $this->isTruckloadEnabled = true;
            } else {
                $trcukloadServiceArr = [];
            }

            $normalServicesArr = $serviceArr['normal'] ?? [];
            $truckloadServicesArr = $trcukloadServiceArr['truckload'] ?? [];
            $combinedServicesArr = [];

            if (!blank($trcukloadServiceArr)) {
                $combinedServicesArr['multi'] = array_merge($normalServicesArr, $truckloadServicesArr);
            } else {
                $combinedServicesArr = $serviceArr;
            }

            // Set cheapest shipment from LTl and TL services for each location for multishipment
            $this->setCheapestForMultiShipment($locId, $combinedServicesArr);

            $groups[$locId] = $serviceArr;
            $groups[$locId]['truckload'] = $trcukloadServiceArr;
        }

        if (blank($serviceArr) && blank($trcukloadServiceArr)) {
            return [];
        }

        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $servicesArr = $this->singleShipmentRates($serviceArr);
            $tlServicesArr = $this->singleShipmentRates($trcukloadServiceArr);

            $this->rates = array_merge($servicesArr, $tlServicesArr);
        }

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl', $this->isMultiShipment);

        return $this->rates;
    }

    /**
     * It takes a provider ID, gets the carrier details, gets the carrier SCACs from carrier details, and returns an array of carrier SCACs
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
     * It takes a response from a 3PL API, and returns an array of services with their prices, transit
     * times, and other details
     *
     * @param freightQuoteRatesResponse This is the response from the API.
     * @param locId The location ID of the warehouse
     * @param originAndItems
     */
    public function getRatesServiceArray($freightQuoteRatesResponse, $locId, $originAndItems)
    {
        if (blank($freightQuoteRatesResponse)) {
            return [];
        }

        $servicesWithLevel = [];

        foreach ($freightQuoteRatesResponse as $ratesResponse) {

            if ($this->skipService($ratesResponse)) {
                continue;
            }

            $this->priceDetails = [];
            $responsePrice = $ratesResponse->totalNetCharge ?? 0;
            $serviceLevel = $ratesResponse->serviceType ?? "Standard";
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
                $serviceArr['normal']['service_name'] . $suffix : $serviceArr['normal']['service_name'];
            $serviceArr['normal']['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
            $serviceArr['normal']['residentialFee'] = $ratesResponse->surcharges->residentialFee ?? 0;
            $serviceArr['normal']['liftgateFee'] = $ratesResponse->surcharges->liftgateFee ?? 0;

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

    /**
     * It takes a response from a 3PL API, and returns an array of services
     *
     * @param truckloadRatesResponse This is the response from the API call.
     * @param locId The location ID of the origin
     * @param originAndItems
     */
    public function getTruckloadServiceArray($truckloadRatesResponse, $locId, $originAndItems)
    {
        if (blank($truckloadRatesResponse)) {
            return [];
        }

        $servicesWithLevel = [];

        foreach ($truckloadRatesResponse as $key => $ratesResponse) {
            if (!isset($ratesResponse->totalNetCharge)) {
                continue;
            }


            $this->priceDetails = [];
            $responsePrice = $ratesResponse->totalNetCharge ?? 0;
            $serviceLevel = $ratesResponse->serviceType ?? '';
            $this->priceDetails['total_price'] = $responsePrice;

            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = isset($this->quoteSettings['truckload_label_as']) && !empty($this->quoteSettings['truckload_label_as']) ? $this->quoteSettings['truckload_label_as'] : (isset($ratesResponse->serviceDesc) ? $ratesResponse->serviceDesc . ' ' . Constant::TRUCKLOAD_MULTI_LABEL : ' ');

            $serviceArr['truckload'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price'], $serviceLevel, $this->currency);
            $serviceArr['truckload']['description'] = '';
            $serviceArr['truckload']['accessorials'] = [];
            $serviceArr['truckload']['scac'] = strtolower($ratesResponse->serviceType);
            $serviceArr['truckload']['quote_id'] = $ratesResponse->quoteId;
            $serviceArr['truckload']['transit'] = $transit;
            $serviceArr['truckload']['residentialFee'] = 0;
            $serviceArr['truckload']['liftgateFee'] = 0;

            // For Order Widget
            $tlOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $tlOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['truckload'];
            $tlOrdWidDet['order_widget_details'][$locId]['truckload_service'] = true;
            $serviceArr['truckload']['order_widget_details'] = $tlOrdWidDet['order_widget_details'];

            $servicesWithLevel[$serviceLevel][] = $serviceArr;
        }

        return $servicesWithLevel;
    }

    /**
     * If the service type is not in the enabledCarriers array, return true
     *
     * @param service The service object
     *
     * @return The return value is a boolean.
     */
    public function skipService($service)
    {
        if (!isset($this->enabledCarriers[strtolower($service->serviceType)]) || (isset($service->guaranteedPrice) && $service->guaranteedPrice == 'true')) {
            return true;
        }

        return false;
    }

    /**
     * If the address is residential, add the letter R to the array. If the address is always LFG or is LFG residential, add the letter L to the array.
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
     * It takes an array of values and checks if one of the keys is 'liftgateFee'. If it is, it adds
     * the value of that key to the 'liftgate' key of another array
     *
     * @param surchargeDetail
     */
    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessorType => $accessorValue) {
            if ($accessorType == 'liftgateFee') {
                $this->priceDetails['liftgate'] = $accessorValue;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
            }
        }
    }

    /**
     * If the severity is ERROR, then log the message and return true. Otherwise, return false
     *
     * @param ratesResponse This is the response from the FreightQuote API.
     */
    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") {
            Log::info('FreightQuote Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }

        return false;
    }

    /**
     * It takes an array of rates, and returns an array of rates after applying rating method
     *
     * @param rates array of rates
     * @param locId The location ID of the lcoation that the order is being shipped from.
     */
    public function applyRatingMethods($rates, $locId, $productMarkup = 0)
    {
        $applyRatMethRates = [];
        $ratingMethod = $this->quoteSettings['rating_method'] ?? 1;

        // 1 for cheapest, 2 for cheapest options , 3 for average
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
//        $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestNormalService['transit'];
//        $cheapestNormalService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestNormalService['service_name'];
//        $serviceArr['normal'][] = $cheapestNormalService;

        // Changing Label of service name in order widget details
        data_set($cheapestNormalService, 'order_widget_details.*.service.service_name', $cheapestNormalService['service_name']);
        // This if for order widget to show quote id for tql
        $ratingMethodServiceNormal[] = Arr::except($cheapestNormalService, 'order_widget_details');
        data_fill($cheapestNormalService, 'order_widget_details.*.rating_method.services', $ratingMethodServiceNormal);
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
        $optionsTaken = $sorted->take($numberOfOptions)->all();

        // For Order WIdget
        // Adding rating_method in order widget details
        $servicesWithRatingMethodDetNormal = [];
        foreach ($optionsTaken as $serviceDetail) {
            $detailWithoutOrderWidget[0] = Arr::except($serviceDetail, 'order_widget_details');
            data_fill($serviceDetail, 'order_widget_details.*.rating_method.name', 'Cheapest Options');
            data_fill($serviceDetail, 'order_widget_details.*.rating_method.services', $detailWithoutOrderWidget);
            $servicesWithRatingMethodDetNormal[] = $serviceDetail;
        }
        /////

        $serviceArr['normal'] = $servicesWithRatingMethodDetNormal;

        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            $sorted = $liftgateArr->sortBy('total_price');
            $optionsTaken = $sorted->take($numberOfOptions)->all();
            // For Order WIdget
            // Adding rating_method in order widget details
            $servicesWithRatingMethodDetLiftgate = [];
            foreach ($optionsTaken as $serviceDetail) {
                $detailWithoutOrderWidget[0] = Arr::except($serviceDetail, 'order_widget_details');
                data_fill($serviceDetail, 'order_widget_details.*.rating_method.name', 'Cheapest Options');
                data_fill($serviceDetail, 'order_widget_details.*.rating_method.services', $detailWithoutOrderWidget);
                $servicesWithRatingMethodDetLiftgate[] = $serviceDetail;
            }
            /////
            $serviceArr['liftgate'] = $servicesWithRatingMethodDetLiftgate;
        }

        return $serviceArr;
    }

    /**
     * It takes an array of rates, flattens it, sorts it, averages them and returns the average rates
     * @param rates This is the array of rates returned from the API.
     *
     * @return array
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
     * It takes an array of truckload rates, flattens it, formats it and returns it
     *
     * @param rates array of rates returned from the API
     * @param locId The location ID of the warehouse that the order is being shipped from.
     */
    public function formatTruckloadServiceArr($rates, $locId)
    {
        $serviceArr = [];
        $rates = collect($rates)->flatten(1)->toArray();
        $normalArr = collect(array_column($rates, 'truckload'));
        $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();

        //Setting the service name for displaying on checkout
        $label = isset($this->quoteSettings['truckload_label_as']) ? $this->quoteSettings['truckload_label_as'] : '';
        $checkoutLabel = $label . $cheapestNormalService['transit'];
        $cheapestNormalService['service_name'] = $label && !empty($label) ? $checkoutLabel : $cheapestNormalService['service_name'];
        $serviceArr['truckload'][] = $cheapestNormalService;

        return $this->addHandlingAmount3pl($serviceArr, $this->quoteSettings['handling_fee'] ?? 0, $locId);
    }

    /**
     * It takes in a bunch of variables and returns an array in shopify services format
     *
     * @param label The label of the service
     * @param transit The number of days it will take to deliver the package.
     * @param price the price of the shipping rate
     * @param scac The carrier's SCAC code
     * @param locId The location ID of the warehouse
     * @param originAndItems
     * @param rateType normal, liftgate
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

    /**
     * It takes an array of shipment rates, and returns the cheapest rate for each service type
     *
     * @param locId The location ID
     * @param shipmentRates
     */
    public function setCheapestForMultiShipment($locId, $shipmentRates)
    {
        if (!blank($shipmentRates)) {
            foreach ($shipmentRates as $serviceAccsType => $shipmentRate) {
                $rates = collect($shipmentRate);
                $minRate = $rates->where('total_price', $rates->min('total_price'))->first();

                if ($this->isTruckloadEnabled) {
                    $minRate = $this->getUpdatedMinRate($minRate, $locId);
                }

                $this->cheapestRateFromShipment[$locId][$serviceAccsType] = $minRate;
            }
        }
    }

    /**
     * This function updates and modifies a minimum rate for a shipping service.
     *
     * @param minRate An array containing details of the minimum rate for a particular service.
     * @param locId The locId parameter is a variable that represents the location ID.
     *
     * @return the updated min rate array.
     */
    public function getUpdatedMinRate($minRate, $locId)
    {
        $minRate['service_name'] = str_replace('(R)', '', $minRate['service_name']);
        $minRate['transit'] = str_replace('(R)', '', $minRate['transit'] ?? '');
        $minRate['accessorials'] = [];
        $minRate['description'] = '';
        $accessorialsFee = ($minRate['residentialFee'] ?? 0) + ($minRate['liftgateFee'] ?? 0);
        $minRate['total_price'] = $minRate['total_price'] - $accessorialsFee;

        $minRate['order_widget_details'][$locId]['service']['service_name'] = str_replace('(R)', '', $minRate['service_name']);
        $minRate['order_widget_details'][$locId]['service']['transit'] = str_replace('(R)', '', $minRate['transit'] ?? '');
        $minRate['order_widget_details'][$locId]['service']['accessorials'] = [];
        $minRate['order_widget_details'][$locId]['service']['description'] = '';
        $minRate['order_widget_details'][$locId]['service']['total_price'] = $minRate['total_price'];

        // For average rate services
        $ratingMethodServices = isset($minRate['order_widget_details'][$locId]['rating_method']) &&
            isset($minRate['order_widget_details'][$locId]['rating_method']['services']) &&
            !blank($minRate['order_widget_details'][$locId]['rating_method']['services']);

        if ($ratingMethodServices) {
            $updatedServices = $minRate['order_widget_details'][$locId]['rating_method']['services'] ?? [];

            foreach ($updatedServices as $key => $value) {
                $updatedServices[$key]['service_name'] = str_replace('(R)', '', $value['service_name']);
                $updatedServices[$key]['transit'] = str_replace('(R)', '', $value['transit']);
                $updatedServices[$key]['description'] = '';
                $updatedServices[$key]['accessorials'] = [];

                $accessorialsFee = ($value['residentialFee'] ?? 0) + ($value['liftgateFee'] ?? 0);
                $updatedServices[$key]['total_price'] = $value['total_price'] - $accessorialsFee;
            }

            $minRate['order_widget_details'][$locId]['rating_method']['services'] = $updatedServices;
        }

        return $minRate;
    }

    /**
     * It takes an array of all shipments and sum the rates for multishipments
     *
     * @param groups
     */
    public function sumServiceRatesForMultiSHip($groups)
    {
        if ($this->isTruckloadEnabled) {
            $multiArr = array_column($this->cheapestRateFromShipment, 'multi');
        } else {
            $multiArr = array_column($this->cheapestRateFromShipment, 'normal');
        }

        $tlMultiArr = array_column($this->cheapestRateFromShipment, 'multi') ?? [];
        $normalMultiArr = array_column($this->cheapestRateFromShipment, 'normal') ?? [];
        if (!blank($tlMultiArr) && !blank($normalMultiArr)) {
            $multiArr = array_merge($tlMultiArr, $normalMultiArr);
        }

        $normalSum = collect($multiArr)->sum('total_price');
        $multiOrderWidgetDet = call_user_func_array('array_merge', array_column($multiArr, 'order_widget_details'));
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;

        if (!$this->isTruckloadEnabled && $this->lfgAsOptionEnable) {
            $liftgateArr = array_column($this->cheapestRateFromShipment, 'liftgate');
            $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
            $liftgateSum = collect($liftgateArr)->sum('total_price');
        }

        $multiResp = [];
        $multiResp['multi'] = $this->getServiceArray3pl($multiLabel, '', $normalSum, '', $this->currency);
        $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';

        /*Added for Free Shipping Case*/
        if ($normalSum <= 0) {
            $multiResp['multi']['service_name'] = Constant::FREE_SHIPPING;
            $multiResp['multi']['description'] = '';
            $multiResp['multi']['accessorials'] = [];
        } else {
            if ($this->isTruckloadEnabled) {
                $multiResp['multi']['description'] = '';
                $multiResp['multi']['accessorials'] = [];
            } else {
                $multiResp['multi']['service_name'] = $this->isAutoResidential ? $multiResp['multi']['service_name'] . $suffix : $multiResp['multi']['service_name'];
                $multiResp['multi']['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
                $multiResp['multi']['accessorials'] = $this->getAccessorials();
            }
        }

        $multiResp['multi']['order_widget_details'] = $multiOrderWidgetDet;

        if (!$this->isTruckloadEnabled && (isset($liftgateSum) && $liftgateSum > 0) && $this->lfgAsOptionEnable) {
            $multiResp['liftgate'] = $this->getServiceArray3pl($multiLabel, '', $liftgateSum, '', $this->currency);
            $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R | L)' : $multiResp['liftgate']['service_name'] . ' (L)';
            $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
            $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
        }

        return array_values($multiResp);
    }

    /**
     * It takes an array of truckload rates, and for each sub-array, it finds the lowest value in the array, and hen stores that value in a new array
     *
     * @param locId The location id of the shipment
     * @param shipmentRates
     */
    public function setTLCheapestForMultiShipment($locId, $shipmentRates)
    {
        if (!blank($shipmentRates)) {
            foreach ($shipmentRates as $serviceAccsType => $shipmentRate) {
                $rates = collect($shipmentRate);
                $minRate = $rates->where('total_price', $rates->min('total_price'))->first();

                $this->cheapestTLRatesFromShipment[$locId][$serviceAccsType] = $minRate;
            }
        }
    }

    /**
     * It takes an array of truckload rates, and returns an array of multishipment rates
     *
     * @param groups
     */
    public function sumTruckloadServiceRatesForMultiShip($groups)
    {
        $normalArr = array_column($this->cheapestTLRatesFromShipment, 'truckload');
        $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
        $normalSum = collect($normalArr)->sum('total_price');
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL . ' - ' . Constant::TRUCKLOAD_MULTI_LABEL;

        $multiResp = [];
        $multiResp['truckload'] = $this->getServiceArray3pl($multiLabel, '', $normalSum, '', $this->currency);

        /*Added for Free Shipping Case*/
        if ($normalSum <= 0) {
            $multiResp['truckload']['service_name'] = Constant::FREE_SHIPPING;
        } else {
            $multiResp['truckload']['service_name'] = $multiResp['truckload']['service_name'];
        }

        $multiResp['truckload']['description'] = '';
        $multiResp['truckload']['accessorials'] = [];
        $multiResp['truckload']['order_widget_details'] = $normalOrderWidgetDet;

        return array_values($multiResp);
    }

    /**
     * It takes an array of arrays and returns a single array.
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
     * If the date is null, return null, otherwise return the date.
     *
     * @param serviceDetail This is the response from the API.
     *
     * @return The return value is a string.
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;

        $deliveryEstimates = "";
        if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
            $deliveryEstimates = !blank($days) ? " (Intransit days: " . $days . ")" : "";
        } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
            $deliveryEstimates = !blank($date) ? " (Expected delivery by " . date('Y-m-d', strtotime($date)) . ")" : "";
        }

        return $deliveryEstimates;
    }

    /**
     * It takes an array of objects, and sums the values of a specific column in the array.
     *
     * @param array the array to be summed
     * @param column The column to group by
     * @param toSumColumn The column you want to sum
     */
    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));

        return $sum->sum($toSumColumn);
    }

    /**
     * If the string contains the word "Guaranteed", return "Guaranteed", otherwise return the string with the first letter capitalized
     *
     * @param serviceLevel
     */
    public function getServiceLevelString($serviceLevel)
    {
        return Str::contains($serviceLevel, 'Guaranteed') ? 'Guaranteed' : ucfirst($serviceLevel);
    }

}
