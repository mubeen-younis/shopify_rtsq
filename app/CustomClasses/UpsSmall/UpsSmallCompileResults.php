<?php


namespace App\CustomClasses\UpsSmall;

use App\Http\Traits\ProvidersHelperTrait;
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
            Log::info('Exception on compiling Fedex Small Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }


    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        dd(34, $originsRatesresponse);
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
            $activeServices = $this->getActiveDomesticOrInternationalServices($originAndItems);
            $servicesArr = [];
            foreach ($types as $type => $servicesResponse) {
                Log::info('Fedex SMall Response By Type : ' . $type . ' :' . $servicesResponse);
                $servicesResponse = jsonDecode($servicesResponse);
                if (self::isErrorExists($servicesResponse)) {
                    continue;
                }
                $serviceTypeArr = $this->getServicesRates($servicesResponse, $type, $activeServices, $locId, $originAndItems);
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
        $this->isMultiShipment = true;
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
        $isError = (isset($ratesResponse->HighestSeverity) && !isset($ratesResponse->RateReplyDetails)) ||
            (!isset($ratesResponse->q)) || isset($ratesResponse->Error) || isset($ratesResponse->q->Error);

        if ($isError) {
            return '';
        }
        $shipmentRates = [];
        $requestParams = ['req_type' => $serviceType, 'locId' => $locId, 'originAndItems' => $originAndItems];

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
                    $nameCond['replace'] = array('FedEx ' => $this->oneRateLabel);
                }
                $nameCond['type'] = $params['req_type'];
                $serviceName = $this->fedexSmallServiceNames($serviceDetail->ServiceType, $nameCond);
                //$price = $this->checkPrice($price);
                $transitDate = $this->getDeliveryEstimates($serviceDetail);
                /**
                 * Set the description line for the international services
                 */
                $description = $this->getIntServiceDescLine();
                // if the service description is note set then
                // check for the autodetect residential.
                if (empty($description)) {
                    $description = $this->isAutoResidential ? 'with residential delivery' : null;
                }

                /*     $isAirService = in_array($serviceDetail->ServiceType, $this->airServices);
                     $this->rates[] = array(
                         'service_name' => $serviceName,
                         'service_code' => ($params['req_type'] == 'one_rate') ? $serviceCode . '_onerate' :
                             ($isAirService ? $serviceCode . '_air' : $serviceCode . '_normal'),
                         'total_price' => $price,
                         'req_type' => $isAirService == 1 && $params['req_type'] == 'normal' ? 'air' : ($params['req_type'] == 'one_rate' ? 'onerate' : $params['req_type']),
                         'currency' => $this->currency,
                         'description' => (isset($description)) ? $description : '',
                         's_type' => $this->isAutoResidential ? 'r' : null,
                         'scac_code' => $serviceDetail->ServiceType
                     );*/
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
        $type = $this->isShipmentInternational ? '_INT_mark' : '_mark';
        $index = $code . $type;
        $markupFee = $markup[$index] ?? 0;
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
        $premiumIndex = $premiumHDServices[$reqType] ?? "";
        //if (isset($activeServices[$premiumIndex]) && !empty($activeServices[$premiumIndex])) {
        if (in_array($premiumIndex, $activeServices)) {
            $isEnabled = true;
        } else {
            $isEnabled = in_array($serviceType, $activeServices);
        }
        return $isEnabled;
    }

    public function getServiceArray($label, $transit, $servicePrice)
    {
        try {
            return [
                'service_name' => $label . $transit,
                'service_code' => Str::orderedUuid()->toString(),
                'total_price' => $servicePrice,
                'currency' => $this->currency
            ];
        } catch (\Exception $exception) {
            Log::info('Exception on Getting Service');
            // dd($servicePrice, $exception);
        }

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
         *
         *
         * delivery_estimate_options == 1 means Don't display delivery estimates.
         * delivery_estimate_options == 2 means Display estimated number of days.
         * delivery_estimate_options == 3 means Display estimated delivery date.
         */
        $deliveryEstimates = "";
        if (isset($serviceDetail->DeliveryTimestamp) || isset($serviceDetail->totalTransitTimeInDays)) {
            if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
                $deliveryEstimates = " (Estimated number of days until delivery is " . $serviceDetail->totalTransitTimeInDays . ")";
            } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
                $deliveryEstimates = " (Estimated delivery date is " . date('m-d-Y \b\y h:i A', strtotime($serviceDetail->DeliveryTimestamp)) . ")";
            }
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

    function upsServiceNameByCode($code)
    {

        $service_name = '';
        switch ($code) {
            case '14':
                $service_name = 'UPS Next Day Air Early';
                break;
            case '01':
                $service_name = 'UPS Next Day Air';
                break;
            case '13':
                $service_name = 'UPS Next Day Air Saver';
                break;
            case '59':
                $service_name = 'UPS 2nd Day Air A.M.';
                break;
            case '02':
                $service_name = 'UPS 2nd Day Air';
                break;

            case '12':
                $service_name = 'UPS 3 Day Select';
                break;
            case '03':
                $service_name = 'UPS Ground';
                break;
            case '11':
                $service_name = 'UPS Standard';
                break;
            case '08':
                $service_name = 'UPS Worldwide Expedited';
                break;
            case '65':
                $service_name = 'UPS Worldwide Saver';
                break;
            case '07':
                $service_name = 'UPS Worldwide Express';
                break;
            case '54':
                $service_name = 'UPS Worldwide Express Plus';
                break;
            case '92':
                $service_name = 'UPS SurePost Less than 1LB';
                break;
            case '93':
                $service_name = 'UPS SurePost 1LB or greater';
                break;
            case '94':
                $service_name = 'UPS SurePost BPM';
                break;
            case '95':
                $service_name = 'UPS SurePost Media Mail';
                break;
        }

        return $service_name;
    }

    /**
     * Service markup (Azeem)
     * */
    function upsCarrierServiceMarkupVal($code, $markup)
    {

        $markupFee = 0;
        switch ($code) {
            case '14':
                $markupFee = $markup['shopify_UPS_Next_Day_Early_AM_mark'];
                break;
            case '01':
                $markupFee = $markup['shopify_UPS_Next_Day_Air_mark'];
                break;
            case '13':
                $markupFee = $markup['shopify_UPS_Next_Day_Air_Saver_mark'];
                break;
            case '59':
                $markupFee = $markup['shopify_UPS_2nd_Day_AM_mark'];
                break;
            case '02':
                $markupFee = $markup['shopify_UPS_2nd_Day_PM_mark'];
                break;

            case '12':
                $markupFee = $markup['shopify_UPS_3_Day_Select_mark'];
                break;
            case '03':
                $markupFee = $markup['shopify_UPS_Ground_mark'];
                break;
            case '11':
                $markupFee = $markup['ups_standard_to_canada_mark'];
                break;
            case '08':
                $markupFee = $markup['ups_worldwide_expedited_mark'];
                break;
            case '65':
                $markupFee = $markup['ups_worldwide_saver_mark'];
                break;
            case '07':
                $markupFee = $markup['ups_worldwide_express_mark'];
                break;
            case '54':
                $markupFee = $markup['ups_worldwide_express_plus_mark'];
                break;
            case '92':
                $markupFee = $markup['shopify_UPS_SurePost_LT_1LB_mark'];
                break;
            case '93':
                $markupFee = $markup['shopify_UPS_SurePost_EG_1LB_mark'];
                break;
            case '94':
                $markupFee = $markup['shopify_UPS_SurePost_Bound_Printed_Matter_mark'];
                break;
            case '95':
                $markupFee = $markup['shopify_UPS_SurePost_Media_mark'];
                break;
            case 'GFP':
                $markupFee = $markup['shopify_UPS_Ground_with_Freight_Pricing_mark'];
                break;
        }

        return $markupFee;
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
