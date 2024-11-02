<?php


namespace App\CustomClasses\Saia;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class SaiaCompileResults extends Saia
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
            Log::info('Exception on compiling Saia Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    /**
     * @param $originsRatesResponse
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public function getCompiledRates($originsRatesResponse, $providerId, $objectData)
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

        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'];

        // Checking count of responses
        if (count($originsRatesResponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesResponse as $locId => $ratesResponse) {
            Log::info('Saia Rates Response : Provider ' . $providerId . ' Response ' . $ratesResponse);
            $serviceArr = [];
            $this->priceDetails = [];
            $ratesResponse = jsonDecode($ratesResponse);
            // Checking if no rates returned
            if (self::isErrorExists($ratesResponse)) {
                // continue;
                return [];
            }
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $this->orderWidgetDetails[$locId] = $originAndItems;
            $ratesResponse = optional($ratesResponse)->q ?? null;
            if (blank($ratesResponse)) {
                return [];
            }

            $responsePrice = $ratesResponse->totalNetCharge;
            $quoteID = $ratesResponse->quoteNumber ?? "";

            $responsePrice = $responsePrice + $productMarkup;

            $this->priceDetails['total_price'] = str_replace(',', '', $responsePrice);
            if ($this->lfgAsOptionEnable) {
                $this->getLiftGatePrice($ratesResponse->surcharges);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
            }
            $transit = $this->getDeliveryEstimates($ratesResponse);
            $label = ($this->quoteSettings['label_as'] == '') ? 'Freight ' : $this->quoteSettings['label_as'] . ' ';
            $normalPrice = $this->isAlwaysLfg ? $this->priceDetails['total_price'] : ($this->isLfgResidential ? $this->priceDetails['total_price'] : $this->priceDetails['total_price_without_liftgate']);
            // Adding Handling fee
            $normalPrice = $this->addHandlingFee($normalPrice, $this->quoteSettings['handling_fee']);
            $serviceArr['normal'] = $this->getServiceArray($label, $transit, $normalPrice, 1, 'nrm', $this->currency);
            $suffix = $this->isAutoResidential ? $this->isLfgResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::R_SUFFIX : '';
            $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
            $serviceArr['normal']['suffix'] = $suffix;
            $serviceArr['normal']['description'] = $this->isAutoResidential ?
                ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            $serviceArr['normal']['quote_id'] = $quoteID;
            $serviceArr['normal'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['normal'],
                $quoteID);
            // For Order Widget
            $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
            $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];
            /////
            if ($this->lfgAsOptionEnable) {
                $lfgPrice = $this->addHandlingFee($this->priceDetails['total_price'],
                    $this->quoteSettings['handling_fee']);
                $serviceArr['liftgate'] = $this->getServiceArray($label, $transit, $lfgPrice, 1, 'lfg',
                    $this->currency);
                $suffix = $this->isAutoResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::L_SUFFIX;
                if ($serviceArr['liftgate']['service_name'] != Constant::FREE_SHIPPING) {
                    $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
                }
                $serviceArr['liftgate']['suffix'] = $suffix;
                $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $serviceArr['liftgate'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['liftgate'],
                    $quoteID);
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
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
            $this->isMultiShipment);
        return $this->rates;

    }

    /**
     * @param $ratesResponse
     * @return bool
     */
    public static function isErrorExists($ratesResponse): bool
    {
        if (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") {
            Log::info('Saia Rates Error ' . jsonEncode($ratesResponse->message));
            return true;
        }
        return false;
    }

    /**
     * @param $surchargeDetail
     * @return void
     */
    public function getLiftGatePrice($surchargeDetail)
    {
        $liftgateFee = $surchargeDetail->liftgateFee ?? 0;
        $this->priceDetails['liftgate'] = $liftgateFee;
        $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $liftgateFee;

    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail): string
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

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

    /**
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups): array
    {
        $normalArr = array_column($groups, 'normal');
        $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
        if ($this->lfgAsOptionEnable) {
            $liftgateArr = array_column($groups, 'liftgate');
            $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                array_column($liftgateArr, 'order_widget_details'));
        }
        $multiResp = [];
        $normalSum = self::sumQuoteTypes($groups, 'normal', 'total_price');
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;

        $multiResp['normal'] = $this->getServiceArray($multiLabel, '', $normalSum, 1, 'ms', $this->currency);
        $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
        if ($normalSum <= 0) {
            $multiResp['normal']['service_name'] = Constant::FREE_SHIPPING;
            $multiResp['normal']['description'] = '';
            $multiResp['normal']['accessorials'] = [];
        } else {
            $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
            $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
            $multiResp['normal']['accessorials'] = $this->getAccessorials();
        }
        $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;

        $liftgateSum = self::sumQuoteTypes($groups, 'liftgate', 'total_price');
        if ($liftgateSum > 0 && $this->lfgAsOptionEnable) {
            $multiResp['liftgate'] = $this->getServiceArray($multiLabel, '', $liftgateSum, 1, 'ms', $this->currency);
            $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
            $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
            $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
        }
        return array_values($multiResp);
    }

    /**
     * @param $array
     * @param $column
     * @param $toSumColumn
     * @return mixed
     */
    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);
    }


}
