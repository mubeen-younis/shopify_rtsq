<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\BoxSizes;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class CanadaPostSmallCompileRates extends CanadaPostSmall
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
    public $allServices;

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
        $this->allServices = $this->setAllServices();
    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception$exception) {
            Log::info('Exception on compiling Canada Post Small Rates ' . jsonEncode($exception->getTraceAsString()));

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
        $this->isResidential = false;
        $this->isAutoResidential = false;

        // Checking count of responses for multishipment
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }

        Log::info('Canada Post Small Rates Response ' . jsonEncode($originsRatesresponse));

        foreach ($originsRatesresponse as $locId => $canadaPostRates) {

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->isShipmentHazardous = data_get($allOriginAndItems, $locId . '.location_info.is_hazardous', false);
            $activeServices = $this->getActiveServices();

            $ratesResponse = jsonDecode($canadaPostRates);
            $canadaPostRates = optional($ratesResponse)->q ?? [];
            $servicesArr = [];
            $boxesFee = $this->getBoxesFeeFromPackaging($locId);

            foreach ($canadaPostRates as $serviceCode => $serviceResponse) {
                if (self::isErrorExists($serviceResponse)) {
                    continue;
                }

                $data = get_object_vars($serviceResponse);
                $serviceCode = $serviceResponse->{'service-code'} ?? $data['service-code'];

                $serviceTypeArr = $this->getServiceDetail($data, $serviceCode, $ratesResponse, $activeServices, $locId, $originAndItems, $boxesFee);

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
            $this->isMultiShipment = false;
            $this->rates = $this->singleShipmentRates($servicesArr);
        }

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'small', $this->isMultiShipment);

        return $this->rates;
    }

    public function setAllServices()
    {
        $allServicesWithCode = [
            // Domestic Services (CA to CA)
            'canada_regular_parcel' => 'DOM.RP',
            'canada_expedited_parcel' => 'DOM.EP',
            'canada_xpresspost' => 'DOM.XP',
            'canada_xpresspost_certified' => 'DOM.XP.CERT',
            'canada_priority' => 'DOM.PC',
            'canada_library_materials' => 'DOM.LIB',

            // US Services (CA to US)
            'canada_expedited_parcel_usa' => 'USA.EP',
            'canada_priority_worldwide_envelope' => 'USA.PW.ENV',
            'canada_priority_worldwide_pak_usa' => 'USA.PW.PAK',
            'canada_priority_worldwide_parcel_usa' => 'USA.PW.PARCEL',
            'canada_small_packet_usa_air' => 'USA.SP.AIR',
            'canada_tracked_packet_usa' => 'USA.TP',
            'canada_tracked_packet_usa_lvm' => 'USA.TP.LVM',
            'canada_xpresspost_usa' => 'USA.XP',

            // International Services (CA to other countries):
            'canada_xpresspost_international' => 'INT.XP',
            'canada_international_parcel_air' => 'INT.IP.AIR',
            'canada_international_parcel_surface' => 'INT.IP.SURF',
            'canada_priority_worldwide_envelope_int' => 'INT.PW.ENV',
            'canada_priority_worldwide_pak_int' => 'INT.PW.PAK',
            'canada_priority_worldwide_parcel_int' => 'INT.PW.PARCEL',
            'canada_small_packet_international_air' => 'INT.SP.AIR',
            'canada_small_packet_international_surface' => 'INT.SP.SURF',
            'canada_tracked_packet_international' => 'INT.TP',
        ];

        return $allServicesWithCode;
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
        $requestParams = [
            'code' => $serviceCode,
            'locId' => $locId,
            'originAndItems' => $originAndItems,
            'ratesResponse' => $ratesResponse,
            'boxesFee' => $boxesFee,
        ];

        return $this->setServiceRates($serviceDetail, $activeServices, $requestParams);

    }

    public function setServiceRates($serviceDetail, $activeServices, $params = array())
    {
        $locId = $params['locId'];
        $originAndItems = $params['originAndItems'];
        $serviceCode = $params['code'];
        $boxesFee = $params['boxesFee'] ?? 0;

        $price = $this->getPrice($serviceDetail);
        $currencyCode = $this->getCurrencyCode($serviceDetail);
        $price = $this->addCarrierServiceMarkupVal($price, $serviceCode);

        /*Adding boxes fee in quotes*/
        $price = $price + $boxesFee;
        $price = $this->addHazardousMaterialFee($price, $this->isShipmentHazardous, $this->quoteSettings);

        if (in_array($serviceCode, $activeServices)) {
            $serviceName = $this->getServiceName($serviceCode, $serviceDetail);

            $price = $this->addHandlingFee($price, $this->quoteSettings['handling_fee'] ?? 0);
            $transitDate = $this->getDeliveryEstimates($serviceDetail);
            $description = null;

            $serviceArr = $this->getServiceArray($serviceName, $transitDate, $price);
            $serviceArr['description'] = $description;
            $serviceArr['accessorials'] = [];
            $serviceArr['canada_post_service_code'] = $serviceCode;
            $serviceArr['currency'] = $currencyCode;

            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr;
            $serviceArr['order_widget_details'] = $normOrdWidDet['order_widget_details'];

            return $serviceArr;
        }

        return [];
    }

    public function getPrice($serviceDetail)
    {
        $price = 0;

        if (isset($this->quoteSettings['negotiated_rates']) && $this->quoteSettings['negotiated_rates'] == 1) {
            $price = $serviceDetail['price-details']->base ?? 0;
        } else {
            $price = $serviceDetail['price-details']->due ?? 0;
        }

        return $price;
    }

    public function getCurrencyCode($serviceDetail)
    {
        $currencyCode = $serviceDetail['price-details']->currency ?? "USD";

        return $currencyCode;
    }

    public function getServiceName($serviceCode, $serviceDetail)
    {
        $serviceName = $serviceDetail['service-name'] ?? '';

        return $serviceName;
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
            '03',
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
        $markupVal = $this->canadaPostCarrierServiceMarkupVal($serviceCode, $this->quoteSettings['markups']);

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
    public function isServiceEnabled($serviceType, $activeServices)
    {
        return in_array($serviceType, $activeServices);

    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == 'ERROR') {
            Log::info('Canada Post Small Rates Error ' . jsonEncode($ratesResponse));

            return true;
        }

        return false;
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));

        return $sum->sum($toSumColumn);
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
        $deliveryInfo = get_object_vars($serviceDetail['service-standard']);

        if (isset($deliveryInfo['expected-delivery-date']) || isset($deliveryInfo['totalTimeInTransit'])) {
            if (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 2) {
                $deliveryEstimates = " (Estimated number of days until delivery is " . $deliveryInfo['totalTimeInTransit'] . ")";
            } elseif (isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] == 3) {
                $deliveryEstimates = " (Estimated delivery date is " . date('m-d-Y \b\y h:i A', strtotime($deliveryInfo['expected-delivery-date'])) . ")";
            }
        }

        return $deliveryEstimates;
    }

    /**
     * Service markup
     * */
    public function canadaPostCarrierServiceMarkupVal($code, $markupsArr)
    {
        $markupFee = 0;

        foreach ($this->allServices as $key => $value) {
            if ($code == $value) {
                $index = $key . '_mark';
                $markupFee = $markupsArr[$index] ?? 0;

                break;
            }
        }

        return $markupFee;
    }

    public function getActiveServices()
    {
        $allServices = $this->getAllServices();
        if (blank($allServices)) {
            return [];
        }

        $activeServices = [];

        foreach ($this->allServices as $key => $value) {
            if (isset($allServices[$key])) {
                $activeServices[] = $value;
            }
        }

        return $activeServices;
    }

    public function getAllServices()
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
        $packaging = $shipmentPackaging['boxes'] ?? [];
        $canadaPostPackaging = $shipmentPackaging['canada_post']['boxes'] ?? [];
        $boxesFeeArr = [];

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

        // For Canada Post Boxes
        if (!blank($canadaPostPackaging)) {
            $canadaPostPackagingFee = 0;

            foreach ($canadaPostPackaging as $box) {
                $boxId = $box['bin_data']['id'] ?? null;

                if (!blank($boxId)) {
                    $canadaPostPackagingFee += BoxSizes::getBoxFee($boxId);
                }
            }

            $boxesFeeArr['canada_post'] = $canadaPostPackagingFee;
        }

        $boxesFee = $boxesFeeArr['canada_post'] ?? 0;

        return $boxesFee;
    }

    public function setCheapestFromShipment($shipmentRates, $locId)
    {
        $rates = collect($shipmentRates);
        $minRate = $rates->where('total_price', $rates->min('total_price'))->first();

        $this->cheapestRateFromShipment[$locId] = $minRate;
    }

    public function addHazardousMaterialFee($price, $hazardous, $quoteSettings)
    {
        $price = floatval($price);
        $hazardousFee = $quoteSettings['hazardous_material_fee'] ?? 0;

        if ($hazardous == 1 && $price != 0 && $hazardousFee != 0) {
            $price = $price + $hazardousFee;
        }

        return $price;
    }
}
