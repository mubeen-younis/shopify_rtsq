<?php


namespace App\CustomClasses\FedexSmall;

use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FedexSmallCompileResults extends FedexSmall
{
    public $rates;
    public $isMultiShipment;
    public $priceDetails;
    public $quoteSettings;
    public $isResidential;
    public $currency;
    public $orderWidgetDetails;
    /**
     * @var false
     * Automatically detect residential addresses
     */
    public $isAutoResidential;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        return (new self())->getCompiledRates($response, $providerId, $objectData);
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();
        $activeServices = [];
        if (blank($quoteSettings)) {
            return [];
        }
        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesresponse as $locId => $types) {
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->orderWidgetDetails[$locId] = $originAndItems;
            $serviceArr = [];
            foreach ($types as $type => $servicesResponse) {
                $servicesResponse = jsonDecode($servicesResponse);

                if (self::isErrorExists($servicesResponse)) {
                    continue;
                }
                $this->getRatesServiceArray($servicesResponse, $type, $activeServices, $locId, $originAndItems);
            }

            if (blank($serviceArr)) {
                continue;
            }
            $groups[$locId] = $serviceArr;
        }

        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = $this->singleShipmentRates($serviceArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates);
        return $this->rates;

    }

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }

    public function getRatesServiceArray($ratesResponse, $serviceType, $activeServices, $locId, $originAndItems)
    {
        $isError = (isset($ratesResponse->HighestSeverity) && !isset($ratesResponse->RateReplyDetails)) ||
            (!isset($ratesResponse->q)) || isset($ratesResponse->Error) || isset($ratesResponse->q->Error);

        if ($isError) {
            return '';
        }

        if (isset($ratesResponse->q)) {
            $services = $ratesResponse->q;
        } elseif (isset($ratesResponse->ServiceType)) {
            $services = $ratesResponse;
        } else {
            $services = $ratesResponse->RateReplyDetails;
        }
        dd(123, $serviceType, $ratesResponse);
        if (isset($services->ServiceType)) {
            $this->setServiceRates($services, $activeServices, $ratesResponse, array('req_type' => $serviceType, 'locCode' => $originAndItems));
        } else {
            foreach ($services as $service) {
                $this->setServiceRates($service, $activeServices, $ratesResponse, array('req_type' => $serviceType, 'locCode' => $originAndItems));
            }
        }
    }

    public function setServiceRates($serviceRates, $activeServices, $group, $params = array())
    {
        $result = true;
        $service = isset($serviceRates->RatedShipmentDetails) ? $serviceRates->RatedShipmentDetails : array('error' => 'error');
        $service = $this->ratedShipmentDetails($service);
        $service = reset($service);
        $monetaryValue = (isset($service->ShipmentRateDetail->TotalNetCharge->Amount)) ?
            $service->ShipmentRateDetail->TotalNetCharge->Amount :
            ((isset($service->RatedPackages->PackageRateDetail->NetCharge->Amount)) ? $service->RatedPackages->PackageRateDetail->NetCharge->Amount : array('error' => 'error'));
        if (
            isset($this->currency) &&
            isset($service->ShipmentRateDetail->TotalBaseCharge->Currency) &&
            $this->currency != $service->ShipmentRateDetail->TotalBaseCharge->Currency) {
            $this->currency = $service->ShipmentRateDetail->TotalBaseCharge->Currency;
        }
        //  $skipService = false then we dont need to skip this service
        //  if there is no any error and we dont need to skip this service
        // TODO:
        $skipService = $this->skipService($serviceRates);

        if ($params['req_type'] == 'one_rate') {
            $activeServices = array_merge(array(), $this->onerate['services']);
            //$activeServices = array_merge($activeServices, $this->onerate['services']);
        }

        if (!isset($monetaryValue['error']) && isset($serviceRates->ServiceType) && is_array($activeServices) && !$skipService) {

            $markupVal = $this->carrierServiceMarkupVal($serviceRates->ServiceType, $this->quoteSettings['markup']);

            if (isset($markupVal) && $markupVal != null) {
                $price = $this->addMarkUpFee($monetaryValue, $markupVal);
            } else {
                $price = $monetaryValue;
            }
            $price = $this->addHandlingFee($price, $this->quoteSettings['carrier_handling_fee']);
            $price = $this->addHazardousFee($serviceRates->ServiceType, $price, $group->hazardous_meterial, $this->quoteSettings);

//            if (array_key_exists($serviceRates->ServiceType, $activeServices)) {
            if ($this->isServiceEnabled($serviceRates->ServiceType, $activeServices, $params['req_type'])) {
                $nameCond = array();
                if ($params['req_type'] == 'one_rate') {
                    $nameCond['replace'] = array('FedEx ' => 'FedEx One Rate ');
                }
                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->fedexSmallServiceNames($serviceRates->ServiceType, $nameCond);
                $price = $this->check_price($price);
                if (floatval($price) < 1) {
                    $result = 'Zero price';
                } else {

                    if (isset($serviceRates->DeliveryTimestamp) || isset($serviceRates->totalTransitTimeInDays)) {
                        if (isset($this->quoteSettings['delivery_estimate']) && $this->quoteSettings['delivery_estimate'] == 2) {
                            $transitDate = " (Estimated number of days until delivery is " . $serviceRates->totalTransitTimeInDays . ")";
                        } elseif (isset($this->quoteSettings['delivery_estimate']) && $this->quoteSettings['delivery_estimate'] == 1) {
                            $transitDate = " (Estimated delivery date is " . date('m-d-Y \b\y h:i A', strtotime($serviceRates->DeliveryTimestamp)) . ")";
                        }
                    }
                    $serviceName = $serviceName . $transitDate;
                    /**
                     * Set the description line for the international services
                     */
                    $description = $this->getIntServiceDescLine();
                    // if the service description is note set then
                    // check for the autodetect residential.
                    if (empty($description)) {
                        $description = $this->autoDetectResedential ? 'with residential delivery' : null;
                    }
                    $labelSufes = isset($this->labelSufex) ? $this->labelSufex : '';
                    $serviceCode = $this->getUnqServiceCode($serviceRates->ServiceType, 'sm');
                    # only for $this->boxSizingObj->multiReqPkg enabled stores
                    # @ticket 4006
                    if ($this->boxSizingObj->multiReqPkg) {
                        $isAirService = in_array($serviceRates->ServiceType, $this->airServices);
                        $this->rates[] = array(
                            'service_name' => $serviceName . $labelSufes,
                            'service_code' => ($params['req_type'] == 'one_rate') ? $serviceCode . '_onerate' :
                                ($isAirService ? $serviceCode . '_air' : $serviceCode . '_normal'),
                            'total_price' => $price,
                            'req_type' => $isAirService == 1 && $params['req_type'] == 'normal' ? 'air' : ($params['req_type'] == 'one_rate' ? 'onerate' : $params['req_type']),
                            'currency' => $this->currency,
                            /*
                             * s-type is later used for multishipment small apps scenario to show (R) with Shipping if any
                             * service uses autoDetectResidential and furthermore description is being added for single shipment as well.
                             * author Eniture|Ammar
                             * dated 2020-Feb-18
                             */
                            'description' => (isset($description)) ? $description : '',
                            's_type' => $this->autoDetectResedential ? 'r' : null,
                            'scac_code' => $serviceRates->ServiceType
                        );
                    } else {
                        $this->rates[] = array(
                            'service_name' => $serviceName . $labelSufes,
                            'service_code' => ($params['req_type'] == 'one_rate') ? $serviceCode . '_onerate' : $serviceCode,
                            'total_price' => $price,
                            'req_type' => $params['req_type'] == 'one_rate' ? 'onerate' : $params['req_type'],
                            'currency' => $this->currency,
                            /*
                             * s-type is later used for multishipment small apps scenario to show (R) with Shipping if any
                             * service uses autoDetectResidential and furthermore description is being added for single shipment as well.
                             * author Eniture|Ammar
                             * dated 2020-Feb-18
                             */
                            'description' => (isset($description)) ? $description : '',
                            's_type' => $this->autoDetectResedential ? 'r' : null,
                            'scac_code' => $serviceRates->ServiceType
                        );
                    }
                }
            }
        }
        return $result;
    }


    /**
     * @param $service
     * @return array
     */
    public function ratedShipmentDetails($service)
    {
        $ratesOption = isset($this->quoteSettings['negotiate_fedex_small']) ? $this->quoteSettings['negotiate_fedex_small'] : 0;
        $searchword = ($ratesOption == 1) ? 'PAYOR_ACCOUNT' : 'PAYOR_LIST';
        $selectedRates = array_filter($service, function ($var) use ($searchword) {
            return preg_match("/^$searchword/", $var->ShipmentRateDetail->RateType);
        });
        return $selectedRates;
    }


    /**
     * checks if we need this skip this service for any reason
     *
     * @param object $service
     *
     * @return boolean true if we need to skip service
     */
    public function skipService($service)
    {
        $skip = false;
        //if we need to skip service on the basis of max transit days
        $groundServices = array(
            'FEDEX_GROUND',
            'GROUND_HOME_DELIVERY',
            // Premium Services Ticket#186818001
//            'HOME_DELIVERY_DATE_CERTAIN',
//            'HOME_DELIVERY_EVENING',
//            'HOME_DELIVERY_APPOINTMENT',
        );
        if ( !empty($this->quoteSettings['tansit_days_limit']) && in_array($service->ServiceType, $groundServices)) {
            $transitDays = ($this->quoteSettings['transit_days_type'] == 'cl') ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->TransitTimeInDays) ? $service->TransitTimeInDays : 0);
            if (!empty($this->quoteSettings['tansit_days_limit']) && in_array($service->ServiceType, $groundServices) && $transitDays > 0 && $transitDays > $this->quoteSettings['tansit_days_limit']) {
                $skip = true;
            }
        }
        return $skip;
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
        foreach ($surchargeDetail as $accessor) {
            if ($accessor->SurchargeType == 'LIFTGATE_DELIVERY' && !empty($accessor->Amount->Amount)) {
                $this->priceDetails['liftgate'] = $accessor->Amount->Amount;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $accessor->Amount->Amount;
            }
        }
    }

    public function getServiceArray($label, $transit, $servicePrice, $serviceCount, $type)
    {
        try {
            return [
                'service_name' => $label . $transit,
                'service_code' => Str::orderedUuid()->toString(),
                'total_price' => $servicePrice,
                'currency' => $this->currency
            ];
        } catch (\Exception $exception) {
            // dd($servicePrice, $exception);
        }

    }


    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) || isset($ratesResponse->error)) {
            Log::info('Fedex Small Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }

    public function sumServiceRatesForMultiSHip($groups)
    {
        /*
         * Grouping Services According to Service Type
         *
         * e.g fedex_freight_priority
         * */
        $filteredArray = [];
        foreach ($groups as $locId => $services) {
            foreach ($services as $serviceType => $rates) {
                $filteredArray[$serviceType][] = $rates;
            }

        }
        $multiResp = [];
        $normalPrioritySum = 0;
        $liftgatePrioritySum = 0;
        $holdAtTermPrioritySum = 0;
        /*
         * Checking if customer enabled fedex priority and fedex priority is there in results
         *
         * Making SUm of all priorities service types e.g normal,liftgate,hold at terminal
         * */
        if (isset($filteredArray['fedex_freight_priority'])) {
            $priorityArray = $filteredArray['fedex_freight_priority'];
            $normalPrioritySum = self::sumQuoteTypes($priorityArray, 'normal', 'total_price');
            if ($normalPrioritySum > 0) {
                $normalArr = array_column($priorityArray, 'normal');
                $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
                $multiResp['normal'] = $this->getServiceArray('Freight', '', $normalPrioritySum, 1, 'ms');
                $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
                $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
                $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
                $multiResp['normal']['accessorials'] = $this->getAccessorials();
                $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
            }
            $liftgatePrioritySum = self::sumQuoteTypes($priorityArray, 'liftgate', 'total_price');
            if ($liftgatePrioritySum > 0 && $this->lfgAsOptionEnable) {
                $liftgateArr = array_column($priorityArray, 'liftgate');
                $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray('Freight', '', $liftgatePrioritySum, 1, 'ms');
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }
            $holdAtTermPrioritySum = self::sumQuoteTypes($priorityArray, 'hold_at_term', 'total_price');
            if ($holdAtTermPrioritySum > 0 && $this->holdAtTerminal) {
                $holdAtTermArr = array_column($priorityArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge', array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray('Freight', '', $holdAtTermPrioritySum, 1, 'ms');
                $multiResp['hold_at_term']['service_name'] = $multiResp['hold_at_term']['service_name'] . ' (T)';
                $multiResp['hold_at_term']['description'] = '';
                $multiResp['hold_at_term']['accessorials'] = ['T'];
                $multiResp['hold_at_term']['order_widget_details'] = $holdAtTermOrderWidgetDet;
            }
        }
        /*
         * Checking if Fedex Economy Service is there
         *
         *
         * if fedex economies normal service sum is less than fedex priorities normal service sum then overriding the data of multiresponse of normal
            * if fedex economies liftgate service sum is less than fedex priorities liftgate service sum then overriding the data of multiresponse of liftgate

         * */
        if (isset($filteredArray['fedex_freight_economy'])) {
            $economyArray = $filteredArray['fedex_freight_economy'];
            $normalEconomySum = self::sumQuoteTypes($economyArray, 'normal', 'total_price');
            if ($normalEconomySum > 0 && ($normalPrioritySum == 0 || $normalPrioritySum > $normalEconomySum)) {
                $normalArr = array_column($economyArray, 'normal');
                $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
                $multiResp['normal'] = $this->getServiceArray('Freight', '', $normalEconomySum, 1, 'ms');
                $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
                $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
                $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
                $multiResp['normal']['accessorials'] = $this->getAccessorials();
                $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
            }
            $liftgateEconomySum = self::sumQuoteTypes($economyArray, 'liftgate', 'total_price');
            if (($liftgateEconomySum > 0 && $this->lfgAsOptionEnable) && ($liftgatePrioritySum == 0 || $liftgatePrioritySum > $liftgateEconomySum)) {
                $liftgateArr = array_column($economyArray, 'liftgate');
                $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray('Freight', '', $liftgateEconomySum, 1, 'ms');
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }
            $holdAtTermEconomySum = self::sumQuoteTypes($economyArray, 'hold_at_term', 'total_price');
            if (($holdAtTermEconomySum > 0 && $this->holdAtTerminal) && ($holdAtTermPrioritySum == 0 || $holdAtTermPrioritySum > $holdAtTermEconomySum)) {
                $holdAtTermArr = array_column($economyArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge', array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray('Freight', '', $holdAtTermEconomySum, 1, 'ms');
                $multiResp['hold_at_term']['service_name'] = $multiResp['hold_at_term']['service_name'] . ' (T)';
                $multiResp['hold_at_term']['description'] = '';
                $multiResp['hold_at_term']['accessorials'] = ['T'];
                $multiResp['hold_at_term']['order_widget_details'] = $holdAtTermOrderWidgetDet;
            }
        }
        return array_values($multiResp);
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        try {
            $sum = collect(array_column($array, $column));
            return $sum->sum($toSumColumn);
        } catch (\Exception $exception) {
            // dd(2, $array, $column, $toSumColumn);
        }


    }

    public function getFedexServiceType($serviceName)
    {
        $serviceTitle = '';
        switch (strtoupper($serviceName)) {
            case 'FEDEX_FREIGHT_ECONOMY':
                $serviceTitle = 'Economy';
                break;
            case 'FEDEX_FREIGHT_PRIORITY':
                $serviceTitle = 'Priority';
                break;
            default:
                $serviceTitle = ucwords(str_replace("_", " ", $serviceName));
        }
        return $serviceTitle;
    }

    public function getDeliveryEstimates($ratesResponse)
    {
        /**
         * Delivery estimation changed to date from days count
         *
         *
         * delivery_estimate_options == 1 means Don't display delivery estimates.
         * delivery_estimate_options == 2 means Display estimated number of days.
         * delivery_estimate_options == 3 means Display estimated delivery date.
         */
        if ($this->quoteSettings['delivery_estimate_options'] == 3) {
            try {
                $dateTimeObj = new \DateTime($ratesResponse->deliveryTimestamp);
                $deliveryEstimates = " (Estimated transit date " . $dateTimeObj->format('Y-m-d \b\y h:i A') . ")";
            } catch (\Exception $e) {
                if ($_GET['show_error']) {
                    echo 'Error while creating datetime object for delivery estimation, thank you for your patience';
                }
            }
        } elseif ($this->quoteSettings['delivery_estimate_options'] == 2) {
            $deliveryEstimates = " (Estimated transit time of " . $ratesResponse->totalTransitTimeInDays . " business days.)";
        } else {
            $deliveryEstimates = '';
        }
        return $deliveryEstimates;
    }


}
