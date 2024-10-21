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

    public $appointmentDeliveryAsOption;
    /**
     * @var bool
     */
    protected $isAlwaysAppointmentDelivery;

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
        $this->appointmentDeliveryAsOption = false;
        $this->isAlwaysAppointmentDelivery = false;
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
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Freight Quote Rates ' . jsonEncode([
                    'line' => $exception->getLine(),
                    'file' => $exception->getFile(), 'message' => $exception->getMessage()
                ]));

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
        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = isset($this->quoteSettings['offer_lift_gate_delivery']) && $this->quoteSettings['offer_lift_gate_delivery'];

        $this->isAlwaysAppointmentDelivery = isset($this->quoteSettings['always_quote_appointment_delivery']) && $this->quoteSettings['always_quote_appointment_delivery'];
        $this->appointmentDeliveryAsOption = isset($this->quoteSettings['appointment_delivery_as_option']) && $this->quoteSettings['appointment_delivery_as_option'];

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
            $ratesResponse = optional($chrCarrierRates)->q ?? [];
            $truckloadRatesResponse = optional($chrCarrierRates)->Truckload ?? [];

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
            if (!empty($serviceArr)) {
                $serviceArr = $this->applyRatingMethods($serviceArr, $locId, $productMarkup);
            }

            $truckLoadServiceArr = $this->getTruckloadServiceArray($truckloadRatesResponse, $locId, $originAndItems);
            if (!empty($truckLoadServiceArr)) {
                $truckLoadServiceArr = $this->formatTruckloadServiceArr($truckLoadServiceArr, $locId, $productMarkup);
                $this->isTruckloadEnabled = true;
            }


            //TODO:Need to check
            //   $normalServicesArr = $serviceArr['normal'] ?? [];
            //   $truckloadServicesArr = $truckLoadServiceArr['truckload'] ?? [];

//            $combinedServicesArr = [];
//            if (!empty($truckLoadServiceArr)) {
//                $combinedServicesArr['multi'] = array_merge($normalServicesArr, $truckloadServicesArr);
//            } else {
//                $combinedServicesArr = $serviceArr;
//            }


            // Set cheapest shipment from LTl and TL services for each location for multishipment
            // $this->setCheapestForMultiShipment($locId, $combinedServicesArr);

            $groups[$locId] = $serviceArr;

            if (!empty($truckLoadServiceArr)) {
                $groups[$locId]['truckload'] = $truckLoadServiceArr;

            }

        }

        if (empty($serviceArr) && empty($truckLoadServiceArr)) {
            return [];
        }

        // Checking if responses and groups are greater than 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $servicesArr = $this->singleShipmentRates($serviceArr ?? []);
            $tlServicesArr = $this->singleShipmentRates($truckLoadServiceArr ?? []);

            $this->rates = array_merge($servicesArr, $tlServicesArr);
        }

        if (!empty($this->rates)) {
            $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
                $this->isMultiShipment);
        }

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
     * @param $freightQuoteRatesResponse
     * @param $locId
     * @param $originAndItems
     * @return array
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

            $this->priceDetails['liftgate'] = 0;
            if ($this->lfgAsOptionEnable) {
                $this->priceDetails['liftgate'] = optional($ratesResponse)->surcharges->liftgateFee ?? 0;
            }

            $this->priceDetails['appointmentDeliveryCharge'] = 0;
            if ($this->appointmentDeliveryAsOption) {
                $this->priceDetails['appointmentDeliveryCharge'] = optional($ratesResponse)->surcharges->appointmentFee ?? 0;
            }


            $this->priceDetails['total_price_without_accessorials'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'] - $this->priceDetails['appointmentDeliveryCharge'];
            $this->priceDetails['total_price_with_lfg'] = $this->priceDetails['total_price_without_accessorials'] + $this->priceDetails['liftgate'];

            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = $ratesResponse->serviceDesc ?? 'Freight ';

            $servicesWithLevel['normal'][] = $this->getNormalRates($label, $transit, $serviceLevel, $ratesResponse, $originAndItems, $locId);

            if ($this->appointmentDeliveryAsOption && $this->priceDetails['appointmentDeliveryCharge'] > 0) {
                // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
                $appointmentPrice = $this->priceDetails['total_price_without_accessorials'];
                if (!$this->lfgAsOptionEnable) {
                    $appointmentPrice = $this->isAlwaysLfg || $this->isLfgResidential ? $this->priceDetails['total_price_with_lfg'] : $this->priceDetails['total_price_without_accessorials'];
                }

                //-----------------//
                $servicesWithLevel['appointmentDel'][] = $this->getAppointmentDeliveryAsOption($appointmentPrice, $label, $transit, $serviceLevel, $ratesResponse, $originAndItems, $locId);
            }

            //For liftgate as an option and for the combination of liftgate as an option and appointment delivery as option
            if ($this->lfgAsOptionEnable && $this->priceDetails['liftgate'] > 0) {
                $servicesWithLevel['liftgate'][] = $this->getLiftgateAsOption($label, $transit, $serviceLevel, $ratesResponse, $originAndItems, $locId);

                if ($this->appointmentDeliveryAsOption && $this->priceDetails['appointmentDeliveryCharge'] > 0) {
                    $servicesWithLevel['appointmentDelWithLfg'][] = $this->getAppointmentDeliveryAndLfgAsOption($label, $transit, $serviceLevel, $ratesResponse, $originAndItems, $locId);
                }

            }

            // $servicesWithLevel[$serviceLevel][] = $serviceArr;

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
     * @param $surchargeDetail
     * @return int
     */
    public function getLiftgatePrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessorType => $accessorValue) {
            if ($accessorType == 'liftgateFee') {
                return $accessorValue;
//                $this->priceDetails['liftgate'] = $accessorValue;
//                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $this->priceDetails['liftgate'];
            }
        }
        return 0;
    }

    public function getAppointmentNotificationPrice($surchargeDetail)
    {
        foreach ($surchargeDetail as $accessorType => $accessorValue) {
            if ($accessorType == 'appointment') { //TODO:Need to check
                return $accessorValue;
            }
        }
        return 0;
    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

    }


    /**
     * @return array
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
        if ($this->isAlwaysAppointmentDelivery) {
            $accessorialsArray[] = 'P';

        }

        return $accessorialsArray;
    }


    /**
     * @param $truckloadRatesResponse
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getTruckloadServiceArray($truckloadRatesResponse, $locId, $originAndItems)
    {
        if (empty($truckloadRatesResponse)) {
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

            $serviceArr['truckload'] = $this->getServiceArray3pl($label, $transit, $this->priceDetails['total_price'],
                $serviceLevel, $this->currency);
            $serviceArr['truckload']['description'] = '';
            $serviceArr['truckload']['accessorials'] = [];
            $serviceArr['truckload']['scac'] = strtolower($ratesResponse->serviceType);
            $serviceArr['truckload']['quote_id'] = $ratesResponse->quoteId ?? "";
            $serviceArr['truckload']['transit'] = $transit;
            $serviceArr['truckload']['accessorialsFee'] = 0;
//            $serviceArr['truckload']['residentialFee'] = 0;
//            $serviceArr['truckload']['liftgateFee'] = 0;

            // For Order Widget
            $tlOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $tlOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['truckload'];
            $tlOrdWidDet['order_widget_details'][$locId]['truckload_service'] = true;
            $serviceArr['truckload']['order_widget_details'] = $tlOrdWidDet['order_widget_details'];

            $servicesWithLevel['truckload'][] = $serviceArr['truckload'];
        }

        return $servicesWithLevel;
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
     * @param $rates
     * @return array
     */
    public function getCheapest($rates): array
    {
        $serviceArr = [];
        $cheapestRates = $this->getNumberOfCheapest($rates, 1);
        $labelAs = $this->quoteSettings['label_as'] ?? "";
        //Setting the service name for displaying on checkout
        foreach ($cheapestRates as $combinationKey => $cheapestService) {
            $cheapestService = head($cheapestService);
            $transit = $cheapestService['transit'] ?? "";
            $cheapestService['service_name'] = blank($labelAs) ? $cheapestService['service_name'] : $labelAs . $transit;
            $serviceArr[$combinationKey][] = $cheapestService;
        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest');
        return $serviceArr;
    }

    /**
     * @param $rates
     * @return array
     */
    public function getCheapestOptions($rates): array
    {
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
        $serviceArr = $this->getNumberOfCheapest($rates, $numberOfOptions);

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest Options');
        return $serviceArr;
    }

    /**
     * @param $combinationOfRates
     * @return array
     */
    public function getAverage($combinationOfRates): array
    {
        $serviceArr = [];
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
        $label = $this->quoteSettings['label_as'] ?? 'Freight';

        foreach ($combinationOfRates as $combinationKey => $rates) {

            $collection = collect($rates);
            $sorted = $collection->sortBy('total_price');
            $optionsTaken = $sorted->take($numberOfOptions);

            $filteredOdwServices = $optionsTaken->map(function ($item, $key) {
                return Arr::except($item, 'order_widget_details');
            });

            $normalAvgPrice = $optionsTaken->avg('total_price');
            $originAndItems = (head(data_get($rates, '*.order_widget_details')));
            $locId = key($originAndItems);

            unset($originAndItems[$locId]['service']);

            $originAndItems = reset($originAndItems);
            // Creating Average of accessorial combination  Array
            $averageRate = $this->getShopifyServiceArr($label, $normalAvgPrice, $locId, $originAndItems,
                $combinationKey, $rates[0] ?? []);

            //Adding the services used to calculate the average rate for odw
            data_fill($averageRate, 'order_widget_details.*.rating_method.services',
                array_values($filteredOdwServices->all()));

            $serviceArr[$combinationKey][] = $averageRate;

        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Average Rate');
        return $serviceArr;
    }

    /**
     * @param $label
     * @param $price
     * @param $locId
     * @param $originAndItems
     * @param $combinationType
     * @param $rate
     * @return array
     */
    public function getShopifyServiceArr($label, $price, $locId, $originAndItems, $combinationType, $rate): array
    {
        $suffix = $rate['suffix'] ?? "";
        $accessorials = $rate['accessorials'] ?? "";
        $description = $rate['description'] ?? "";

        $suffix = !blank($suffix) ? " " . $suffix : $suffix;

        $serviceArr[$combinationType] = $this->getServiceArray3pl($label, $suffix, $price, '', $this->currency);

        $serviceArr[$combinationType]['accessorials'] = $accessorials;
        $serviceArr[$combinationType]['description'] = $description;


        // For Order Widget
        $ordWidget['order_widget_details'][$locId] = $originAndItems;
        $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$combinationType];
        $serviceArr[$combinationType]['order_widget_details'] = $ordWidget['order_widget_details'];
        return $serviceArr[$combinationType];
    }



//    /**
//     * It takes an array of arrays, flattens it, and then returns the cheapest value from the array.
//     *
//     * @param rates This is the array of rates that are returned from the API.
//     *
//     * @return An array of arrays.
//     */
//    public function getCheapest($rates)
//    {
//        $serviceArr = [];
//        $rates = collect($rates)->flatten(1)->toArray();
//        $normalArr = collect(array_column($rates, 'normal'));
//        $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();
//
//        //Setting the service name for displaying on checkout
//
//        $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestNormalService['transit'];
//        $cheapestNormalService['service_name'] = !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestNormalService['service_name'];
//        // Changing Label of service name in order widget details
//        data_set($cheapestNormalService, 'order_widget_details.*.service.service_name', $cheapestNormalService['service_name']);
//        // This if for order widget to show quote id for FQ
//        $ratingMethodServiceNormal[] = Arr::except($cheapestNormalService, 'order_widget_details');
//
//        data_fill($cheapestNormalService, 'order_widget_details.*.rating_method.services', $ratingMethodServiceNormal);
//        $serviceArr['normal'][] = $cheapestNormalService;
//
//        if ($this->lfgAsOptionEnable) {
//            $liftgateArr = collect(array_column($rates, 'liftgate'));
//            if (!empty($liftgateArr)) {
//                $cheapestLfgService = $liftgateArr->where('total_price', $liftgateArr->min('total_price'))->first();
//                $checkoutLabel = $this->quoteSettings['label_as'] . $cheapestLfgService['transit'];
//                $cheapestLfgService['service_name'] = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $checkoutLabel : $cheapestLfgService['service_name'];
//                $serviceArr['liftgate'][] = $cheapestLfgService;
//            }
//
//        }
//
//        // Adding rating_method in order widget details
//        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest');
//
//        return $serviceArr;
//    }
//
//    /**
//     * It takes an array of arrays, flattens it, sorts it by price, and returns the cheapest options
//     *
//     * @param rates This is the array of rates returned from the API.
//     */
//    public function getCheapestOptions($rates)
//    {
//        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
//        $serviceArr = [];
//        $rates = collect($rates)->flatten(1)->toArray();
//        $normalArr = collect(array_column($rates, 'normal'));
//        $sorted = $normalArr->sortBy('total_price');
//        $optionsTaken = $sorted->take($numberOfOptions)->all();
//
//        // For Order WIdget
//        // Adding rating_method in order widget details
//        $servicesWithRatingMethodDetNormal = [];
//        foreach ($optionsTaken as $serviceDetail) {
//            $detailWithoutOrderWidget[0] = Arr::except($serviceDetail, 'order_widget_details');
//            data_fill($serviceDetail, 'order_widget_details.*.rating_method.name', 'Cheapest Options');
//            data_fill($serviceDetail, 'order_widget_details.*.rating_method.services', $detailWithoutOrderWidget);
//            $servicesWithRatingMethodDetNormal[] = $serviceDetail;
//        }
//        /////
//
//        $serviceArr['normal'] = $servicesWithRatingMethodDetNormal;
//
//        if ($this->lfgAsOptionEnable) {
//            $liftgateArr = collect(array_column($rates, 'liftgate'));
//            $sorted = $liftgateArr->sortBy('total_price');
//            $optionsTaken = $sorted->take($numberOfOptions)->all();
//            // For Order WIdget
//            // Adding rating_method in order widget details
//            $servicesWithRatingMethodDetLiftgate = [];
//            foreach ($optionsTaken as $serviceDetail) {
//                $detailWithoutOrderWidget[0] = Arr::except($serviceDetail, 'order_widget_details');
//                data_fill($serviceDetail, 'order_widget_details.*.rating_method.name', 'Cheapest Options');
//                data_fill($serviceDetail, 'order_widget_details.*.rating_method.services', $detailWithoutOrderWidget);
//                $servicesWithRatingMethodDetLiftgate[] = $serviceDetail;
//            }
//            /////
//            $serviceArr['liftgate'] = $servicesWithRatingMethodDetLiftgate;
//        }
//
//        return $serviceArr;
//    }
//
//    /**
//     * It takes an array of rates, flattens it, sorts it, averages them and returns the average rates
//     * @param rates This is the array of rates returned from the API.
//     *
//     * @return array
//     */
//    public function getAverage($rates)
//    {
//        $serviceArr = [];
//        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
//        $rates = collect($rates)->flatten(1)->toArray();
//        $normalArr = collect(array_column($rates, 'normal'));
//        $label = isset($this->quoteSettings['label_as']) && !empty($this->quoteSettings['label_as']) ? $this->quoteSettings['label_as'] : 'Freight';
//
//        $sorted = $normalArr->sortBy('total_price');
//        $optionsTaken = $sorted->take($numberOfOptions);
//
//        $filteredNormalOdwServices = $optionsTaken->map(function ($item, $key) {
//            return Arr::except($item, 'order_widget_details');
//        });
//        $normalAvgPrice = $optionsTaken->avg('total_price');
//        $originAndItems = (head(data_get($normalArr, '*.order_widget_details')));
//        $locId = key($originAndItems);
//        unset($originAndItems[$locId]['service']);
//        $originAndItems = reset($originAndItems);
//        // Creating Normal Service Array
//        $serviceArr['normal'][] = $this->getShopifyServiceArr($label, '', $normalAvgPrice, '', $locId, $originAndItems,
//            'normal');
//        //Adding the services used to calculate the average rate for odw
//        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services',
//            array_values($filteredNormalOdwServices->all()));
//        // Creating Liftgate Service Array
//        if ($this->lfgAsOptionEnable) {
//            $liftgateArr = collect(array_column($rates, 'liftgate'));
//            $sorted = $liftgateArr->sortBy('total_price');
//            $optionsTaken = $sorted->take($numberOfOptions);
//            $liftgateAvgPrice = $optionsTaken->avg('total_price');
//            $filteredLfgOdwServices = $optionsTaken->map(function ($item, $key) {
//                return Arr::except($item, 'order_widget_details');
//            });
//            $serviceArr['liftgate'][] = $this->getShopifyServiceArr($label, '', $liftgateAvgPrice, '', $locId,
//                $originAndItems, 'liftgate');
//            data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.services',
//                array_values($filteredLfgOdwServices->all()));
//        }
//        // Adding rating_method in order widget details
//        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Average Rate');
//        return $serviceArr;
//    }
//
//    /**
//     * It takes in a bunch of variables and returns an array in shopify services format
//     *
//     * @param label The label of the service
//     * @param transit The number of days it will take to deliver the package.
//     * @param price the price of the shipping rate
//     * @param scac The carrier's SCAC code
//     * @param locId The location ID of the warehouse
//     * @param originAndItems
//     * @param rateType normal, liftgate
//     */
//    public function getShopifyServiceArr($label, $transit, $price, $scac, $locId, $originAndItems, $rateType)
//    {
//        $serviceArr[$rateType] = $this->getServiceArray3pl($label, $transit, $price, '', $this->currency);
//
//        if ($rateType == 'normal') {
//            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
//            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ?
//                $serviceArr[$rateType]['service_name'] . $suffix :
//                $serviceArr[$rateType]['service_name'];
//            $serviceArr[$rateType]['accessorials'] = $this->getAccessorials();
//            $serviceArr[$rateType]['description'] = $this->isAutoResidential ?
//
//                ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
//        } elseif ($rateType == 'liftgate') {
//            $serviceArr[$rateType]['service_name'] = $this->isAutoResidential ? $serviceArr[$rateType]['service_name'] . ' (R|L)' : $serviceArr[$rateType]['service_name'] . ' (L)';
//            $serviceArr[$rateType]['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
//            $serviceArr[$rateType]['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
//        }
//
//        if (!empty($scac)) {
//            $serviceArr[$rateType]['scac'] = $scac;
//        }
//
//        // For Order Widget
//        $ordWidget['order_widget_details'][$locId] = $originAndItems;
//        $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$rateType];
//        $serviceArr[$rateType]['order_widget_details'] = $ordWidget['order_widget_details'];
//
//        return $serviceArr[$rateType];
//    }


    /**
     * @param $rates
     * @param $locId
     * @param $productMarkup
     * @return array
     */
    public function formatTruckloadServiceArr($rates, $locId, $productMarkup)
    {
        $serviceArr = [];
        $rates = $rates['truckload'] ?? [];
        $normalArr = collect($rates);
        $cheapestNormalService = $normalArr->where('total_price', $normalArr->min('total_price'))->first();

        //Setting the service name for displaying on checkout
        $label = $this->quoteSettings['truckload_label_as'] ?? '';
        $checkoutLabel = $label . $cheapestNormalService['transit'];

        $cheapestNormalService['service_name'] = !empty($label) ? $checkoutLabel : $cheapestNormalService['service_name'];
        $serviceArr['truckload'][] = $cheapestNormalService;
        //Add product level and handling level price
        $serviceArr = $this->addProductMarkup3pl($serviceArr, $productMarkup, $locId);
        return $this->addHandlingAmount3pl($serviceArr, $this->quoteSettings['handling_fee'] ?? 0, $locId);
    }


    /**
     * @param $locId
     * @param $shipmentRates
     * @return void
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
     * @param $minRate
     * @param $locId
     * @return mixed
     */
    public function getUpdatedMinRate($minRate, $locId)
    {
        $minRate['service_name'] = str_replace('(R)', '', $minRate['service_name']);
        $minRate['transit'] = str_replace('(R)', '', $minRate['transit'] ?? '');
        $minRate['accessorials'] = [];
        $minRate['description'] = '';
        $accessorialsFee = ($minRate['residentialFee'] ?? 0) + ($minRate['liftgateFee'] ?? 0);
        $minRate['total_price'] = $minRate['total_price'] - $accessorialsFee;

        $minRate['order_widget_details'][$locId]['service']['service_name'] = str_replace('(R)', '',
            $minRate['service_name']);
        $minRate['order_widget_details'][$locId]['service']['transit'] = str_replace('(R)', '',
            $minRate['transit'] ?? '');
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
            $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                array_column($liftgateArr, 'order_widget_details'));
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
     * If the string contains the word "Guaranteed", return "Guaranteed", otherwise return the string with the first letter capitalized
     *
     * @param serviceLevel
     */
    public function getServiceLevelString($serviceLevel)
    {
        return Str::contains($serviceLevel, 'Guaranteed') ? 'Guaranteed' : ucfirst($serviceLevel);
    }

    /**
     * @param string $label
     * @param string $transit
     * @param string $serviceLevel
     * @param $ratesResponse
     * @param $originAndItems
     * @param $locId
     * @return array
     */
    public function getNormalRates(string $label, string $transit, string $serviceLevel, $ratesResponse, $originAndItems, $locId): array
    {
        $normalPrice = ($this->isAlwaysLfg || $this->isLfgResidential) && $this->isAlwaysAppointmentDelivery ?
            $this->priceDetails['total_price'] :
            ($this->isLfgResidential || $this->isAlwaysLfg ? $this->priceDetails['total_price_with_lfg'] :
                ($this->isAlwaysAppointmentDelivery ? $this->priceDetails['total_price_without_accessorials'] + $this->priceDetails['appointmentDeliveryCharge'] : $this->priceDetails['total_price_without_accessorials'])
            );

        $serviceArr['normal'] = $this->getServiceArray3pl($label, $transit,
            $normalPrice, $serviceLevel, $this->currency);

        $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';

        $serviceArr['normal']['service_name'] = $this->isAutoResidential ?
            $serviceArr['normal']['service_name'] . $suffix : $serviceArr['normal']['service_name'];
        $serviceArr['normal']['description'] = $this->isAutoResidential ? ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
//        $serviceArr['normal']['residentialFee'] = $ratesResponse->surcharges->residentialFee ?? 0;
//        $serviceArr['normal']['liftgateFee'] = $ratesResponse->surcharges->liftgateFee ?? 0;
        $serviceArr['normal']['accessorialsFee'] = $this->priceDetails['liftgate'] + $this->priceDetails['appointmentDeliveryCharge'];

        $serviceArr['normal']['accessorials'] = $this->getAccessorials();
        $serviceArr['normal']['scac'] = strtolower($ratesResponse->serviceType);
        $serviceArr['normal'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['normal'],
            $ratesResponse->quoteId ?? "");
        $serviceArr['normal']['transit'] = $this->isAutoResidential ? $transit . $suffix : $transit;

        // For Order Widget
        $serviceArr['normal']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['normal'], $locId, $originAndItems);
//        // For Order Widget
//        $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
//        $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
//        $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];

        return $serviceArr['normal'];
    }

    /**
     * @param string $label
     * @param string $transit
     * @param string $serviceLevel
     * @param array $serviceArr
     * @param $ratesResponse
     * @param $originAndItems
     * @param $locId
     * @return array
     */
    public function getLiftgateAsOption(string $label, string $transit, string $serviceLevel, $ratesResponse, $originAndItems, $locId): array
    {
        $serviceArr['liftgate'] = $this->getServiceArray3pl($label, $transit,
            $this->priceDetails['total_price_without_accessorials'] + $this->priceDetails['liftgate'], $serviceLevel, $this->currency);

        $serviceArr['liftgate']['service_name'] = $this->isAutoResidential ? $serviceArr['liftgate']['service_name'] . ' (R|L)' : $serviceArr['liftgate']['service_name'] . ' (L)';
        $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
        $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
        $serviceArr['liftgate']['scac'] = strtolower($ratesResponse->serviceType);
        $serviceArr['liftgate'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['liftgate'],
            $ratesResponse->quoteId ?? "");
        $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $transit . ' (R|L)' : $transit . ' (L)';


        // For Order Widget
        $serviceArr['liftgate']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['liftgate'], $locId, $originAndItems);
//        $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
//        $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
//        $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];

        return $serviceArr['liftgate'];

    }

    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getAppointmentDeliveryAsOption($appointmentDeliveryPrice, string $label, string $transit, string $serviceLevel, $ratesResponse, $originAndItems, $locId)
    {
        $serviceArr['appointmentDel'] = $this->getServiceArray($label, $transit, $appointmentDeliveryPrice + $this->priceDetails['appointmentDeliveryCharge'], 1, 'AD', $this->currency);

        if ($this->isLfgResidential) {
            $suffix = ' (R|L|P)';
            $description = ' with residential,lift gate and appointment delivery';
        } else {
            $suffix = $this->isAutoResidential ? ' (R|P)' : ' (P)';
            $description = $this->isAutoResidential ? ' with residential and appointment delivery' : ' with appointment delivery';
        }

        if ($serviceArr['appointmentDel']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['appointmentDel']['service_name'] = $serviceArr['appointmentDel']['service_name'] . $suffix;
        }

        $serviceArr['appointmentDel']['description'] = $description;
        $serviceArr['appointmentDel']['accessorials'] = $this->isResidential ? ['R', 'P'] : ['P'];
        // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
        if ($this->isAlwaysLfg || $this->isLfgResidential) {
            $serviceArr['appointmentDel']['accessorials'][] = 'P';
        }

        $serviceArr['appointmentDel']['scac'] = $serviceLevel;
        $serviceArr['appointmentDel']['suffix'] = $suffix;
        $serviceArr['appointmentDel']['transit'] = $this->isAutoResidential ? $transit . ' (R|P)' : $transit . ' (P)';
        $serviceArr['appointmentDel'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['appointmentDel'],
            $ratesResponse->quoteId ?? "");

        // For Order Widget
        $serviceArr['appointmentDel']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['appointmentDel'], $locId, $originAndItems);

        return $serviceArr['appointmentDel'];
    }

    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getAppointmentDeliveryAndLfgAsOption(string $label, string $transit, string $serviceLevel, $ratesResponse, $originAndItems, $locId): array
    {
        $price = $this->priceDetails['total_price_with_lfg'] + $this->priceDetails['appointmentDeliveryCharge'];
        $serviceArr['appointmentDelWithLfg'] = $this->getServiceArray($label, $transit, $price, 1, 'LP', $this->currency);
        $serviceArr['appointmentDelWithLfg']['total_price'] = $this->addHandlingFee($serviceArr['appointmentDelWithLfg']['total_price'], $this->quoteSettings['handling_fee']);
        $suffix = $this->isAutoResidential ? ' (R|L|P)' : ' (L|P)';
        if ($serviceArr['appointmentDelWithLfg']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['appointmentDelWithLfg']['service_name'] = $serviceArr['appointmentDelWithLfg']['service_name'] . $suffix;
        }
        $serviceArr['appointmentDelWithLfg']['description'] = $this->isAutoResidential ? ' with residential,lift gate and appointment delivery' : ' with lift gate and appointment delivery';
        $serviceArr['appointmentDelWithLfg']['accessorials'] = $this->isResidential ? ['R', 'L', 'P'] : ['L', 'P'];
        $serviceArr['appointmentDelWithLfg']['scac'] = $serviceLevel;
        $serviceArr['appointmentDelWithLfg']['suffix'] = $suffix;
        $serviceArr['appointmentDelWithLfg']['transit'] = $this->isAutoResidential ? $transit . ' (R|L|P)' : $transit . ' (L|P)';
        $serviceArr['appointmentDelWithLfg'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['appointmentDelWithLfg'],
            $ratesResponse->quoteId ?? "");

        // For Order Widget
        $serviceArr['appointmentDelWithLfg']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['appointmentDelWithLfg'], $locId, $originAndItems);

        return $serviceArr['appointmentDelWithLfg'];
    }

    /**
     * @param $serviceArr
     * @param $locId
     * @param $originAndItems
     * @return mixed
     */
    public function additionalOptionsCheckoutWithOrd($serviceArr, $locId, $originAndItems)
    {
        // For Order Widget
        $ordWid['order_widget_details'][$locId] = $originAndItems;
        $ordWid['order_widget_details'][$locId]['service'] = $serviceArr;
        return $ordWid['order_widget_details'];

    }

}
