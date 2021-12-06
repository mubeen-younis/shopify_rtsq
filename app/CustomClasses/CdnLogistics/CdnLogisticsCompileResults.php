<?php


namespace App\CustomClasses\CdnLogistics;

use App\CustomClasses\CarrierProviders;
use App\CustomClasses\Fedex\Fedex;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CdnLogisticsCompileResults extends CdnLogistics
{
    public $rates;
    public $lfgAsOptionEnable;
    public $isMultiShipment;
    public $priceDetails;
    public $quoteSettings;
    /**
     * @var false
     * Check whether is destination is residential or always quote residential delivery
     */
    public $isResidential;
    public $currency;
    public $orderWidgetDetails;
    /**
     * @var false
     * Automatically detect residential addresses
     */
    public $isAutoResidential;
    /**
     * @var bool
     * Always quote lift gate delivery
     */
    public $isAlwaysLfg;
    /**
     * @var bool
     *  Always include lift gate delivery when a residential address is detected
     */
    public $isLfgResidential;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {
            Log::info('Exception on compiling Cdn Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];

        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();
        if (blank($quoteSettings)) {
            return [];
        }
        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);

        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        $this->isAlwaysLfg = ($this->quoteSettings['always_quote_lift_gate_delivery']) ?
            true : false;
        $this->isLfgResidential = ($this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg']) ? true : false;

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = ($this->quoteSettings['offer_lift_gate_delivery']) ? true : false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesresponse as $locId => $ratesResponse) {
            Log::info('Cdn Rates Response : Provider ' . $providerId . ' Response ' . $ratesResponse);
            $serviceArr = [];
            $this->priceDetails = [];
            $ratesResponse = jsonDecode($ratesResponse);
            // Checking if no rates returned
            if (self::isErrorExists($ratesResponse)) {
                // continue;
                return [];
            }
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->orderWidgetDetails[$locId] = $originAndItems;
            $ratesResponse = $ratesResponse->q;

            $responsePrice = $ratesResponse->quotetotal;
            // Adding Handling fee
            $this->priceDetails['total_price'] = $charge = $this->addHandlingFee((str_replace(',', '', $responsePrice)),
                $this->quoteSettings['handling_fee']);
            if ($this->lfgAsOptionEnable) {
                $this->getLiftgatePrice($ratesResponse->ratequoteline);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
            }
            $deliveryEstimates = $this->quoteSettings['show_delivery_estimate'] ? $ratesResponse->busdays : '0';
            $transit = ($deliveryEstimates > 0) ? " (Estimated transit time of " . $deliveryEstimates . " business days.)" : "";
            $label = ($this->quoteSettings['label_as'] == '') ? 'Freight ' : $this->quoteSettings['label_as'] . ' ';
            $normalPrice = $this->isAlwaysLfg ? $this->priceDetails['total_price'] : ($this->isLfgResidential ? $this->priceDetails['total_price'] : $this->priceDetails['total_price_without_liftgate']);
            $serviceArr['normal'] = $this->getServiceArray($label, $transit, $normalPrice, 1, 'nrm');
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $serviceArr['normal']['service_name'] = $this->isAutoResidential ?
                $serviceArr['normal']['service_name'] . $suffix :
                $serviceArr['normal']['service_name'];
            $serviceArr['normal']['description'] = $this->isAutoResidential ?
                $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
            $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];
            /////
            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'] = $this->getServiceArray($label, $transit, $this->priceDetails['total_price'], 1, 'lfg');
                $serviceArr['liftgate']['service_name'] = $this->isAutoResidential ? $serviceArr['liftgate']['service_name'] . ' (R|L)' : $serviceArr['liftgate']['service_name'] . ' (L)';
                $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                // For Order Widget
                $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
                $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
                $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
                /////
            }

            $groups[$locId] = $serviceArr;
        }

        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = array_values($serviceArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates);
        return $this->rates;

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
            if ($accessor->chargecode == 'LIFT' && !empty($accessor->chrg)) {
                $this->priceDetails['liftgate'] = $accessor->chrg;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $accessor->chrg;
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
        if (isset($ratesResponse->error) && $ratesResponse->error == 1) {
            Log::info('Cdn Rates Error ' . jsonEncode($ratesResponse->error_desc));
            return true;
        }
        return false;
    }

    public function sumServiceRatesForMultiSHip($groups)
    {

        $normalArr = array_column($groups, 'normal');
        $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
        // dd(2, $normalArr, $normalOrderWidgetDet);
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = array_column($groups, 'liftgate');
            $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
        }
        $multiResp = [];
        $normalSum = self::sumQuoteTypes($groups, 'normal', 'total_price');
        if ($normalSum > 0) {
            $multiResp['normal'] = $this->getServiceArray('Freight', '', $normalSum, 1, 'ms');
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
            $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
            $multiResp['normal']['accessorials'] = $this->getAccessorials();
            $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
        }
        $liftgateSum = self::sumQuoteTypes($groups, 'liftgate', 'total_price');
        if ($liftgateSum > 0 && $this->lfgAsOptionEnable) {
            $multiResp['liftgate'] = $this->getServiceArray('Freight', '', $liftgateSum, 1, 'ms');
            $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
            $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
            $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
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

    /* public function singleShipmentDetail($services)
     {
         foreach ($services as $acsType => $service) {
             switch ($acsType) {
                 case "normal":
                     $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R)' : $services[$acsType]['service_name'];
                     $services[$acsType]['description'] = $this->isResidential ? ' with residential delivery' : '';
                     $services[$acsType]['accessorials'] = $this->isResidential ? ['R'] : [];
                     break;
                 case "liftgate";
                     $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R|L)' : $services[$acsType]['service_name'] . ' (L)';
                     $services[$acsType]['description'] = $this->isResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                     $services[$acsType]['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                     break;
             }
         }
         $services = array_values($services);
         foreach ($services as $key => $rate) {
             // $locationId = key($this->orderWidgetDetails);
             $services[$key]['origin_with_items'] = $this->orderWidgetDetails;
             $services[$key]['origin_with_items']
             ['service_detail'] = $rate;
         }
     }*/


}
