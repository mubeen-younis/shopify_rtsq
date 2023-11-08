<?php


namespace App\CustomClasses\FedexCHR;

use App\Constants\Constant;
use App\CustomClasses\UPSShipEngine\UPSShipEngine;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FedexCHRCompileResults extends FedexCHR
{
    public $rates;
    public $isMultiShipment;
    public $priceDetails;
    public $quoteSettings;
    public $connectionSettings;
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
        $this->connectionSettings = [];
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
            Log::info('Exception on compiling Fedex via CHR Small Rates ' . jsonEncode($exception->getTraceAsString()));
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
        if (blank($quoteSettings)) {
            return [];
        }
        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);
        $this->connectionSettings = ProvidersHelperTrait::getProviderConnectionSettings($providerId, $objectData['installedProviders']);
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }

        Log::info('Fedex CHR Rates Response ' . jsonEncode($originsRatesresponse));
        foreach ($originsRatesresponse as $locId => $fedexChrRates) {
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->isShipmentHazardous = data_get($allOriginAndItems, $locId . '.location_info.is_hazardous', false);
            $activeServices = $this->getActiveServices();
            $ratesResponse = jsonDecode($fedexChrRates);

            $fedexChrRates = optional($ratesResponse)->q ?? [];

            $servicesArr = [];
            $boxesFee = $this->getBoxesFeeFromPackaging($locId);
            foreach ($fedexChrRates as $serviceCode => $serviceResponse) {
                if (self::isErrorExists($serviceResponse)) {
                    continue;
                }
                $serviceTypeArr = $this->getServiceDetail($serviceResponse, $serviceCode, $ratesResponse, $activeServices, $locId, $originAndItems, $boxesFee);
                if (!blank($serviceTypeArr)) {
                    $servicesArr[] = $serviceTypeArr;
                }
            }
            if (blank($servicesArr)) {
                return [];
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
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small', $this->isMultiShipment);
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
        $multiResp['multi'] = $this->getServiceArray(Constant::SMALL_MULTI_LABEL, '', $shipmentsSum);
        $multiResp['multi']['description'] = $this->isResidential ? ' with residential delivery' : '';
        $multiResp['multi']['accessorials'] = $this->isAutoResidential || $this->isResidential ? ['R'] : [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDet;
        return array_values($multiResp);
    }


    public function getServiceDetail($serviceDetail, $serviceCode, $ratesResponse, $activeServices, $locId, $originAndItems, $boxesFee)
    {

        $requestParams = ['code' => $serviceCode,
            'locId' => $locId,
            'originAndItems' => $originAndItems,
            'ratesResponse' => $ratesResponse,
            'boxesFee' => $boxesFee
        ];

        return $this->setServiceRates($serviceDetail, $activeServices, $requestParams);

    }


    public function setServiceRates($serviceDetail, $activeServices, $params = array())
    {
        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];
        $serviceName = $serviceDetail->serviceLevelType ?? null;
        $serviceCode = $this->fedexChrServiceCodeByName($serviceName);
        if (blank($serviceCode) || blank($serviceName)) {
            return [];
        }


        $prefixedCode = "shopify_fedex_chr_" . $serviceCode;
        $boxesFee = $params['boxesFee'] ?? 0;

        $skipService = $this->skipService($serviceDetail, $serviceCode, $this->isShipmentHazardous);//we  need to skip this service
        if ($skipService) {
            return [];
        }

        $price = $this->getPrice($serviceDetail);
        // $currencyCode = $this->getCurrencyCode($serviceCode);
        $currencyCode = "USD";
        $price = $this->addCarrierServiceMarkupVal($price, $prefixedCode);
        /*Adding boxes fee in quotes*/
        $price = $price + $boxesFee;
        $price = $this->addHazardousFee($serviceCode, $price, $this->isShipmentHazardous, $this->quoteSettings);
        if (in_array($prefixedCode, $activeServices)) {

            $price = $this->addHandlingFee($price, $this->quoteSettings['handling_fee'] ?? 0);
            $transitDate = $this->getDeliveryEstimates($serviceDetail);

            $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price, "", "", $this->currency);
            /*Auto residential means that the request has sent to address checker to check address vaidity*/
            $description = $this->isAutoResidential ? " with residential delivery" : "";
            $suffix = $this->isAutoResidential ? " (R)" : "";
            if (!$price <= 0) {
                $serviceArr['service_name'] = $serviceArr['service_name'] . $suffix;
            }
            $serviceArr['description'] = $description;
            $serviceArr['accessorials'] = $this->isAutoResidential || $this->isResidential ? ['R'] : [];
            $serviceArr['ups_service_code'] = $serviceCode;
            $serviceArr['currency'] = $currencyCode;
            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr;
            $serviceArr['order_widget_details'] = $normOrdWidDet['order_widget_details'];
            return $serviceArr;

        }
        return [];

    }


    /**
     * @param $serviceDetail
     * @return int|mixed
     */
    public function getPrice($serviceDetail)
    {
        return optional($serviceDetail)->totalCharge ?? 0;

    }


    public function getCurrencyCode($serviceDetail)
    {
        return !empty(optional($serviceDetail)->shipping_amount->currency) ? strtoupper($serviceDetail->shipping_amount->currency) : "USD";

    }


    function getDiscountForShopifyShipping($price, $carRatedShipmentServiceCode)
    {
        $minimumPrice = (isset($this->connectionSettings['discounts']['domestic_services'][$carRatedShipmentServiceCode . '_c'])) ?
            $this->connectionSettings['discounts']['domestic_services'][$carRatedShipmentServiceCode . '_c']
            : ($this->connectionSettings['discounts']['international_services'][$carRatedShipmentServiceCode . '_c'] ?? null
            );
        if (!blank($minimumPrice)) {
            $price = ($price >= $minimumPrice) ? $price : $minimumPrice;
        }
        return $price;
    }


    /**
     * checks if we need this skip this service for any reason
     *
     * @param object $service
     *
     * @return boolean true if we need to skip service
     */
    public function skipService($service, $serviceCode, $isHazardous)
    {
        $skip = false;
        //if we need to skip service on the basis of max transit days
        $groundServices = array(
            'Ground',
            'Ground Home Delivery',
            'International Ground'
        );
        // If only quote ground service if shipment is hazardous enabled

        if ($isHazardous && $this->quoteSettings['only_quote_ground_hazardous'] && !in_array($serviceCode, $groundServices)) {
            return true;
        }


        if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($serviceCode, $groundServices)) {
            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ?
                ($service->transit->totalTransitTimeInDays ?? 0) :
                ($service->transit->CalenderDaysInTransit ?? 0);
            if ($transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
                $skip = true;
            }
        }
        return $skip;

    }


    /**
     * Adds carrier service markup value
     * @param $monetaryValue
     * @param $prefixedCode
     * @return float
     */
    public function addCarrierServiceMarkupVal($monetaryValue, $prefixedCode)
    {

        $markupVal = $this->fedexChrCarrierServiceMarkupVal($prefixedCode, $this->quoteSettings['markups']);
        if (isset($markupVal) && $markupVal != null) {
            $price = $this->addMarkUpFee($monetaryValue, $markupVal);
        } else {
            $price = $monetaryValue;
        }
        return $price;
    }


    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->Response->Error)) {
            Log::info('Ups Small Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }


    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);
    }


    /**
     * Returns delivery estimates
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        /**
         * Delivery estimation changed to date from days count
         *
         *
         * delivery_estimate_options == 1 means Don't display delivery estimates.
         * delivery_estimate_options == 2 means Display estimated number of days.
         * delivery_estimate_options == 3 means Display estimated delivery date.
         */
        try {
            $deliveryEstimates = "";
            if (isset($serviceDetail->transit) || isset($serviceDetail->transit)) {
                if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
                    $deliveryEstimates = " (" . Constant::DELIVERY_DAYS_LABEL . " " . $serviceDetail->transit->totalTransitTimeInDays . ")";
                } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
                    $deliveryEstimates = " (" . Constant::DELIVERY_DATE_LABEL . " " . date('h:i A m-d-Y', strtotime($serviceDetail->transit->maximumDeliveryDate)) . ")";
                }
            }
            return $deliveryEstimates;
        } catch (\Exception $exception) {
            return "";
        }


    }


    /**
     * Returns ups shipengine service name by code
     * @param $code
     * @return string|null
     */
    public function fedexChrServiceCodeByName($code)
    {
        $upsShipEngineServices = [
            "First Overnight" => "first_overnight",//1
            "Priority Overnight" => "priority_overnight", //1
            "Standard Overnight" => "standard_overnight", //1
            "2 Day Am" => "2_day_am", //1
            "2 Day" => "2_day",
            "Ground" => "ground", //1
            "Ground Home Delivery" => "ground_home_delivery", //1
            "Express Saver" => "express_saver", //1

            "International First" => "international_first",
            "International Priority Express" => "international_priority_express",
            "International Priority" => "international_priority",
            "International Economy" => "international_economy",
            "International Ground" => "international_ground",
        ];
        return $upsShipEngineServices[$code] ?? null;


    }

    /**
     * Service markup
     * */
    public function fedexChrCarrierServiceMarkupVal($prefixedCode, $markup)
    {
        return $markup[$prefixedCode . '_mark'] ?? 0;

    }


    /**
     * @return array|int[]|string[]
     */
    public function getActiveServices()
    {
        return $this->getAllActiveServices();

    }

    /**
     * @return array|int[]|string[]
     */
    public function getAllActiveServices()
    {
        $services = [];
        foreach ($this->quoteSettings['services'] as $service) {
            $services = array_merge($services, $service);
        }
        return array_values(ProvidersHelperTrait::getEnabledServices($services));
        //return array_flip($activeServices);
    }


    /**
     * @param $locId
     * @return int|mixed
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

}
