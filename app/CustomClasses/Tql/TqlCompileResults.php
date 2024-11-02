<?php


namespace App\CustomClasses\Tql;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TqlCompileResults extends Tql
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
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Tql Rates ' . jsonEncode($exception->getTrace()));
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
        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'];

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesresponse as $locId => $tqlCarrierRates) {

            $tqlCarrierRates = jsonDecode($tqlCarrierRates);
            Log::info('Tql Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($tqlCarrierRates));
            if (self::isErrorExists($tqlCarrierRates)) {
                return [];
            }
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $serviceArr = [];
            $ratesResponse = optional($tqlCarrierRates)->q ?? null;
            if (blank($ratesResponse)) {
                continue;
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
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
            $this->isMultiShipment);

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
        return array_flip($enabledCarriersScac);
    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") {
            Log::info('Tql Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }
        return false;
    }

    public function getRatesServiceArray($tqlRatesResponse, $locId, $originAndItems)
    {
        $servicesWithLevel = [];
        foreach ($tqlRatesResponse as $ratesResponse) {

            if ($this->skipService($ratesResponse)) {
                continue;
            }

            $this->priceDetails = [];
            $responsePrice = $ratesResponse->customerRate ?? 0;
            $serviceLevel = $this->getServiceLevelString($ratesResponse->serviceLevel);
            $this->priceDetails['total_price'] = $responsePrice;
            if ($this->lfgAsOptionEnable) {
                $this->getLiftgatePrice($ratesResponse->priceCharges);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
                $this->priceDetails['liftgate'] = 0;
            }
            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = $ratesResponse->carrier ? $ratesResponse->carrier . ' ' . $ratesResponse->serviceLevel : 'Freight ';
            $serviceArr['normal'] = $this->getServiceArray3pl($label, $transit,
                $this->priceDetails['total_price_without_liftgate'], $serviceLevel, $this->currency);
            $suffix = $this->isAutoResidential ? $this->isLfgResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::R_SUFFIX : '';
            $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
            $serviceArr['normal']['suffix'] = $suffix;
            $serviceArr['normal']['description'] = $this->isAutoResidential ?
                $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            $serviceArr['normal']['scac'] = $ratesResponse->scac;
            $serviceArr['normal']['quote_id'] = $ratesResponse->quoteId . "-" . $ratesResponse->id;
            $serviceArr['normal']['transit'] = $this->isAutoResidential ? $transit . $suffix : $transit;
            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
            $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];

            if ($this->lfgAsOptionEnable && $this->priceDetails['liftgate'] > 0) {
                $serviceArr['liftgate'] = $this->getServiceArray3pl($label, $transit,
                    $this->priceDetails['total_price'], $serviceLevel, $this->currency);
                $suffix = $this->isAutoResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::L_SUFFIX;
                $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
                $serviceArr['liftgate']['suffix'] = $suffix;
                $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $serviceArr['liftgate']['scac'] = $ratesResponse->scac;
                $serviceArr['liftgate']['quote_id'] = $ratesResponse->quoteId . "-" . $ratesResponse->id;
                $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $transit . ' (R|L)' : $transit . ' (L)';

                // For Order Widget
                $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
                $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
                $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
                /////
            }

            $servicesWithLevel[$serviceLevel][] = $serviceArr;
        }
        return $servicesWithLevel;
    }

    public function skipService($service)
    {
        if (!isset($this->enabledCarriers[strtolower($service->scac)])) {
            return true;
        }
        if ($service->serviceLevel == "Standard" && $this->quoteSettings['standard_enabled'] == false) {
            return true;
        }
        if (strpos($service->serviceLevel,
                "Guaranteed") !== false && $this->quoteSettings['guaranteed_enabled'] == false) {
            return true;
        }
        return false;
    }

    public function getServiceLevelString($serviceLevel)
    {
        return Str::contains($serviceLevel, 'Guaranteed') ? 'Guaranteed' : ucfirst($serviceLevel);
    }

    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessor) {
            if ($accessor->description == 'Lift Gate' && !empty($accessor->amount)) {
                $this->priceDetails['liftgate'] = $accessor->amount;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
                return null;
            }
        }
        $this->priceDetails['liftgate'] = 0;
        $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalCalenderDaysInTransit ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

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
                $applyRatMethRates = $this->getCheapestFromEachServiceLevel($rates);
                break;
            case 3:
                $applyRatMethRates = $this->getCheapestOptions($rates);
                break;
            case 4:
                $applyRatMethRates = $this->getCheapestOptionsFromEachServiceLevel($rates);
                break;
            case 5:
                $applyRatMethRates = $this->getAverage($rates);
                break;
            case 6:
                $applyRatMethRates = $this->getAverageFromEachServiceLevel($rates);
                break;
        }

        $applyRatMethRates = $this->addProductMarkup3pl($applyRatMethRates, $productMarkup, $locId);

        return $this->addHandlingAmount3pl($applyRatMethRates, $this->quoteSettings['handling_fee'] ?? 0, $locId);
    }

    public function getCheapest($rates)
    {
        $serviceArr = [];
        $rates = collect($rates)->flatten(1)->toArray();
        $normalArr = collect(array_column($rates, 'normal'));
        $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();
        //Setting the service name for displaying on checkout
        $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestNormalService['transit'];
        $cheapestNormalService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestNormalService['service_name'];

        // Changing Label of service name in order widget details
        data_set($cheapestNormalService, 'order_widget_details.*.service.service_name',
            $cheapestNormalService['service_name']);
        // This if for order widget to show quote id for tql
        $ratingMethodServiceNormal[] = Arr::except($cheapestNormalService, 'order_widget_details');
        data_fill($cheapestNormalService, 'order_widget_details.*.rating_method.services', $ratingMethodServiceNormal);
        $serviceArr['normal'][] = $cheapestNormalService;

        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            if (!$liftgateArr->isEmpty()) {

                $cheapestLfgService = $liftgateArr->where('total_price', $liftgateArr->min('total_price'))->first();
                $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestLfgService['transit'];
                $cheapestLfgService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestLfgService['service_name'];

                // Changing Label of service name in order widget details
                data_set($cheapestLfgService, 'order_widget_details.*.service.service_name',
                    $cheapestLfgService['service_name']);
                $ratingMethodServiceLiftgate[] = Arr::except($cheapestLfgService, 'order_widget_details');
                data_fill($cheapestLfgService, 'order_widget_details.*.rating_method.services',
                    $ratingMethodServiceLiftgate);

                $serviceArr['liftgate'][] = $cheapestLfgService;
            }

        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest');
        return $serviceArr;
    }

    public function getCheapestFromEachServiceLevel($ratesResp)
    {

        $serviceArr = [];
        foreach ($ratesResp as $serviceLevel => $rates) {
            $serviceLevel = $this->getServiceLevelString($serviceLevel);
            $normalArr = collect(array_column($rates, 'normal'));
            $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();
            //Setting the service name for displaying on checkout
            $serviceLabelValue = $this->quoteSettings['label_as_' . strtolower($serviceLevel)] ?? "";
            $serviceLevelLabel = !empty($serviceLabelValue) ? $serviceLabelValue : "Freight " . ucfirst($serviceLevel);
            $checkoutLabel = $serviceLevelLabel . $cheapestNormalService['transit'];
            $cheapestNormalService['service_name'] = $checkoutLabel;
            // Changing Label of service name in order widget details
            data_set($cheapestNormalService, 'order_widget_details.*.service.service_name',
                $cheapestNormalService['service_name']);
            $ratingMethodServiceNormal[0] = Arr::except($cheapestNormalService, 'order_widget_details');
            data_fill($cheapestNormalService, 'order_widget_details.*.rating_method.services',
                $ratingMethodServiceNormal);

            $serviceArr['normal'][] = $cheapestNormalService;

            if ($this->lfgAsOptionEnable) {
                $liftgateArr = collect(array_column($rates, 'liftgate'));
                if (!$liftgateArr->isEmpty()) {
                    $cheapestLfgService = $liftgateArr->where('total_price', $liftgateArr->min('total_price'))->first();
                    $checkoutLabel = $serviceLevelLabel . $cheapestLfgService['transit'];
                    //$cheapestLfgService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestLfgService['service_name'];
                    $cheapestLfgService['service_name'] = $checkoutLabel;

                    // Changing Label of service name in order widget details
                    data_set($cheapestLfgService, 'order_widget_details.*.service.service_name',
                        $cheapestLfgService['service_name']);
                    $ratingMethodServiceLiftgate[0] = Arr::except($cheapestLfgService, 'order_widget_details');
                    data_fill($cheapestLfgService, 'order_widget_details.*.rating_method.services',
                        $ratingMethodServiceLiftgate);

                    $serviceArr['liftgate'][] = $cheapestLfgService;
                }
            }

            // Adding rating_method in order widget details
            data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest From Each Service Level');
        }
        return $serviceArr;
    }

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
            if (!$liftgateArr->isEmpty()) {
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
        }

        return $serviceArr;
    }

    /**
     * @param $ratesResp
     * @return array
     */
    public function getCheapestOptionsFromEachServiceLevel($ratesResp)
    {
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
        $serviceArr = [];
        foreach ($ratesResp as $serviceLevel => $rates) {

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

            $serviceArr['normal'] = isset($serviceArr['normal']) ? array_merge($serviceArr['normal'],
                $servicesWithRatingMethodDetNormal) : $servicesWithRatingMethodDetNormal;
            if ($this->lfgAsOptionEnable) {
                $liftgateArr = collect(array_column($rates, 'liftgate'));
                if (!$liftgateArr->isEmpty()) {
                    $sorted = $liftgateArr->sortBy('total_price');
                    $optionsTaken = $sorted->take($numberOfOptions)->all();
                    // For Order WIdget
                    // Adding rating_method in order widget details
                    $servicesWithRatingMethodDetLiftgate = [];
                    foreach ($optionsTaken as $serviceDetail) {
                        $detailWithoutOrderWidget[0] = Arr::except($serviceDetail, 'order_widget_details');
                        data_fill($serviceDetail, 'order_widget_details.*.rating_method.name', 'Cheapest Options');
                        data_fill($serviceDetail, 'order_widget_details.*.rating_method.services',
                            $detailWithoutOrderWidget);
                        $servicesWithRatingMethodDetLiftgate[] = $serviceDetail;
                    }
                    /////
                    $serviceArr['liftgate'] = isset($serviceArr['liftgate']) ? array_merge($serviceArr['liftgate'],
                        $servicesWithRatingMethodDetLiftgate) : $servicesWithRatingMethodDetLiftgate;
                }
            }
        }
        return $serviceArr;
    }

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
        $serviceArr['normal'][] = $this->getShopifyServiceArr($label, '', $normalAvgPrice, '', $locId, $originAndItems,
            'normal');
        //Adding the services used to calculate the average rate for odw
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services',
            array_values($filteredNormalOdwServices->all()));
        // Creating Liftgate Service Array
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = collect(array_column($rates, 'liftgate'));
            if (!$liftgateArr->isEmpty()) {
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

    public function getAverageFromEachServiceLevel($ratesResp)
    {
        $serviceArr = [];
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
        foreach ($ratesResp as $serviceLevel => $rates) {
            $serviceLevel = $this->getServiceLevelString($serviceLevel);
            $normalArr = collect(array_column($rates, 'normal'));
            $label = $this->quoteSettings['label_as_' . strtolower($serviceLevel)] ?? "Freight " . ucfirst($serviceLevel);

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
            $serviceArr['normal'][] = $this->getShopifyServiceArr($label, '', $normalAvgPrice, '', $locId,
                $originAndItems, 'normal');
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
            data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name',
                'Average Rate From Each Service Level');
        }

        return $serviceArr;
    }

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

    public function sumServiceRatesForMultiSHip($groups)
    {
        $normalArr = array_column($this->cheapestRateFromShipment, 'normal');
        $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
        $normalSum = collect($normalArr)->sum('total_price');
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = array_column($this->cheapestRateFromShipment, 'liftgate');
            $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                array_column($liftgateArr, 'order_widget_details'));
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
            $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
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

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {

        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);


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
