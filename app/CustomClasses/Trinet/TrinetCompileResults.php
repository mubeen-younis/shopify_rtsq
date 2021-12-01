<?php

namespace App\CustomClasses\Trinet;

use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TrinetCompileResults extends Trinet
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

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Trinet SMall Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->packagingEnabled = $objectData['packagingEnabled'] ?? false;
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
            $activeServices = $this->getActiveFedexOrPurolatorServices();
            $servicesArr = [];
            $types = jsonDecode($types);
            $ratesResponse = optional($types->$locId)->q;
            if (empty($ratesResponse)) {
                return [];
            }

            $serviceTypeArr = $this->getServicesRates($ratesResponse, '', $activeServices, $locId, $originAndItems);

            if (!blank($serviceTypeArr)) {
                $servicesArr = array_merge($servicesArr, $serviceTypeArr);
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

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small');
        return $this->rates;
    }

    public function singleShipmentRates($rates)
    {
        return $rates;
    }

    public function multiShipmentRates()
    {
        $shipmentsSum = collect($this->cheapestRateFromShipment)->sum('total_price');
        $orderWidgetDet = call_user_func_array('array_merge', array_column($this->cheapestRateFromShipment, 'order_widget_details'));

        $multiResp['multi'] = $this->getServiceArray('Parcel', '', $shipmentsSum);
        $multiResp['multi']['description'] = $this->isAutoResidential ? ' with residential delivery' : '';
        $multiResp['multi']['accessorials'] = $this->isAutoResidential ? ['R'] : [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDet;

        return array_values($multiResp);
    }

    public function getServicesRates($ratesResponse, $serviceType, $activeServices, $locId, $originAndItems)
    {
        $shipmentRates = [];
        foreach ($ratesResponse as $type => $servicesResponse) {
            $requestParams = ['req_type' => $type, 'locId' => $locId, 'originAndItems' => $originAndItems];

            Log::info('Trinet Express Response By Type : ' . $type . ' :' . jsonEncode($servicesResponse));
            if (self::isErrorExists($servicesResponse)) {
                continue;
            }

            $rate = $this->setServiceRates($servicesResponse, $activeServices, $servicesResponse, $requestParams);
            if (!blank($rate)) {
                $shipmentRates[] = $rate;
            }
        }

        return $shipmentRates;
    }

    public function setServiceRates($serviceDetail, $activeServices, $ratesResponse, $params = array())
    {

        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];

        $monetaryValue = (isset($serviceDetail->cust_total_net_charge)) ?
        $serviceDetail->cust_total_net_charge : array('error' => 'error');

        if (
            isset($this->currency) &&
            isset($serviceDetail->currency) &&
            $this->currency != $serviceDetail->currency) {
            $this->currency = $serviceDetail->currency;
        }

        //  $skipService = false then we dont need to skip this service
        //  if there is no any error and we dont need to skip this service
        $skipService = $this->skipService($serviceDetail);

        if (!isset($monetaryValue['error']) && isset($serviceDetail->shipping_service) && !blank($activeServices) && !$skipService) {
            $price = $this->addHandlingFee($monetaryValue, $this->quoteSettings['handling_fee'] ?? 0);
            $price = $this->addHazardousFee($serviceDetail->shipping_service, $price, $this->isShipmentHazardous, $this->quoteSettings);
            if ($this->isServiceEnabled($serviceDetail->shipping_service, $activeServices)) {
                $nameCond = array();

                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->trinetServiceNames($serviceDetail->shipping_service, $nameCond);
                $transitDate = $this->getDeliveryEstimates($serviceDetail);
                // if the service description is note set then
                // check for the autodetect residential.
                if (empty($description)) {
                    $description = $this->isAutoResidential ? 'with residential delivery' : null;
                }

                $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price);
                $serviceArr['description'] = $description;
                $serviceArr['accessorials'] = $this->isAutoResidential ? ['R'] : [];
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
            'FEDEX_GROUND_HOME_DELIVERY',
            'PUROLATOR_GROUND',
        );

        if ($this->isShipmentHazardous && $this->quoteSettings['only_quote_ground_hazardous'] && !in_array($service->shipping_service, $groundServices)) {
            return true;
        }

        if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->shipping_service, $groundServices)) {
            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->transitDays) ? $service->transitDays : 0);

            if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->shipping_service, $groundServices) && $transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
                $skip = true;
            }
        }

        return $skip;
    }

    public function getActiveFedexOrPurolatorServices()
    {
        $allServices = array();
        /**
         * Check service selection from fedex and purolator services
         * */
        $allServices = array_merge(!empty($this->quoteSettings['services']['fedex']) ? $this->quoteSettings['services']['fedex'] : [], !empty($this->quoteSettings['services']['purolator']) ? $this->quoteSettings['services']['purolator'] : []);

        return ProvidersHelperTrait::getEnabledServices($allServices);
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
    public function isServiceEnabled($serviceType, $activeServices)
    {
        return in_array($serviceType, $activeServices);
    }

    public function getServiceArray($label, $transit, $servicePrice)
    {
        try {
            return [
                'service_name' => $label . $transit,
                'service_code' => Str::orderedUuid()->toString(),
                'total_price' => $servicePrice,
                'currency' => $this->currency,
            ];
        } catch (\Exception $exception) {
            Log::info('Exception on Getting Service');
        }
    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) || isset($ratesResponse->error) || blank($ratesResponse)) {
            Log::info('Trinet Express Rates Error ' . jsonEncode($ratesResponse));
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

    public function getDeliveryEstimates($serviceDetail)
    {
        /**
         * Delivery estimation changed to date from days count
         */
        $deliveryEstimates = "";

        if (isset($serviceDetail->transitDays)) {
            $deliveryEstimates = " (Estimated transit time of " . $serviceDetail->transitDays . " business days.)";
        }

        return $deliveryEstimates;
    }

    public function trinetServiceNames($rawService, $params = array())
    {
        switch ($rawService) {
            case 'PRIORITY_OVERNIGHT':
                $newName = 'Fedex Priority Overnight';
                break;
            case 'STANDARD_OVERNIGHT':
                $newName = 'Fedex Standard Overnight';
                break;
            case 'FEDEX_2_DAY_AM':
                $newName = 'Fedex 2 Day AM';
                break;
            case 'FEDEX_2_DAY':
                $newName = 'Fedex 2 Day';
                break;
            case 'FEDEX_EXPRESS_SAVER':
                $newName = 'Fedex Express Saver';
                break;
            case 'FEDEX_GROUND':
                $newName = 'Fedex Ground';
                break;
            case 'FEDEX_GROUND_HOME_DELIVERY':
                $newName = 'Fedex Ground Home Delivery';
                break;
            case 'INTERNATIONAL_ECONOMY':
                $newName = 'Fedex International Economy';
                break;
            case 'INTERNATIONAL_PRIORITY':
                $newName = 'Fedex International Priority';
                break;
            case 'PUR_PurolatorExpress9AM':
                $newName = 'Purolator Express 9AM';
                break;
            case 'PUR_PurolatorExpress10:30AM':
                $newName = 'Purolator Express 10:30AM';
                break;
            case 'PUR_PurolatorExpress':
                $newName = 'Purolator Express';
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

    public function setCheapestFromShipment($shipmentRates, $locId)
    {
        $rates = collect($shipmentRates);
        $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
        $this->cheapestRateFromShipment[$locId] = $minRate;
    }

}
