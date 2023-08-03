<?php

namespace App\CustomClasses\TrinetGQL;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class TrinetGQLCompileResults extends TrinetGQL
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
    public $cheapestRateFromShipment;
    public $packagingEnabled;
    public $itemsPackaging;
    public $purolatorServicesArr = [];
    public $trinetServices = [];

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
        /*Needs to add every purolator services here according to index from frontend*/
        $this->purolatorServicesArr = ['PUR_Ground' => 'PurolatorGroundU.S.',
            'PUR_PurolatorExpress' => 'PurolatorExpressU.S.',
            'PUR_PurolatorExpress9AM' => 'PurolatorExpressU.S.9AM',
            'PUR_PurolatorExpress10:30AM' => 'PurolatorExpressU.S.10:30AM',
        ];
        /*Needs to add new trinet services here according to change in API*/
        $this->trinetServices = $this->setTrinetServices();

    }

    /**
     * Get Rates calls from parent class
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception$exception) {
            Log::info('Exception on compiling Trinet GQL SMall Rates ' . jsonEncode($exception->getTraceAsString()));
            return [];
        }
    }

    /**
     * Get Compiled rates of Trinet GQL
     * @param $originsRatesresponse
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        Log::info('Trinet GQL origin rates response ' . json_encode($originsRatesresponse));
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->packagingEnabled = $objectData['packagingEnabled'] ?? false;
        $this->itemsPackaging = $objectData['itemsPackaging'] ?? [];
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
            $boxesFee = $this->getBoxesFeeFromPackaging($locId);

            $serviceTypeArr = $this->getServicesRates($ratesResponse, '', $activeServices, $locId, $originAndItems, $boxesFee);

            if (!blank($serviceTypeArr)) {
                $servicesArr = array_merge($servicesArr, $serviceTypeArr);
            }

            if (blank($servicesArr)) {
                continue;
            }

            $this->setCheapestFromShipment($servicesArr, $locId);
            $groups[$locId] = $servicesArr;
        }

        // Checking if responses and groups are greater than 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->multiShipmentRates();
        } else {
            $this->rates = $this->singleShipmentRates($servicesArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small', $this->isMultiShipment);
        return $this->rates;
    }

    /**
     * Get Single shipment rates
     * @param $rates
     * @return mixed
     */
    public function singleShipmentRates($rates)
    {
        return $rates;
    }

    /**
     * Calculate Multishipment rates and adds orderwidget details
     * @return array
     */
    public function multiShipmentRates()
    {
        $shipmentsSum = collect($this->cheapestRateFromShipment)->sum('total_price');
        $orderWidgetDet = call_user_func_array('array_merge', array_column($this->cheapestRateFromShipment, 'order_widget_details'));

        $multiResp['multi'] = $this->getServiceArray('Shipping', '', $shipmentsSum,"","",$this->currency);
        $multiResp['multi']['description'] = $this->isResidential ? ' with residential delivery' : '';
        $multiResp['multi']['accessorials'] = $this->isAutoResidential || $this->isResidential ? ['R'] : [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDet;

        return array_values($multiResp);
    }

    /**
     * Get and set services rates
     * @param $ratesResponse
     * @param $serviceType
     * @param $activeServices
     * @param $locId
     * @param $originAndItems
     * @param $boxesFee
     * @return array
     */
    public function getServicesRates($ratesResponse, $serviceType, $activeServices, $locId, $originAndItems, $boxesFee)
    {
        $shipmentRates = [];
        foreach ($ratesResponse as $type => $servicesResponse) {
            $requestParams = ['req_type' => $type, 'locId' => $locId, 'originAndItems' => $originAndItems, 'boxesFee' => $boxesFee];

            Log::info('TrinetGQL Express Response By Type : ' . $type . ' :' . jsonEncode($servicesResponse));
            if (self::isErrorExists($servicesResponse)) {
                continue;
            }

            $rate = $this->setServiceRates($servicesResponse, $activeServices, $ratesResponse, $requestParams);
            if (!blank($rate)) {
                $shipmentRates[] = $rate;
            }
        }

        return $shipmentRates;
    }

    /**
     * Sets services rates
     * @param $serviceDetail
     * @param $activeServices
     * @param $ratesResponse
     * @param $params
     * @return array
     */
    public function setServiceRates($serviceDetail, $activeServices, $ratesResponse, $params = array())
    {
        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];
        $boxesFee = $params['boxesFee'] ?? 0;
        $monetaryValue = (isset($serviceDetail->totalPrice)) ?
        $serviceDetail->totalPrice : array('error' => 'error');

        if (
            isset($this->currency) &&
            isset($serviceDetail->currency) &&
            $this->currency != $serviceDetail->currency) {
            $this->currency = $serviceDetail->currency;
        }

        //  $skipService = false then we don't need to skip this service
        //  if there is no any error, and we don't need to skip this service
        $skipService = $this->skipService($serviceDetail);
        $serviceCode = $serviceDetail->serviceLevel ?? null;

        if (!isset($monetaryValue['error']) && !blank($serviceCode) && !blank($activeServices) && !$skipService) {
            $price = $this->addHazardousFee($serviceCode, $monetaryValue, $this->isShipmentHazardous, $this->quoteSettings);
            $price = $this->addCarrierServiceMarkupVal($price, $serviceCode);
            $price = $price + $boxesFee;
            $price = $this->addHandlingFee($price, $this->quoteSettings['handling_fee'] ?? 0);

            if ($this->isServiceEnabled($serviceCode, $activeServices)) {
                $nameCond = array();

                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->trinetServiceNames($serviceCode, $nameCond);
                $transitDate = $this->getDeliveryEstimates($serviceDetail);
                // if the service description is not set then

                $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price,"","",$this->currency);
                $serviceArr['description'] = "";
                $serviceArr['accessorials'] = [];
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
            'GROUND_HOME_DELIVERY',
            'PurolatorGroundU.S.',
        );

        $isGroundService = isset($service->serviceLevel) && in_array($service->serviceLevel, $groundServices);

        if ($this->isShipmentHazardous && $this->quoteSettings['only_quote_ground_hazardous'] && !$isGroundService) {
            return true;
        }

        if (!empty($this->quoteSettings['number_of_transit_days']) && $isGroundService) {
            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->transitDays) ? $service->transitDays : 0);

            if (!empty($this->quoteSettings['number_of_transit_days']) && $isGroundService && $transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
                $skip = true;
            }
        }

        return $skip;
    }

    /**
     * Get Active Purolator services
     * @return array|int[]|string[]
     */
    public function getActiveFedexOrPurolatorServices()
    {

        /*Reindexing purolator services due to new API change*/
        $purolatorServices = $this->quoteSettings['services']['purolator'] ?? [];
        foreach ($purolatorServices as $key => $value) {
            $serviceReIndex = $this->purolatorServicesArr[$key] ?? null;
            if (blank($serviceReIndex)) {
                continue;
            }
            $purolatorServices[$serviceReIndex] = $value;
            unset($purolatorServices[$key]);
        }

        /**
         * Check service selection from FedEx and purolator services
         * */
        $allServices = array_merge(!empty($this->quoteSettings['services']['fedex']) ?
            $this->quoteSettings['services']['fedex'] : [],
            !empty($purolatorServices) ? $purolatorServices : []);

        return ProvidersHelperTrait::getEnabledServices($allServices);
    }

    /**
     * Check whether the service is enabled on the quote settings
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

    /**
     * Checks if rate error exists on trinet
     * @param $ratesResponse
     * @return bool
     */
    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) || isset($ratesResponse->error) || blank($ratesResponse)) {
            Log::info('Trinet Express Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }

    /**
     * Get Delivery estimates
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $days = $serviceDetail->CalenderDaysInTransit ?? null;
        $date = $serviceDetail->calenderDate ?? null;

        $deliveryEstimates = "";
        $estimateOption = isset($this->quoteSettings['delivery_estimate_options']) ? $this->quoteSettings['delivery_estimate_options'] : 1;

        if ($estimateOption == 2) {
            $deliveryEstimates = !blank($days) ? " (" . Constant::DELIVERY_DAYS_LABEL . " " . $days . ")" : "";
        } elseif ($estimateOption == 3) {
            $deliveryEstimates = !blank($date) ? " (" . Constant::DELIVERY_DATE_LABEL . " " . date('m-d-Y', strtotime($date)) . ")" : "";
        }

        return $deliveryEstimates;
    }

    /**
     * Gets Trinet services names
     * @param $rawService
     * @param $params
     * @return string
     */
    public function trinetServiceNames($rawService, $params = array())
    {
        return !empty($this->trinetServices[$rawService]) ? $this->trinetServices[$rawService] : ucwords($rawService);
    }

   /**
    * It's a function that gets the boxes fee from the packaging
    *
    * @param locId The location ID of the shipment.
    *
    * @return The return value is the sum of the box fees for the boxes in the shipment.
    */
    public function getBoxesFeeFromPackaging($locId)
    {
        $boxesFee = 0;
        $shipmentPackaging = $this->itemsPackaging[$locId] ?? [];
        if (isset($shipmentPackaging['boxes']) && !blank($shipmentPackaging['boxes'])) {
            foreach ($shipmentPackaging['boxes'] as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $boxesFee += BoxSizes::getBoxFee($boxId);
                }
            }
        }
        return $boxesFee;
    }

    /**
     * Adds Carrier service markup
     * @param $monetaryValue
     * @param $serviceCode
     * @return float
     */
    public function addCarrierServiceMarkupVal($monetaryValue, $serviceCode)
    {
        $markupVal = $this->trinetServiceMarkupVal($serviceCode, $this->quoteSettings['markups']);
        if ($markupVal > 0) {
            $price = $this->addMarkUpFee($monetaryValue, $markupVal);
        } else {
            $price = $monetaryValue;
        }
        return $price;
    }

    /**
     * Service markup index of trinet
     * */
    public function trinetServiceMarkupVal($code, $markup)
    {
        try {
            $prefix = "trinet_";
            $markupServices = [
                'FEDEX_GROUND' => $prefix . 'FEDEX_GROUND_mark',
                'GROUND_HOME_DELIVERY' => $prefix . 'GROUND_HOME_DELIVERY_mark',
                'FIRST_OVERNIGHT' => $prefix . 'FIRST_OVERNIGHT_mark',
                'PRIORITY_OVERNIGHT' => $prefix . 'PRIORITY_OVERNIGHT_mark',
                'STANDARD_OVERNIGHT' => $prefix . 'STANDARD_OVERNIGHT_mark',
                'FEDEX_2_DAY_AM' => $prefix . 'FEDEX_2_DAY_AM_mark',
                'FEDEX_2_DAY' => $prefix . 'FEDEX_2_DAY_mark',
                'FEDEX_EXPRESS_SAVER' => $prefix . 'FEDEX_EXPRESS_SAVER_mark',
                'INTERNATIONAL_PRIORITY' => $prefix . 'INTERNATIONAL_PRIORITY_mark',
                'INTERNATIONAL_ECONOMY' => $prefix . 'INTERNATIONAL_ECONOMY_mark',
                'PurolatorExpressU.S.9AM' => $prefix . 'PUR_PurolatorExpress9AM_mark',
                'PurolatorExpressU.S.10:30AM' => $prefix . 'PUR_PurolatorExpress10:30AM_mark',
                'PurolatorExpressU.S.' => $prefix . 'PUR_PurolatorExpress_mark',
                'PurolatorGroundU.S.' => $prefix . 'PUR_Ground_mark',
            ];

            $markupCode = $markupServices[$code] ?? null;
            if (blank($markupCode)) {
                return 0;
            }
            return $markup[$markupCode] ?? 0;

        } catch (\Exception$exception) {
            return 0;
        }

    }

    /**Sets the cheapest rate for multishipment
     * @param $shipmentRates
     * @param $locId
     * @return void
     */
    public function setCheapestFromShipment($shipmentRates, $locId)
    {
        $rates = collect($shipmentRates);
        $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
        $this->cheapestRateFromShipment[$locId] = $minRate;
    }

    /**
     * Sets Trinet services
     * @return string[]
     */
    public function setTrinetServices()
    {
        return ['PurolatorGroundU.S.' => 'Purolator Ground',
            'PurolatorExpressU.S.' => 'Purolator Express',
            'PurolatorExpressU.S.9AM' => 'Purolator Express 9AM',
            'PurolatorExpressU.S.10:30AM' => 'Purolator Express 10:30AM',
            'FIRST_OVERNIGHT' => 'Fedex First Overnight',
            'PRIORITY_OVERNIGHT' => 'Fedex Priority Overnight',
            'STANDARD_OVERNIGHT' => 'Fedex Standard Overnight',
            'FEDEX_2_DAY_AM' => 'Fedex 2 Day AM',
            'FEDEX_2_DAY' => 'Fedex 2 Day',
            'FEDEX_EXPRESS_SAVER' => 'Fedex Express Saver',
            'FEDEX_GROUND' => 'Fedex Ground',
            'GROUND_HOME_DELIVERY' => 'Fedex Ground Home Delivery',
            'INTERNATIONAL_ECONOMY' => 'Fedex International Economy',
            'INTERNATIONAL_PRIORITY' => 'Fedex International Priority',
        ];
    }

}
