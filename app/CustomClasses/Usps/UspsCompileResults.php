<?php

namespace App\CustomClasses\Usps;

use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class UspsCompileResults extends Usps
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
            Log::info('Exception on compiling USPS Rates ' . jsonEncode($exception->getTraceAsString()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        Log::info('USPS Response : ' . jsonEncode($originsRatesresponse));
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
            $activeServices = $this->getActiveDomesticOrInternationalServices($originAndItems);
            $servicesArr = [];

            $types = jsonDecode($types);
            $ratesResponse = optional($types)->q;

            if (empty($ratesResponse) || blank($ratesResponse)) {
                return [];
            }

            $serviceTypeArr = $this->getServicesRates($ratesResponse, $activeServices, $locId, $originAndItems);

            if (!blank($serviceTypeArr)) {
                $servicesArr = array_merge($servicesArr, $serviceTypeArr);
            }

            if (blank($servicesArr)) {
                continue;
            }

            $this->setCheapestFromShipment($servicesArr, $locId);
            $groups[$locId] = $servicesArr;
        }

        $this->isMultiShipment = true;
        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->multiShipmentRates();
        } else {
            $this->rates = $this->singleShipmentRates($servicesArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small',$this->isMultiShipment);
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

    public function getServicesRates($ratesResponse, $activeServices, $locId, $originAndItems)
    {
        Log::info('Usps Express Response  : ' . jsonEncode($ratesResponse));
        $shipmentRates = [];
        $boxesFee = $this->getBoxesFeeFromPackaging($locId);
        foreach ($ratesResponse as $type => $servicesResponse) {
            $requestParams = ['req_type' => $type,
                'locId' => $locId,
                'originAndItems' => $originAndItems,
                'boxesFee' => $boxesFee
            ];

            if (self::isErrorExists($servicesResponse)) {
                continue;
            }

            $rate = $this->setServiceRates($servicesResponse, $activeServices, $requestParams);

            if (!blank($rate)) {
                $shipmentRates[] = $rate;
            }
        }
        return $shipmentRates;
    }

    public function setServiceRates($serviceDetail, $activeServices, $params = array())
    {
        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];

        $monetaryValue = (isset($serviceDetail->totalNetCharge)) ?
            $serviceDetail->totalNetCharge : array('error' => 'error');

        if (
            isset($this->currency) &&
            isset($serviceDetail->currency) &&
            $this->currency != $serviceDetail->currency) {
            $this->currency = $serviceDetail->currency;
        }

        //  $skipService = false then we dont need to skip this service
        //  if there is no any error and we dont need to skip this service
        $skipService = $this->skipService($serviceDetail);

        if (!isset($monetaryValue['error']) && isset($serviceDetail->serviceId)
            && !blank($activeServices) && !$skipService) {
            $markuppedPrice = $this->addCarrierServiceMarkupVal($monetaryValue, $serviceDetail->serviceId);
            $price = $this->addHandlingFee($markuppedPrice, $this->quoteSettings['handling_fee'] ?? 0);
            $price = $this->addHazardousFee($serviceDetail->serviceId, $price, $this->isShipmentHazardous, $this->quoteSettings);
            $boxType = $this->getBoxCodeFromService($params['req_type']) ?? null;
            $price = $this->addBoxFeeinQuotes($price, $boxType, $params['boxesFee']);
            if ($this->isServiceEnabled($serviceDetail->serviceId, $activeServices)) {
                $nameCond = array();

                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->UspsSmallServiceNames($serviceDetail->serviceId, $nameCond);
                // $transitDate = $this->getDeliveryEstimates($serviceDetail);
                $transitDate = '';
                // if the service description is note set then
                // check for the autodetect residential.
                if (empty($description)) {
                    $description = $this->isAutoResidential ? 'with residential delivery' : null;
                }

                $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price);
                $serviceArr['description'] = $description;
                $serviceArr['accessorials'] = $this->isAutoResidential ? ['R'] : [];
                $serviceArr['service_type'] = $this->getBoxCodeFromService($params['req_type']) ?? null;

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
            'RETAIL_GROUND',
        );

        // if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->ServiceType, $groundServices)) {
        //     $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->TransitTimeInDays) ? $service->TransitTimeInDays : 0);
        //     if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($service->ServiceType, $groundServices) && $transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
        //         $skip = true;
        //     }
        // }
        return $skip;
    }

    public function getActiveDomesticOrInternationalServices($originAndItems)
    {
        $activeServices = array();
        /**
         * Check service selection whether it is from domestic or international
         * */
        $this->isShipmentInternational = $originAndItems['origin']['country'] != $this->destination['country'];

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
        $code = str_replace(" ", "_", $code);
        $type = $this->isShipmentInternational ? '_INT_mark' : '_mark';
        $index = $code . $type;
        $markupFee = $markup[$index] ?? 0;

        return $markupFee;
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
        $serviceType = str_replace(" ", "_", $serviceType);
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
        } catch (\Exception$exception) {
            Log::info('Exception on Getting Service');
        }

    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) || isset($ratesResponse->error) || blank($ratesResponse)) {
            Log::info('Usps Small Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }

    public function getDeliveryEstimates($serviceDetail)
    {
        /**
         * Delivery estimation changed to date from days count
         */
        $deliveryEstimates = "";

        if (isset($serviceDetail->transitDays)) {
            $transitDays = (int)filter_var($serviceDetail->transitDays, FILTER_SANITIZE_NUMBER_INT);
            $deliveryEstimates = " (Estimated transit time of " . $transitDays . " business days.)";
        }

        return $deliveryEstimates;
    }

    public function UspsSmallServiceNames($rawService, $params = array())
    {
        switch ($rawService) {
            case 'First Class Mail':
                $newName = 'USPS First Class Mail';
                break;
            case 'Priority Mail Express':
                $newName = 'USPS Priority Mail Express';
                break;
            case 'Priority Mail':
                $newName = 'USPS Priority Mail';
                break;
            case 'Priority Mail Flat Rate':
                $newName = 'USPS Priority Mail Flat Rate';
                break;
            case 'Retail Ground':
                $newName = 'USPS Retail Ground';
                break;
            case 'Priority Mail International Express':
                $newName = 'USPS Priority Mail International Express';
                break;
            case 'Priority Mail International':
                $newName = 'USPS Priority Mail International';
                break;
            case 'Priority Mail International Flat Rate Box':
                $newName = 'USPS Priority Mail International Flat Rate Box';
                break;
            case 'First-Class Package International Service':
            case 'First Class Package International Service':
                $newName = 'USPS First-Class Package International Service';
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

    public function getBoxCodeFromService($rawService)
    {
        switch ($rawService) {
            case 'Retail Ground':
            case 'First Class Package International Service':
            case 'First Class Mail':
                $boxCode = 'customBoxes';
                break;
            case 'Priority Mail International Express':
            case 'Priority Mail Express':
                $boxCode = 'UMEB';
                break;
            case 'Priority Mail International':
            case 'Priority Mail':
                $boxCode = 'UPMB';
                break;
            case 'Priority Mail International Flat Rate Box':
            case 'Priority Mail Flat Rate':
                $boxCode = 'UFLAT';
                break;
            default:
                $boxCode = 'customBoxes';
                break;
        }
        return $boxCode;
    }

    public function getBoxesFeeFromPackaging($locId)
    {
        $boxesFeeArr = [];
        $shipmentPackaging = $this->itemsPackaging[$locId] ?? [];
        $customBoxes = $shipmentPackaging['customBoxes']['boxes'] ?? [];
        $uFlatBoxes = $shipmentPackaging['UFLAT']['boxes'] ?? [];
        $umebBoxes = $shipmentPackaging['UMEB']['boxes'] ?? [];
        $upmbBoxes = $shipmentPackaging['UPMB']['boxes'] ?? [];

        // For Custom Boxes
        if (!blank($customBoxes)) {
            $customBoxesFee = 0;
            foreach ($customBoxes as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $customBoxesFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['customBoxes'] = $customBoxesFee;
        }

        // For UFLAT Boxes
        if (!blank($uFlatBoxes)) {
            $uFlatBoxesFee = 0;
            foreach ($uFlatBoxes as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $uFlatBoxesFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['UFLAT'] = $uFlatBoxesFee;
        }

        // For UMEB Boxes
        if (!blank($umebBoxes)) {
            $umebBoxesFee = 0;
            foreach ($umebBoxes as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $umebBoxesFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['UMEB'] = $umebBoxesFee;
        }

        // For UPMB Boxes
        if (!blank($upmbBoxes)) {
            $upmbBoxesFee = 0;
            foreach ($upmbBoxes as $box) {
                $boxId = $box['bin_data']['id'] ?? null;
                if (!blank($boxId)) {
                    $upmbBoxesFee += BoxSizes::getBoxFee($boxId);
                }
            }
            $boxesFeeArr['UPMB'] = $upmbBoxesFee;
        }
        return $boxesFeeArr;
    }

    public function addBoxFeeinQuotes($price, $boxType, $boxesFee)
    {

        if ($boxType == "UFLAT") {
            if (isset($boxesFee['UFLAT'])) {
                return $price + $boxesFee['UFLAT'];
            }
        }

        if ($boxType == "UPMB") {
            if (isset($boxesFee['UPMB'])) {
                return $price + $boxesFee['UPMB'];
            } elseif (isset($boxesFee['customBoxes'])) {
                return $price + $boxesFee['customBoxes'];
            }
        }

        if ($boxType == "UMEB") {
            if (isset($boxesFee['UMEB'])) {
                return $price + $boxesFee['UMEB'];
            } elseif (isset($boxesFee['customBoxes'])) {
                return $price + $boxesFee['customBoxes'];
            }
        }

        if ($boxType == "customBoxes") {
            if (isset($boxesFee['customBoxes'])) {
                return $price + $boxesFee['customBoxes'];
            }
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
