<?php


namespace App\CustomClasses\CdnLogistics;

use App\CustomClasses\Fedex\Fedex;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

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
    public $isResidential;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        // TODO : Will get when we add res and lift
        $this->lfgAsOptionEnable = true;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        return (new self())->getCompiledRates($response, $providerId, $objectData);
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        $groups = [];
        $this->isResidential = $objectData['isResidential'] ?? false;
        $quoteSettings = QuoteSettings::getQuoteSettingsByInsId($providerId)->toArray();
        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);
        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = ($this->quoteSettings['offer_lift_gate_delivery'] || ($this->isResidential && $this->quoteSettings['always_quote_lift_gate_delivery'])) ? true : false;
        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }
        foreach ($originsRatesresponse as $locId => $ratesResponse) {
            $ratesResponse = jsonDecode($ratesResponse);
            $this->priceDetails = [];
            // Checking if no rates returned
            if (self::isErrorExists($ratesResponse)) {
                continue;
            }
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
            $serviceArr['normal'] = $this->getServiceArray($label, $transit, $this->priceDetails['total_price_without_liftgate'], 1, 'nrm');
            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'] = $this->getServiceArray($label, $transit, $this->priceDetails['total_price'], 1, 'lfg');
            }
            $groups[$locId] = $serviceArr;
        }
        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = $this->singleShipmentDetail($serviceArr);
        }
        return $this->rates;
        //return $this->rates;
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
        return [
            'service_name' => $label . $transit,
            'service_code' => getUnqServiceCode('cdn', $type, $serviceCount),
            'total_price' => number_format($servicePrice, 2),
            // TODO: Will bedynamic
            'currency' => 'USD',
        ];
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
        $multiResp = [];
        $normalSum = self::sumQuoteTypes($groups, 'normal', 'total_price');
        if ($normalSum > 0) {
            $multiResp['normal'] = $this->getServiceArray('Freight', '', $normalSum, 1, 'ms');
            $multiResp['normal']['service_name'] = $this->isResidential ? $multiResp['normal']['service_name'] . ' (R)' : $multiResp['normal']['service_name'];
            $multiResp['normal']['description'] = $this->isResidential ? 'with residential delivery' : '';
        }
        $liftgateSum = self::sumQuoteTypes($groups, 'liftgate', 'total_price');
        if ($liftgateSum > 0) {
            $multiResp['liftgate'] = $this->getServiceArray('Freight', '', $liftgateSum, 1, 'ms');
            $multiResp['liftgate']['service_name'] = $this->isResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
            $multiResp['liftgate']['description'] = $this->isResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
        }
        return array_values($multiResp);

    }

    public function singleShipmentDetail($services)
    {
        foreach ($services as $acsType => $service) {
            switch ($acsType) {
                case "normal":
                    $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R)' : $services[$acsType]['service_name'];
                    $services[$acsType]['description'] = $this->isResidential ? ' with residential delivery' : '';
                    break;
                case "liftgate";
                    $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R|L)' : $services[$acsType]['service_name'] . ' (L)';
                    $services[$acsType]['description'] = $this->isResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                    break;
            }
        }
        return array_values($services);
    }

//  service arrae hai koi b  agar mormal aarae to auto detect residential on hai to hum r ko add kar dain ga
// service arrae hai koi b  agar liftgate aarae to l to aana he aana hai agar resisential on hai to sath r b aajay ga
    public function setQuoteLabel($acsType, $services)
    {
        switch ($acsType) {
            case "normal":
                $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R)' : $services[$acsType]['service_name'];
                $services[$acsType]['description'] = $this->isResidential ? ' with residential delivery' : '';
                break;
            case "liftgate";
                $services[$acsType]['service_name'] = $this->isResidential ? $services[$acsType]['service_name'] . ' (R|L)' : $services[$acsType]['service_name'] . ' (L)';
                $services[$acsType]['description'] = $this->isResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
                break;
        }
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);

    }

}
