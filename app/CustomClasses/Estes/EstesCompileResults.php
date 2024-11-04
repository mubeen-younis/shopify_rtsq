<?php


namespace App\CustomClasses\Estes;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class EstesCompileResults extends Estes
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

    public $holdAtTerminal;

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
            Log::info('Exception on compiling Estes Rates ' . jsonEncode($exception->getTraceAsString()));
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

        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'];

        $this->holdAtTerminal = $this->quoteSettings['hold_at_terminal'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }


        foreach ($originsRatesresponse as $locId => $estesRates) {
            Log::info('Estes Rates Response : Provider ' . $providerId . ' Response ' . $estesRates);
            $serviceArr = [];
            $this->priceDetails = [];
            $estesRates = jsonDecode($estesRates);
            // Checking if no rates returned
            if (self::isErrorExists($estesRates)) {
                // continue;
                return [];
            }
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $this->orderWidgetDetails[$locId] = $originAndItems;

            $holdAtTerminalResponse = $estesRates->holdAtTerminalResponse ?? [];
            $estesRates = $estesRates->q;

            $ratesResponse = [];
            // Get Standard LTL index response
            foreach ($estesRates as $rate) {
                if ($rate->ratserviceLevel->rattext == "LTL Standard Transit") {
                    $ratesResponse = $rate;
                    break;
                }

            }

            if (blank($ratesResponse)) {
                return [];
            }


            $responsePrice = $ratesResponse->ratpricing->rattotalPrice;
            //Adding product level markup
            $responsePrice = $responsePrice + $productMarkup;
            // Adding Handling fee
            $this->priceDetails['total_price'] = str_replace(',', '', $responsePrice);
            if ($this->lfgAsOptionEnable) {
                $this->getLiftgatePrice($ratesResponse->rataccessorialInfo->rataccessorial);
            } else {
                // If there is no liftgate option enabled then actual price is without liftgate price
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
            }

            $transit = $this->getDeliveryEstimates($ratesResponse->ratdelivery);
            $label = ($this->quoteSettings['label_as'] == '') ? 'Freight ' : $this->quoteSettings['label_as'] . ' ';
            $normalPrice = $this->isAlwaysLfg ? $this->priceDetails['total_price'] : ($this->isLfgResidential ? $this->priceDetails['total_price'] : $this->priceDetails['total_price_without_liftgate']);
            // Adding Handling fee
            $normalPrice = $this->addHandlingFee($normalPrice, $this->quoteSettings['handling_fee']);
            $serviceArr['normal'] = $this->getServiceArray($label, $transit, $normalPrice, 1, 'nrm', $this->currency);
            $suffix = $this->isAutoResidential ? $this->isLfgResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::R_SUFFIX : '';
            $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
            $serviceArr['normal']['suffix'] = $suffix;
            $serviceArr['normal']['description'] = $this->isAutoResidential ?
                ($this->isLfgResidential ? ' with residential and lift gate delivery' : ' with residential delivery') : '';
            $serviceArr['normal']['accessorials'] = $this->getAccessorials();
            $serviceArr['normal'] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr['normal'],
                $ratesResponse->ratquoteNumber ?? "");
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
                    $ratesResponse->ratquoteNumber ?? "");
                // For Order Widget
                $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
                $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
                $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
                /////
            }

            if ($this->holdAtTerminal && !empty($holdAtTerminalResponse)) {
                $holdAtTermResp = $this->formatHoldAtTerminalResponse($holdAtTerminalResponse, $label);
                if (!empty($holdAtTermResp)) {
                    $serviceArr['hold_at_term'] = $this->getServiceArray($holdAtTermResp['service_name'], '',
                        $holdAtTermResp['total_price'], 1, 'htm', $this->currency);
                    $serviceArr['hold_at_term']['description'] = $holdAtTermResp['description'];
                    $serviceArr['hold_at_term']['accessorials'] = ['T'];
                    $serviceArr['hold_at_term']['suffix'] = '(T)';
                    $serviceArr['hold_at_term']['scac'] = 'exla';
                    $serviceArr['hold_at_term']['transit'] = $holdAtTermResp['service_name'];

                    // For Order Widget
                    $holdAtTermOrdWid['order_widget_details'][$locId] = $originAndItems;
                    $holdAtTermOrdWid['order_widget_details'][$locId]['service'] = $serviceArr['hold_at_term'];
                    $serviceArr['hold_at_term']['order_widget_details'] = $holdAtTermOrdWid['order_widget_details'];
                    /////
                }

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

    public static function isErrorExists($estesRates)
    {
        if (isset($estesRates->severity) && $estesRates->severity == "ERROR") {
            Log::info('Estes Rates Error ' . jsonEncode($estesRates->message));
            return true;
        }
        return false;
    }

    /**
     * @param $surchargeDetail
     * @return void
     */
    public function getLiftgatePrice($surchargeDetail)
    {
        if (!empty($surchargeDetail) && is_array($surchargeDetail)) {
            $liftgateFee = 0;

            foreach ($surchargeDetail as $surcharge) {
                if ($surcharge->ratcode == "LGATE") {
                    $liftgateFee = $surcharge->ratcharge;
                    break;
                }
            }

            $this->priceDetails['liftgate'] = $liftgateFee;
            $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $liftgateFee;
        } else {
            $this->priceDetails['liftgate'] = 0;
            $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
        }


    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        try {
            $date = $serviceDetail->ratdate . " " . $serviceDetail->rattime;
            $days = $serviceDetail->totalTransitTimeInDays ?? null;
            return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days);
        } catch (\Exception $exception) {
            return "";
        }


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

    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $label)
    {
        // Check for the errors.
        if (!isset($holdAtTerminalResponse->terminalInfo->address)) {
            return [];
        }

        $holdStandardResponse = [];
        $terminalInfo = $holdAtTerminalResponse->terminalInfo;
        $holdAtTerminalResponse = $holdAtTerminalResponse->q;


        // Get Standard LTL index response
        foreach ($holdAtTerminalResponse as $rate) {
            if ($rate->ratserviceLevel->rattext == "LTL Standard Transit") {
                $holdStandardResponse = $rate;
                break;
            }

        }

        if (blank($holdStandardResponse)) {
            return [];
        }


        // Get the miles text form the response.
        $milesText = $terminalInfo->distance->text;

        // Only get numbers (miles) from the string
        $miles = (float)$milesText;
        // Get transit date or days according to quoteSettings
        $transit = $this->getDeliveryEstimates($holdStandardResponse->ratdelivery);


        // Initialize the empty address string
        $address = '';

        // Concatenate all the info to make the complete string. This string will be used as a description for the
        // service on the checkout page.
        //$holdDescription = 'Hold at terminal | ';
        $holdDescription = $miles . ' miles away | ';
        $address .= $terminalInfo->address->tranline1 . ', ';
        $address .= $terminalInfo->address->trancity . ' ';
        $address .= $terminalInfo->address->transtateProvince . ' ';
        $address .= $terminalInfo->address->tranpostalCode;
        $phone = $terminalInfo->phoneNumber->trancountry . '-' . $terminalInfo->phoneNumber->tranareaCode . '-' . $terminalInfo->phoneNumber->transubscriber;
        $description = $holdDescription . $address . ' | T: ' . $phone;
        $totalPrice = $this->addHandlingFee((str_replace(',', '', $holdStandardResponse->ratpricing->rattotalPrice)),
            $this->quoteSettings['hold_at_terminal_price'] ?? 0);

        $holdAtTermLabel = $this->quoteSettings['hold_at_terminal_label'] ?? "";
        $serviceLabel = empty($holdAtTermLabel) ? $label . $transit . ' (T)' : $holdAtTermLabel;

        $holdTerminal = [
            'service_name' => $serviceLabel,
            'total_price' => $totalPrice,
            'description' => 'Hold at terminal | ' . $description
        ];

        return $holdTerminal;
    }

    public function sumServiceRatesForMultiSHip($groups)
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

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {

        return sumQuoteTypesResults($array, $column, $toSumColumn);

    }


}
