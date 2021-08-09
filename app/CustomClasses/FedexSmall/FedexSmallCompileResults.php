<?php


namespace App\CustomClasses\FedexSmall;

use App\Http\Traits\ProvidersHelperTrait;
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

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        return (new self())->getCompiledRates($response, $providerId, $objectData);
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->destination = $objectData['destination'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();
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
            $this->isShipmentHazardous = data_get($allOriginAndItems, $locId . '.location_info.is_hazardous', false);
            $activeServices = $this->getActiveDomesticOrInternationalServices($originAndItems);
            $serviceArr = [];
            foreach ($types as $type => $servicesResponse) {
                $servicesResponse = jsonDecode($servicesResponse);
                if (self::isErrorExists($servicesResponse)) {
                    continue;
                }
                $this->getServicesRates($servicesResponse, $type, $activeServices, $locId, $originAndItems);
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


    public function getServicesRates($ratesResponse, $serviceType, $activeServices, $locId, $originAndItems)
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
        if (isset($services->ServiceType)) {
            $this->setServiceRates($services, $activeServices, $ratesResponse, array('req_type' => $serviceType, 'locCode' => $originAndItems));
        } else {
            foreach ($services as $service) {
                $this->setServiceRates($service, $activeServices, $ratesResponse, array('req_type' => $serviceType, 'locCode' => $originAndItems));
            }
        }
    }


    public function setServiceRates($serviceDetail, $activeServices, $ratesResponse, $params = array())
    {
        dd(123, $this->quoteSettings);
        $result = true;
        $service = isset($serviceDetail->RatedShipmentDetails) ? $serviceDetail->RatedShipmentDetails : array('error' => 'error');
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
        $skipService = $this->skipService($serviceDetail);
        if ($params['req_type'] == 'one_rate') {
            $activeServices = $this->getOneRateServices();
        }

        if (!isset($monetaryValue['error']) && isset($serviceDetail->ServiceType) && !blank($activeServices) && !$skipService) {
            $markuppedPrice = $this->addCarrierServiceMarkupVal($monetaryValue, $serviceDetail->ServiceType);
            $price = $this->addHandlingFee($markuppedPrice, $this->quoteSettings['handling_fee'] ?? 0);
            $price = $this->addHazardousFee($serviceDetail->ServiceType, $price, $this->isShipmentHazardous, $this->quoteSettings);

//            if (array_key_exists($serviceDetail->ServiceType, $activeServices)) {
            if ($this->isServiceEnabled($serviceDetail->ServiceType, $activeServices, $params['req_type'])) {
                $nameCond = array();
                if ($params['req_type'] == 'one_rate') {
                    $nameCond['replace'] = array('FedEx ' => 'FedEx One Rate ');
                }
                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->fedexSmallServiceNames($serviceDetail->ServiceType, $nameCond);
                $price = $this->checkPrice($price);

                if (isset($serviceDetail->DeliveryTimestamp) || isset($serviceDetail->totalTransitTimeInDays)) {
                    if (isset($this->quoteSettings['delivery_estimate']) && $this->quoteSettings['delivery_estimate'] == 2) {
                        $transitDate = " (Estimated number of days until delivery is " . $serviceDetail->totalTransitTimeInDays . ")";
                    } elseif (isset($this->quoteSettings['delivery_estimate']) && $this->quoteSettings['delivery_estimate'] == 1) {
                        $transitDate = " (Estimated delivery date is " . date('m-d-Y \b\y h:i A', strtotime($serviceDetail->DeliveryTimestamp)) . ")";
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
                    $description = $this->isAutoResidential ? 'with residential delivery' : null;
                }
                $labelSufes = isset($this->labelSufex) ? $this->labelSufex : '';
                $serviceCode = $this->getUnqServiceCode($serviceDetail->ServiceType, 'sm');
                # only for $this->boxSizingObj->multiReqPkg enabled stores
                # @ticket 4006
                if ($this->boxSizingObj->multiReqPkg) {
                    $isAirService = in_array($serviceDetail->ServiceType, $this->airServices);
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
                        's_type' => $this->isAutoResidential ? 'r' : null,
                        'scac_code' => $serviceDetail->ServiceType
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
                        's_type' => $this->isAutoResidential ? 'r' : null,
                        'scac_code' => $serviceDetail->ServiceType
                    );
                }

            }
        }
        return $result;
    }


    /**
     * Checks Customer wants negotiated or non negotiated rates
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
        if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->ServiceType, $groundServices)) {
            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->TransitTimeInDays) ? $service->TransitTimeInDays : 0);
            if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->ServiceType, $groundServices) && $transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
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
        $markupPrefix = "fedex_";
        $type = $this->isShipmentInternational ? '_markup_international' : '_markup';
        $index = $markupPrefix . strtolower($code) . $type;
        $markupFee = $markup[$index];
        return $markupFee;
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
        if (!empty($activeServices[$premiumHDServices[$reqType]])) {
            $isEnabled = true;
        } else {
            $isEnabled = array_key_exists($serviceType, $activeServices);
        }

        return $isEnabled;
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


    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        try {
            $sum = collect(array_column($array, $column));
            return $sum->sum($toSumColumn);
        } catch (\Exception $exception) {
            // dd(2, $array, $column, $toSumColumn);
        }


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

    public function getIntServiceDescLine()
    {
        $descriptionLine = '';
        // If origin country code is not equal to destination country code, it means international delivery.
        if ($this->isShipmentInternational) {
            $descriptionLine = !blank($this->quoteSettings['international_service_description']) ?
                $this->quoteSettings['international_services_description'] : $descriptionLine;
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

}
