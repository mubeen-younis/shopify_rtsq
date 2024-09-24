<?php


namespace App\CustomClasses\FedexSmall;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\QuoteSettings;
use Illuminate\Support\Arr;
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

    public $isShipmentInternational;
    public $destination;
    public $isShipmentHazardous;
    public $oneRateLabel = "FedEx One Rate ";
    public $cheapestRateFromShipment;
    public $packagingEnabled;
    public $itemsPackaging;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];
        $this->isShipmentInternational = false;
        $this->destination = [];
        $this->cheapestRateFromShipment = [];
        $this->packagingEnabled = false;
        $this->itemsPackaging = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Fedex Small Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }


    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->packagingEnabled = $objectData['packagingEnabled'] ?? false;
        $this->itemsPackaging = $objectData['itemsPackaging'] ?? [];
        $this->destination = $objectData['destination'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();
        //For getting Connection settings
        $providers = $objectData['installedProviders'] ?? [];
        $this->connectionSettings = collect($providers)->where('installed_provider_id', $providerId)->first() ?? [];
        $this->connectionSettings = jsonDecode($this->connectionSettings['connection_settings'], true);
        if (blank($quoteSettings) || blank($this->connectionSettings)) {
            return [];
        }

        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        Log::info('Fedex Small Rates Response : ' . jsonEncode($originsRatesresponse));
        foreach ($originsRatesresponse as $locId => $types) {
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->isShipmentHazardous = data_get($allOriginAndItems, $locId . '.location_info.is_hazardous', false);
            $activeServices = $this->getActiveDomesticOrInternationalServices($originAndItems);
            $servicesArr = [];
            $boxesFee = $this->getBoxesFeeFromPackaging($locId);
            foreach ($types as $type => $servicesResponse) {
                $servicesResponse = jsonDecode($servicesResponse);
                if (self::isErrorExists($servicesResponse)) {
                    continue;
                }

                $serviceTypeArr = $this->getServicesRates($servicesResponse, $type, $activeServices, $locId, $originAndItems, $boxesFee);

                if (!blank($serviceTypeArr)) {
                    $servicesArr = array_merge($servicesArr, $serviceTypeArr);
                }

            }
            if (blank($servicesArr)) {
                continue;
            }
            $this->setCheapestFromShipment($servicesArr, $locId);
            $groups[$locId] = $servicesArr;
        }
        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->multiShipmentRates();
        } else {
            $this->rates = $this->singleShipmentRates($servicesArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small', $this->isMultiShipment);
        return $this->rates;

    }

    public function singleShipmentRates($rates)
    {
        return $rates;
    }

    /**
     * Returns multishipment rates
     * @return array
     */
    public function multiShipmentRates()
    {
        $shipmentsSum = collect($this->cheapestRateFromShipment)->sum('total_price');
        $orderWidgetDet = call_user_func_array('array_merge', array_column($this->cheapestRateFromShipment, 'order_widget_details'));
        $multiResp['multi'] = $this->getServiceArray(Constant::SMALL_MULTI_LABEL, '', $shipmentsSum);
        $multiResp['multi']['description'] = $this->isAutoResidential ? ' with residential delivery' : '';
        $multiResp['multi']['accessorials'] = $this->isAutoResidential || $this->isResidential ? ['R'] : [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDet;
        return array_values($multiResp);
    }


    public function getServicesRates($ratesResponse, $serviceType, $activeServices, $locId, $originAndItems, $boxesFee = [])
    {
        $isError = (isset($ratesResponse->HighestSeverity) && !isset($ratesResponse->RateReplyDetails)) ||
            (!isset($ratesResponse->q)) || isset($ratesResponse->Error) || isset($ratesResponse->q->Error);

        if ($isError) {
            return '';
        }
        $shipmentRates = [];
        $requestParams = ['req_type' => $serviceType, 'locId' => $locId, 'originAndItems' => $originAndItems, 'boxesFee' => $boxesFee];

        if (isset($ratesResponse->q)) {
            $services = $ratesResponse->q;
        } elseif (isset($ratesResponse->ServiceType)) {
            $services = $ratesResponse;
        } else {
            $services = $ratesResponse->RateReplyDetails;
        }


        if (isset($services->ServiceType)) {
            $rate = $this->setServiceRates($services, $activeServices, $ratesResponse, $requestParams);
            if (!blank($rate))
                $shipmentRates[] = $rate;
        } else {
            foreach ($services as $service) {
                $rate = $this->setServiceRates($service, $activeServices, $ratesResponse, $requestParams);
                if (!blank($rate))
                    $shipmentRates[] = $rate;
            }
        }
        return $shipmentRates;
    }


    public function setServiceRates($serviceDetail, $activeServices, $ratesResponse, $params = array())
    {
        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];
        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;
        $boxesFee = $params['boxesFee'] ?? [];

        [$monetaryValue, $serviceType, $calendarDaysTransit, $totalTransitDays, $deliveryDate] = $this->getFormattedResponseByAPIType($serviceDetail);

        $skipService = $this->skipService($serviceType, $calendarDaysTransit, $totalTransitDays);

        if ($params['req_type'] == 'one_rate') {
            $activeServices = $this->getOneRateServices();
        }

        if (!isset($monetaryValue['error']) && isset($serviceType) && !blank($activeServices) && !$skipService) {
            $monetaryValue = $monetaryValue + ($productMarkup);
            $markuppedPrice = $this->addCarrierServiceMarkupVal($monetaryValue, $serviceType);
            $price = $this->addHazardousFee($serviceType, $markuppedPrice, $this->isShipmentHazardous, $this->quoteSettings);
            $price = $this->addBoxFeeinQuotes($price, $params['req_type'], $boxesFee);
            $price = $this->addHandlingFee($price, $this->quoteSettings['handling_fee'] ?? 0);


            if ($monetaryValue > 0 && $this->isServiceEnabled($serviceType, $activeServices, $params['req_type'])) {
                $nameCond = array();
                if ($params['req_type'] == 'one_rate') {
                    $nameCond['replace'] = array('FedEx ' => $this->oneRateLabel);
                }
                $nameCond['type'] = $params['req_type'];

                $serviceName = $this->fedexSmallServiceNames($serviceType, $nameCond);
                /*May 6,2024,
                Ticket#2666001530
                Adds FedEx custom labels functionality
                */
                if ($params['req_type'] != 'one_rate') {
                    $serviceName = $this->getCarrierServiceLabel($serviceType, $serviceName, $nameCond);
                }

                $transitDate = $this->getDeliveryEstimates($deliveryDate, $totalTransitDays);
                /**
                 * Set the description line for the international services
                 */
                $description = $this->getIntServiceDescLine();
                // if the service description is not set then
                // check for the autodetect residential.
                if (empty($description)) {
                    $description = $this->isAutoResidential ? " with residential delivery" : "";
                }

                $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price, "", "", $this->currency);
                /*Auto residential means that the request has sent to address checker to check address vaidity*/
                $suffix = $this->isAutoResidential ? " (R)" : "";

                if ($price > 0) {
                    $serviceArr['service_name'] = $serviceArr['service_name'] . $suffix;
                }

                $serviceArr['description'] = $description;
                $serviceArr['accessorials'] = $this->isAutoResidential || $this->isResidential ? ['R'] : [];
                $serviceArr['service_type'] = $params['req_type'] ?? '';
                // For Order Widget
                $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
                $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr;
                $serviceArr['order_widget_details'] = $normOrdWidDet['order_widget_details'];
                return $serviceArr;

            }
        }

        return [];
    }


    /**
     * Checks Customer wants negotiated or non negotiated rates
     * @param $service
     * @return array
     */
    public function ratedShipmentDetails($service, $newAPI = false)
    {
        $ratesOption = $this->quoteSettings['negotiated_rates'] ?? 0;

        if ($newAPI) {
            $index = ($ratesOption == 1) ? 'ACCOUNT' : 'LIST';
            $selectedRates = optional($service)->{$index} ?? [];

        } else {
            $searchWord = ($ratesOption == 1) ? 'PAYOR_ACCOUNT' : 'PAYOR_LIST';
            $selectedRates = array_filter($service, function ($var) use ($searchWord) {
                return preg_match("/^$searchWord/", $var->ShipmentRateDetail->RateType);
            });

        }
        return $selectedRates;

    }


    /**
     * checks if we need this skip this service for any reason
     *
     * @param object $service
     *
     * @return boolean true if we need to skip service
     */
    public function skipService($serviceType, $calendarDaysTransit = 0, $transitTimeInDays = 0)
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

        if ($this->isShipmentHazardous && $this->quoteSettings['only_quote_ground_hazardous'] && !in_array($serviceType, $groundServices)) {
            return true;
        }

        if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($serviceType, $groundServices)) {

            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? $calendarDaysTransit : $transitTimeInDays;
            if ($transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
                $skip = true;
            }
        }
        return $skip;
    }

    public function getActiveDomesticOrInternationalServices($originAndItems)
    {
        $activeServices = array();
        /**
         * Check service selection whether it is from domestic or international
         * */
        if ($originAndItems['origin']['country'] != $this->destination['country']) {
            $this->isShipmentInternational = true;
        } else {
            $this->isShipmentInternational = false;
        }
        $activeServices = $this->isShipmentInternational ? (!empty($this->quoteSettings['services']['international']) ? $this->quoteSettings['services']['international'] : array()) : (!empty($this->quoteSettings['services']['domestic']) ? $this->quoteSettings['services']['domestic'] : array());
        return ProvidersHelperTrait::getEnabledServices($activeServices);
    }


    public function addCarrierServiceMarkupVal($monetaryValue, $serviceType)
    {
        $markupVal = $this->getCarrierServiceMarkupVal($serviceType, $this->quoteSettings['markups']);
        if (isset($markupVal) && $markupVal != null) {
            $price = $this->addMarkUpFee($monetaryValue, $markupVal);
        } else {
            $price = $monetaryValue;
        }
        return $price;
    }


    public function getCarrierServiceMarkupVal($code, $markup)
    {
        $type = $this->isShipmentInternational ? '_INT_mark' : '_mark';
        $index = $code . $type;
        $markupFee = $markup[$index] ?? 0;
        return $markupFee;
    }


    /**
     * @param $code
     * @param $serviceName
     * @return mixed
     */
    public function getCarrierServiceLabel($code, $serviceName, $nameCond)
    {
        try {
            $serviceLabelIndexName = $this->isShipmentInternational ? $code . '_INT_label' : $code . '_label';
            if ($code == "GROUND_HOME_DELIVERY") {
                $serviceLabelIndexName = $this->getHomeDeliveryServiceLabelAsIndex($nameCond['type'] ?? "");
            }
            return !empty($this->quoteSettings['labels_as'][$serviceLabelIndexName]) ? $this->quoteSettings['labels_as'][$serviceLabelIndexName] : $serviceName;
        } catch (\Exception|\Throwable $exception) {
            return $serviceName;
        }

    }


    public function getOneRateServices()
    {
        return ProvidersHelperTrait::getEnabledServices($this->quoteSettings['services']['one_rate'] ?? []);

    }


    /**
     * Check whether the service is enable on the quote settings
     *
     * @param $serviceType
     * @param $activeServices
     * @param $reqType
     *
     * @return bool
     */
    public function isServiceEnabled($serviceType, $activeServices, $reqType)
    {
        $premiumHDServices = ['date_certain' => 'HOME_DELIVERY_DATE_CERTAIN', 'evening' => 'HOME_DELIVERY_EVENING', 'appointment' => 'HOME_DELIVERY_APPOINTMENT'];
        // If there request type is available in the above array that mean the service is enabled on the quote settings.
        // the request only be fired when the service is enabled on the quote settings.
        $premiumIndex = $premiumHDServices[$reqType] ?? "";
        //if (isset($activeServices[$premiumIndex]) && !empty($activeServices[$premiumIndex])) {
        if (in_array($premiumIndex, $activeServices)) {
            $isEnabled = true;
        } else {
            $isEnabled = in_array($serviceType, $activeServices);
        }
        return $isEnabled;
    }


    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) || isset($ratesResponse->error) || blank($ratesResponse)) {
            Log::info('Fedex Small Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }


    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {

        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);
    }

    public function getDeliveryEstimates($deliveryDate, $totalTransitDays)
    {
        /**
         * Delivery estimation changed to date from days count
         *
         *
         * delivery_estimate_options == 1 means Don't display delivery estimates.
         * delivery_estimate_options == 2 means Display estimated number of days.
         * delivery_estimate_options == 3 means Display estimated delivery date.
         */
        $deliveryEstimates = "";

        if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
            $deliveryEstimates = " (" . Constant::DELIVERY_DAYS_LABEL . " " . $totalTransitDays . ")";
        } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
            $deliveryEstimates = " (" . Constant::DELIVERY_DATE_LABEL . " " . date('m-d-Y h:i A', strtotime($deliveryDate)) . ")";
        }

        return $deliveryEstimates;
    }

    public function getIntServiceDescLine()
    {
        $descriptionLine = '';
        // If origin country code is not equal to destination country code, it means international delivery.
        if ($this->isShipmentInternational) {
            $descriptionLine = !blank($this->quoteSettings['international_service_description']) ?
                $this->quoteSettings['international_service_description'] : $descriptionLine;
        }
        return $descriptionLine;
    }

    function fedexSmallServiceNames($rawService, $params = array())
    {
        switch ($rawService) {
            case 'FIRST_OVERNIGHT':
                $newName = 'FedEx First Overnight';
                break;
            case 'PRIORITY_OVERNIGHT':
                $newName = 'FedEx Priority Overnight';
                break;
            case 'STANDARD_OVERNIGHT':
                $newName = 'FedEx Standard Overnight';
                break;
            case 'FEDEX_2_DAY_AM':
                $newName = 'FedEx 2 Day AM';
                break;
            case 'FEDEX_2_DAY':
                $newName = 'FedEx 2 Day';
                break;
            case 'FEDEX_EXPRESS_SAVER':
                $newName = 'FedEx Express Saver';
                break;
            case 'FEDEX_GROUND':
                $newName = ($this->isShipmentInternational) ? 'FedEx International Ground' : 'FedEx Ground';
                break;
            case 'GROUND_HOME_DELIVERY':
                $newName = $this->getHomeDeliveryServiceLabel($params['type']);
                break;
            case 'INTERNATIONAL_DISTRIBUTION_FREIGHT':
                $newName = 'FedEx International Distribution Freight';
                break;
            case 'INTERNATIONAL_ECONOMY':
                $newName = 'FedEx International Economy';
                break;
            case 'INTERNATIONAL_ECONOMY_DISTRIBUTION':
                $newName = 'FedEx International Economy Distribution';
                break;
            case 'INTERNATIONAL_ECONOMY_FREIGHT':
                $newName = 'FedEx International Economy Freight';
                break;
            case 'INTERNATIONAL_FIRST':
                $newName = 'FedEx International First';
                break;
            case 'INTERNATIONAL_PRIORITY':
                $newName = 'FedEx International Priority';
                break;
            case 'INTERNATIONAL_PRIORITY_DISTRIBUTION':
                $newName = 'FedEx International Priority Distribution';
                break;
            case 'INTERNATIONAL_PRIORITY_FREIGHT':
                $newName = 'FedEx International Priority Freight';
                break;
            case 'SMART_POST':
                $newName = 'FedEx SmartPost';
                break;
            default:
                $newName = preg_replace('/([A-Z])/', ' $1', $rawService);
                break;
        }
        if (!empty($params['replace'])) {
            foreach ($params['replace'] as $search => $replace) {
                $newName = str_replace($search, $replace, $newName);
            }
        }
        return $newName;
    }

    /**
     * There are multiple types for home delivery services,
     * so we need to get the label based on the service type.
     *
     * @param $type
     *
     * @return string
     */
    public function getHomeDeliveryServiceLabel($type)
    {
        switch ($type) {
            case 'date_certain':
                $name = 'FedEx Date Certain Home Delivery'; // Home deliver premium service
                break;
            case 'evening':
                $name = 'FedEx Evening Home Delivery'; // Home deliver premium service
                break;
            case 'appointment':
                $name = 'FedEx Appointment Home Delivery'; // Home deliver premium service
                break;
            default:
                $name = 'FedEx Home Delivery'; // Home deliver standard service
                break;
        }

        return $name;
    }


    /**
     * There are multiple types for home delivery services,
     * so we need to get the label based on the service type.
     *
     * @param $type
     *
     * @return string
     */
    public function getHomeDeliveryServiceLabelAsIndex($type): string
    {
        switch ($type) {
            case 'date_certain':
                $index = 'HOME_DELIVERY_DATE_CERTAIN_label'; // Home deliver premium service
                break;
            case 'evening':
                $index = 'HOME_DELIVERY_EVENING_label'; // Home deliver premium service
                break;
            case 'appointment':
                $index = 'HOME_DELIVERY_APPOINTMENT_label'; // Home deliver premium service
                break;
            default:
                $index = 'GROUND_HOME_DELIVERY_label'; // Home deliver standard service
                break;
        }

        return $index;
    }

    public function checkPrice($price)
    {
        $type = gettype($price);
        switch ($type) {
            case 'integer':
                $price = $price;
                break;
            case 'double':
                $price = $price * 100;
                break;
            case 'float':
                $price = $price * 100;
                break;
        }
        return $price;
    }

    public function getBoxesFeeFromPackaging($locId)
    {
        $boxesFeeArr = [];
        $shipmentPackaging = $this->itemsPackaging[$locId] ?? [];
        $packaging = $shipmentPackaging['boxes'] ?? [];
        $oneRatePackaging = $shipmentPackaging['fedex_one_rate']['boxes'] ?? [];

        // For Custom Boxes
        if (!blank($packaging)) {
            $packagingFee = 0;
            foreach ($packaging as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $packagingFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['simple'] = $packagingFee;
        }

        // For One Rate Boxes
        if (!blank($oneRatePackaging)) {
            $oneRatePackagingFee = 0;
            foreach ($oneRatePackaging as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $oneRatePackagingFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['one_rate'] = $oneRatePackagingFee;
        }

        return $boxesFeeArr;
    }


    public function addBoxFeeinQuotes($price, $boxType, $boxesFee)
    {

        if ($boxType == Constant::ONE_RATE) {
            if (isset($boxesFee['one_rate'])) {
                return $price + $boxesFee['one_rate'];
            }
        }

        if (isset($boxesFee['simple'])) {
            return $price + $boxesFee['simple'];
        }

        return $price;
    }

    public function setCheapestFromShipment($shipmentRates, $locId)
    {
        $rates = collect($shipmentRates);
        $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
        $this->cheapestRateFromShipment[$locId] = $minRate;
    }

    protected function getFormattedResponseByAPIType($serviceDetail)
    {

        if (isset($this->connectionSettings['api_type']) && $this->connectionSettings['api_type'] == "new") {

            $rateDetails = $serviceDetail->ratedShipmentDetails ?? [];

            $rateDetails = $this->ratedShipmentDetails($rateDetails, true);

            $monetaryValue = $rateDetails->totalNetCharge ?? 0;

            if (
                isset($this->currency) &&
                isset($rateDetails->currency) &&
                $this->currency != $rateDetails->currency) {
                $this->currency = $rateDetails->currency;
            }

            $serviceType = $serviceDetail->serviceType;

            $calendarDaysTransit = $serviceDetail->operationalDetail->calenderDaysInTransit ?? 0;
            $totalTransitDays = $serviceDetail->operationalDetail->totalTransitTimeInDays ?? 0;
            $deliveryDate = $serviceDetail->operationalDetail->deliveryDate ?? "";

        } else {

            $service = $serviceDetail->RatedShipmentDetails ?? array('error' => 'error');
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

            $serviceType = $serviceDetail->ServiceType;
            $calendarDaysTransit = $serviceDetail->CalenderDaysInTransit ?? 0;
            $totalTransitDays = $serviceDetail->totalTransitTimeInDays ?? 0;
            $deliveryDate = $serviceDetail->DeliveryTimestamp ?? "";


        }

        return [$monetaryValue, $serviceType, $calendarDaysTransit, $totalTransitDays, $deliveryDate];
    }

}
