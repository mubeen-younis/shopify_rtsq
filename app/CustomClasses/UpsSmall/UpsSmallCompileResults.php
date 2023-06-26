<?php


namespace App\CustomClasses\UpsSmall;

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
class UpsSmallCompileResults extends UpsSmall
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
            Log::info('Exception on compiling Ups Small Rates ' . jsonEncode($exception->getTraceAsString()));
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
        Log::info('Ups Small Rates Response ' . jsonEncode($originsRatesresponse));
        foreach ($originsRatesresponse as $locId => $upsRates) {
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->isShipmentHazardous = data_get($allOriginAndItems, $locId . '.location_info.is_hazardous', false);
            $activeServices = $this->getActiveServices();
            $ratesResponse = jsonDecode($upsRates);
            $upsRates = isset($this->connectionSettings['rate_source']) && $this->connectionSettings['rate_source'] == 2 ? optional($ratesResponse)->q : optional($ratesResponse)->ups_rate;

            $servicesArr = [];
            $boxesFee = $this->getBoxesFeeFromPackaging($locId);
            foreach ($upsRates as $serviceCode => $serviceResponse) {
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
        $serviceCode = $params['code'];
        $boxesFee = $params['boxesFee'] ?? 0;
        $rateSource = $this->connectionSettings['rate_source'] ?? 1;

        $skipService = $this->skipService($serviceDetail, $serviceCode, $this->isShipmentHazardous);//we dont need to skip this service
        if ($skipService) {
            return [];
        }
        $price = $rateSource == 2 ? $this->getPriceNewApi($serviceCode, $serviceDetail) : $this->getPrice($serviceCode, $serviceDetail);
        $currencyCode = $rateSource == 2 ? $this->getCurrencyCodeNewApi($serviceCode, $serviceDetail) : $this->getCurrencyCode($serviceCode, $serviceDetail);
        $price = $this->addCarrierServiceMarkupVal($price, $serviceCode);
        /*Adding boxes fee in quotes*/
        $price = $price + $boxesFee;
        $price = $serviceCode != 'GFP' ? $this->addHazardousFee($serviceCode, $price, $this->isShipmentHazardous, $this->quoteSettings) : $price;

        if (in_array($serviceCode, $activeServices)) {
            $serviceName = $this->getServiceName($serviceCode);
            // $price = $this->convertToCents($price);
            $price = $this->addHandlingFee($price, $this->quoteSettings['handling_fee'] ?? 0);
            $transitDate = $this->getDeliveryEstimates($serviceDetail);
            $description = $this->isResidential ? 'with residential delivery' : null;

            $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price);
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


    public function getPrice($serviceCode, $serviceDetail)
    {
        $price = 0;
        if ($serviceCode != 'GFP') {
            $price = (
                isset($serviceDetail->RatedShipment->NegotiatedRates->NetSummaryCharges->GrandTotal->MonetaryValue)
                &&
                (isset($this->quoteSettings['negotiated_rates']) && $this->quoteSettings['negotiated_rates'] == 1)

            ) ? optional($serviceDetail)->RatedShipment->NegotiatedRates->NetSummaryCharges->GrandTotal->MonetaryValue ?? 0 : ($serviceDetail->RatedShipment->TotalCharges->MonetaryValue ?? 0);

        } elseif ($serviceCode == 'GFP') {
            /* UPS Ground with Freight Pricing */
            if (isset($serviceDetail->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges)) {
                $price = optional($serviceDetail)->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges->rateMonetaryValue ?? 0;
            }
        }
        return $price;
    }

    public function getPriceNewApi($serviceCode, $serviceDetail)
    {
        $price = 0;
        if ($serviceCode != 'GFP') {
            $price = (
                isset($serviceDetail->NegotiatedRateCharges->TotalCharge->MonetaryValue)
                &&
                (isset($this->quoteSettings['negotiated_rates']) && $this->quoteSettings['negotiated_rates'] == 1)

            ) ? optional($serviceDetail)->NegotiatedRateCharges->TotalCharge->MonetaryValue ?? 0 : ($serviceDetail->TotalCharges->MonetaryValue ?? 0);

        } elseif ($serviceCode == 'GFP') {
            /* UPS Ground with Freight Pricing */
            if (isset($serviceDetail->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges)) {
                $price = optional($serviceDetail)->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges->rateMonetaryValue ?? 0;
            }
        }
        return $price;
    }


    /**
     * Returns currency code for Old api
     * @param $serviceCode
     * @param $serviceDetail
     * @return string
     */
    public function getCurrencyCode($serviceCode, $serviceDetail)
    {
        $currencyCode = "USD";
        if ($serviceCode != 'GFP') {
            $currencyCode = (
            isset($serviceDetail->RatedShipment->NegotiatedRates->NetSummaryCharges->GrandTotal->CurrencyCode))
            &&
            (isset($this->quoteSettings['negotiated_rates']) && $this->quoteSettings['negotiated_rates'] == 1)
                ? $serviceDetail->RatedShipment->NegotiatedRates->NetSummaryCharges->GrandTotal->CurrencyCode :
                ($serviceDetail->RatedShipment->TotalCharges->CurrencyCode ?? $currencyCode);

        } elseif ($serviceCode == 'GFP') {
            /* UPS Ground with Freight Pricing */
            if (isset($serviceDetail->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges)) {
                $currencyCode = optional($serviceDetail)->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges->rateCurrencyCode ?? $currencyCode;
            }
        }
        return $currencyCode;
    }

    /**
     * Returns currency code for new API
     * @param $serviceCode
     * @param $serviceDetail
     * @return string
     */
    public function getCurrencyCodeNewApi($serviceCode, $serviceDetail)
    {
        $currencyCode = "USD";
        if ($serviceCode != 'GFP') {
            $currencyCode = (
            isset($serviceDetail->NegotiatedRateCharges->TotalCharge->CurrencyCode))
            &&
            (isset($this->quoteSettings['negotiated_rates']) && $this->quoteSettings['negotiated_rates'] == 1)
                ? $serviceDetail->NegotiatedRateCharges->TotalCharge->CurrencyCode :
                ($serviceDetail->TotalCharges->MonetaryValue ?? $currencyCode);

        } elseif ($serviceCode == 'GFP') {
            /* UPS Ground with Freight Pricing */
            if (isset($serviceDetail->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges)) {
                $currencyCode = optional($serviceDetail)->soapenvBody->rateRateResponse->rateRatedShipment->rateTotalCharges->rateCurrencyCode ?? $currencyCode;
            }
        }
        return $currencyCode;
    }

    public function getServiceName($serviceCode)
    {
        $serviceName = '';
        /* Assign service name */
        if ($serviceCode != 'GFP') {
            $serviceName = $this->upsServiceNameByCode($serviceCode);
        } elseif ($serviceCode == 'GFP') {
            $serviceName = 'UPS Ground with Freight Pricing';
        }
        return $serviceName;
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
    public
    function skipService($service, $serviceCode, $isHazardous)
    {
        $skip = false;
        //if we need to skip service on the basis of max transit days
        $groundServices = array(
            '03'
        );
        // If only quote ground service if shipment is hazardous enabled

        if ($isHazardous && $this->quoteSettings['only_quote_ground_hazardous'] && !in_array($serviceCode, $groundServices)) {
            return true;
        }

        if (!empty($this->quoteSettings['number_of_transit_days']) && in_array($serviceCode, $groundServices)) {
            $transitDays = ($this->quoteSettings['ground_transit_time_restriction'] == 2) ? (isset($service->CalenderDaysInTransit) ? $service->CalenderDaysInTransit : 0) : (isset($service->TransitTimeInDays) ? $service->TransitTimeInDays : 0);
            if ($transitDays > 0 && $transitDays > $this->quoteSettings['number_of_transit_days']) {
                $skip = true;
            }
        }
        return $skip;

    }


    public function addCarrierServiceMarkupVal($monetaryValue, $serviceCode)
    {

        $markupVal = $this->upsCarrierServiceMarkupVal($serviceCode, $this->quoteSettings['markups']);
        if (isset($markupVal) && $markupVal != null) {
            $price = $this->addMarkUpFee($monetaryValue, $markupVal);
        } else {
            $price = $monetaryValue;
        }
        return $price;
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
    public
    function isServiceEnabled($serviceType, $activeServices)
    {

        return in_array($serviceType, $activeServices);

    }


    public
    static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->Response->Error)) {
            Log::info('Ups Small Rates Error ' . jsonEncode($ratesResponse));
            return true;
        }
        return false;
    }


    public
    static function sumQuoteTypes($array, $column, $toSumColumn)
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
        $deliveryEstimates = "";
        if (isset($serviceDetail->deliveryDate) || isset($serviceDetail->totalTransitTimeInDays)) {
            if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
                $deliveryEstimates = " (Estimated number of days until delivery is " . $serviceDetail->totalTransitTimeInDays . ")";
            } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
                $deliveryEstimates = " (Estimated delivery date is " . date('m-d-Y \b\y h:i A', strtotime($serviceDetail->deliveryDate)) . ")";
            }
        }
        return $deliveryEstimates;

    }


    public
    function upsServiceNameByCode($code)
    {

        $serviceName = '';
        switch ($code) {
            case '14':
                $serviceName = 'UPS Next Day Air Early';
                break;
            case '01':
                $serviceName = 'UPS Next Day Air';
                break;
            case '13':
                $serviceName = 'UPS Next Day Air Saver';
                break;
            case '59':
                $serviceName = 'UPS 2nd Day Air A.M.';
                break;
            case '02':
                $serviceName = 'UPS 2nd Day Air';
                break;

            case '12':
                $serviceName = 'UPS 3 Day Select';
                break;
            case '03':
                $serviceName = 'UPS Ground';
                break;
            case '11':
                $serviceName = 'UPS Standard';
                break;
            case '08':
                $serviceName = 'UPS Worldwide Expedited';
                break;
            case '65':
                $serviceName = 'UPS Worldwide Saver';
                break;
            case '07':
                $serviceName = 'UPS Worldwide Express';
                break;
            case '54':
                $serviceName = 'UPS Worldwide Express Plus';
                break;
            case '92':
                $serviceName = 'UPS SurePost Less than 1LB';
                break;
            case '93':
                $serviceName = 'UPS SurePost 1LB or greater';
                break;
            case '94':
                $serviceName = 'UPS SurePost BPM';
                break;
            case '95':
                $serviceName = 'UPS SurePost Media Mail';
                break;
        }

        return $serviceName;
    }

    /**
     * Service markup
     * */
    public
    function upsCarrierServiceMarkupVal($code, $markup)
    {

        $markupFee = 0;
        switch ($code) {
            case '14':
                $markupFee = $markup['shopify_UPS_Next_Day_Early_AM_mark'] ?? 0;
                break;
            case '01':
                $markupFee = $markup['shopify_UPS_Next_Day_Air_mark'] ?? 0;
                break;
            case '13':
                $markupFee = $markup['shopify_UPS_Next_Day_Air_Saver_mark'] ?? 0;
                break;
            case '59':
                $markupFee = $markup['shopify_UPS_2nd_Day_AM_mark'] ?? 0;
                break;
            case '02':
                $markupFee = $markup['shopify_UPS_2nd_Day_PM_mark'] ?? 0;
                break;

            case '12':
                $markupFee = $markup['shopify_UPS_3_Day_Select_mark'] ?? 0;
                break;
            case '03':
                $markupFee = $markup['shopify_UPS_Ground_mark'] ?? 0;
                break;
            case '11':
                $markupFee = $markup['ups_standard_to_canada_mark'] ?? 0;
                break;
            case '08':
                $markupFee = $markup['ups_worldwide_expedited_mark'] ?? 0;
                break;
            case '65':
                $markupFee = $markup['ups_worldwide_saver_mark'] ?? 0;
                break;
            case '07':
                $markupFee = $markup['ups_worldwide_express_mark'] ?? 0;
                break;
            case '54':
                $markupFee = $markup['ups_worldwide_express_plus_mark'] ?? 0;
                break;
            case '92':
                $markupFee = $markup['shopify_UPS_SurePost_LT_1LB_mark'] ?? 0;
                break;
            case '93':
                $markupFee = $markup['shopify_UPS_SurePost_EG_1LB_mark'] ?? 0;
                break;
            case '94':
                $markupFee = $markup['shopify_UPS_SurePost_Bound_Printed_Matter_mark'] ?? 0;
                break;
            case '95':
                $markupFee = $markup['shopify_UPS_SurePost_Media_mark'] ?? 0;
                break;
            case 'GFP':
                $markupFee = $markup['shopify_UPS_Ground_with_Freight_Pricing_mark'] ?? 0;
                break;
        }

        return $markupFee;
    }


    public function getActiveServices()
    {
        $activeServices = [];
        $allServices = $this->getAllServices();
        if (isset($allServices['shopify_UPS_Ground_with_Freight_Pricing'])) {
            $activeServices[] = 'GFP';
        }
        if (isset($allServices['shopify_UPS_Next_Day_Early_AM'])) {
            $activeServices[] = '14';
        }
        if (isset($allServices['shopify_UPS_Next_Day_Air'])) {
            $activeServices[] = '01';
        }
        if (isset($allServices['shopify_UPS_Next_Day_Air_Saver'])) {
            $activeServices[] = '13';
        }
        if (isset($allServices['shopify_UPS_2nd_Day_AM'])) {
            $activeServices[] = '59';
        }
        if (isset($allServices['shopify_UPS_2nd_Day_PM'])) {
            $activeServices[] = '02';
        }
        if (isset($allServices['shopify_UPS_3_Day_Select'])) {
            $activeServices[] = '12';
        }
        if (isset($allServices['shopify_UPS_Ground'])) {
            $activeServices[] = '03';
        }
        if (isset($allServices['ups_standard_to_canada'])) {
            $activeServices[] = '11';
        }
        if (isset($allServices['ups_worldwide_expedited'])) {
            $activeServices[] = '08';
        }
        if (isset($allServices['ups_worldwide_saver'])) {
            $activeServices[] = '65';
        }
        if (isset($allServices['ups_worldwide_express'])) {
            $activeServices[] = '07';
        }
        if (isset($allServices['ups_worldwide_express_plus'])) {
            $activeServices[] = '54';
        }
        if (isset($allServices['shopify_UPS_SurePost_LT_1LB'])) {
            $activeServices[] = '92';
        }
        if (isset($allServices['shopify_UPS_SurePost_EG_1LB'])) {
            $activeServices[] = '93';
        }
        if (isset($allServices['shopify_UPS_SurePost_Bound_Printed_Matter'])) {
            $activeServices[] = '94';
        }
        if (isset($allServices['shopify_UPS_SurePost_Media'])) {
            $activeServices[] = '95';
        }
        return $activeServices;
    }

    public
    function getAllServices()
    {
        $services = [];
        foreach ($this->quoteSettings['services'] as $service) {
            $services = array_merge($services, $service);
        }
        $activeServices = ProvidersHelperTrait::getEnabledServices($services);
        return array_flip($activeServices);
    }

    public function convertToCents($price)
    {
        return $price * 100;
    }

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

    public
    function setCheapestFromShipment($shipmentRates, $locId)
    {
        $rates = collect($shipmentRates);
        $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
        $this->cheapestRateFromShipment[$locId] = $minRate;
    }

}
