<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use phpDocumentor\Reflection\Types\True_;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class FedexCompileResults extends Fedex
{
    public $rates;
    public $lfgStatus;
    public $lfgAsOptionEnable;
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
    /**
     * @var bool
     *  Flag for hold at terminal
     */
    public $holdAtTerminal;
    public $multiShipLabel = "Freight";
    /**
     * @var array|mixed
     */
    private $connectionSettings;

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->lfgStatus = false;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];
        $this->connectionSettings = [];

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {

            Log::info('Exception on compiling Fedex Ltl Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesResponse, $providerId, $objectData)
    {
        Log::info('Fedex Rates Response: Provider Id : ' . $providerId . ' Response : ' . jsonEncode($originsRatesResponse));
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';

        //For getting Connection settings
        $providers = $objectData['installedProviders'] ?? [];
        $this->connectionSettings = collect($providers)->where('installed_provider_id', $providerId)->first() ?? [];
        $this->connectionSettings = jsonDecode($this->connectionSettings['connection_settings'], true);
        $quoteSettings = optional(QuoteSettings::getQuoteSettingsByInsId($providerId))->toArray();

        if (blank($this->connectionSettings) || blank($quoteSettings)) {
            return [];
        }

        $this->quoteSettings = jsonDecode($quoteSettings['settings'], true);


        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;
        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'];
        $this->holdAtTerminal = (isset($this->quoteSettings['hold_at_terminal']) && $this->quoteSettings['hold_at_terminal']) ||
            (isset($this->quoteSettings['fedex_freight_economy_htm']) && $this->quoteSettings['fedex_freight_economy_htm']) ||
            (isset($this->quoteSettings['fedex_freight_priority_htm']) && $this->quoteSettings['fedex_freight_priority_htm']);

        // Checking count of responses
        if (count($originsRatesResponse) > 1) {
            $this->isMultiShipment = true;
        }

        foreach ($originsRatesResponse as $locId => $ratesResponse) {
            Log::info('Fedex Rates Response : Provider ' . $providerId . ' Response ' . $ratesResponse);
            $ratesResponse = jsonDecode($ratesResponse);


            // Checking if no rates returned
            if (self::isErrorExists($ratesResponse)) {
                // continue;
                return [];
            }
            $this->lfgStatus = isset($ratesResponse->liftGateStatus) && $ratesResponse->liftGateStatus == "l";
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);

            $this->orderWidgetDetails[$locId] = $originAndItems;
            $ratesResponse = $ratesResponse->q;
            $serviceArr = [];

            foreach ($ratesResponse as $service) {
                $serviceType = strtolower($service->serviceType);

                if (!isset($this->quoteSettings[$serviceType]) || !$this->quoteSettings[$serviceType]) {
                    continue;
                }
                // Added this condition to format new api response to the old api response formats used indexes
                if (isset($this->connectionSettings['api_type']) && $this->connectionSettings['api_type'] == "new") {
                    $service = $this->formatNewAPILikeOLDAPIResponse($service);
                }

                $serviceArr[$serviceType] = $this->getRatesServiceArray($service, $serviceType, $locId,
                    $originAndItems);
            }

            if (blank($serviceArr)) {
                continue;
            }

            $groups[$locId] = $serviceArr;
        }

        // Checking if responses and groups are greater than 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = $this->singleShipmentRates($serviceArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
            $this->isMultiShipment);
        return $this->rates;

    }

    public function formatNewAPILikeOLDAPIResponse($service)
    {

        $formattedService['totalNetCharge'] = (object)[
            'Amount' => optional($service)->ratedShipmentDetails->ACCOUNT->totalNetCharge ?? 0,
            'Currency' => optional($service)->ratedShipmentDetails->ACCOUNT->currency ?? "USD",
        ];
        $formattedService['quoteNumber'] = optional($service)->ratedShipmentDetails->ACCOUNT->quoteNumber ?? "";

        $formattedService['surcharges'] = optional($service)->ratedShipmentDetails->ACCOUNT->shipmentRateDetail->surCharges ?? [];

        $formattedService['deliveryTimestamp'] = optional($service)->operationalDetail->deliveryDate ?? "";
        $formattedService['totalTransitTimeInDays'] = optional($service)->operationalDetail->totalTransitTimeInDays ?? "";

        $formattedService['holdAtTerminalResponse'] = optional($service)->holdAtTerminalResponse ?? [];

        return (object)$formattedService;

    }

    public static function isErrorExists($ratesResponse)
    {
        if (isset($ratesResponse->severity)) {
            Log::info('Fedex Rates Error ' . jsonEncode($ratesResponse->Message));
            return true;
        }
        return false;
    }

    public function getRatesServiceArray($ratesResponse, $serviceType, $locId, $originAndItems)
    {
        $this->priceDetails = [];
        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

        $serviceArr = [];
        $responsePrice = $ratesResponse->totalNetCharge->Amount;
        //Adding product level markup
        $responsePrice = $responsePrice + $productMarkup;
        $this->priceDetails['total_price'] = str_replace(',', '', $responsePrice);

        if ($this->lfgStatus) {
            $this->getLiftgatePrice($ratesResponse->surcharges);
        } else {
            // If there is no liftgate option enabled then actual price is without liftgate price
            $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'];
        }

        $transit = $this->getDeliveryEstimates($ratesResponse);
        $fedexServiceType = $this->getFedexServiceType($serviceType);
        $label = $this->getLabelByType($fedexServiceType);
        $normalPrice = $this->isAlwaysLfg ? $this->priceDetails['total_price'] : ($this->isLfgResidential ? $this->priceDetails['total_price'] : $this->priceDetails['total_price_without_liftgate']);
        $normalPrice = $this->addHandlingFee($normalPrice, $this->quoteSettings['handling_fee']);

        $serviceArr['normal'] = $this->getServiceArray($label, $transit, $normalPrice, 1, 'nrm', $this->currency);
        $suffix = $this->isAutoResidential ? $this->isLfgResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::R_SUFFIX : '';
        $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
        $serviceArr['normal']['suffix'] = $suffix;
        $serviceArr['normal']['description'] = $this->isAutoResidential ?
            ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';
        $serviceArr['normal']['accessorials'] = $this->getAccessorials();
        $serviceArr['normal']['scac'] = $serviceType;
        $serviceArr['normal']['transit'] = $transit . $suffix;
        // For Order Widget
        $normOrdWidDet['order_widget_details'][$locId] = $originAndItems;
        $normOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['normal'];
        $serviceArr['normal']['order_widget_details'] = $normOrdWidDet['order_widget_details'];
        /* Liftgate
         * Checking if Liftgate as an option selected
        * */
        if ($this->lfgAsOptionEnable) {
            $lfgPrice = $this->addHandlingFee($this->priceDetails['total_price'], $this->quoteSettings['handling_fee']);
            $serviceArr['liftgate'] = $this->getServiceArray($label, $transit, $lfgPrice, 1, 'lfg', $this->currency);
            $suffix = $this->isAutoResidential ? ' ' . Constant::R_L_SUFFIX : ' ' . Constant::L_SUFFIX;
            if ($serviceArr['liftgate']['service_name'] != Constant::FREE_SHIPPING) {
                $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
            }
            $serviceArr['liftgate']['suffix'] = $suffix;
            $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
            $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
            $serviceArr['liftgate']['scac'] = $serviceType;
            $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $transit . ' (R|L)' : $transit . ' (L)';

            // For Order Widget
            $lfgOrdWidDet['order_widget_details'][$locId] = $originAndItems;
            $lfgOrdWidDet['order_widget_details'][$locId]['service'] = $serviceArr['liftgate'];
            $serviceArr['liftgate']['order_widget_details'] = $lfgOrdWidDet['order_widget_details'];
            /////
        }
        /* Hold At Terminal
         * Checking if hold at terminal is enabled and Ws returned hold at termianl response
         * */

        if ($this->holdAtTerminal && isset($ratesResponse->holdAtTerminalResponse)) {
            $holdAtTermResp = $this->formatHoldAtTerminalResponse($ratesResponse->holdAtTerminalResponse, $label,
                $serviceType);

            if (!empty($holdAtTermResp)) {
                $serviceArr['hold_at_term'] = $this->getServiceArray($holdAtTermResp['service_name'], '',
                    $holdAtTermResp['total_price'], 1, 'htm', $this->currency);
                $serviceArr['hold_at_term']['description'] = $holdAtTermResp['description'];
                $serviceArr['hold_at_term']['accessorials'] = ['T'];
                $serviceArr['hold_at_term']['suffix'] = Constant::T_SUFFIX;
                $serviceArr['hold_at_term']['scac'] = $serviceType;
                $serviceArr['hold_at_term']['transit'] = $holdAtTermResp['service_name'];

                // For Order Widget
                $holdAtTermOrdWid['order_widget_details'][$locId] = $originAndItems;
                $holdAtTermOrdWid['order_widget_details'][$locId]['service'] = $serviceArr['hold_at_term'];
                $serviceArr['hold_at_term']['order_widget_details'] = $holdAtTermOrdWid['order_widget_details'];
                /////
            }

        }

        return $serviceArr;
    }


    public function getLiftgatePrice($surchargeDetail)
    {
        try {
            //In this condition we check for both New And OLD API Prices
            foreach ($surchargeDetail as $accessor) {
                if ((isset($accessor->SurchargeType) && $accessor->SurchargeType == 'LIFTGATE_DELIVERY') ||
                    (isset($accessor->type) && $accessor->type == 'LIFTGATE_DELIVERY')
                ) {

                    $liftGatePrice = $accessor->Amount->Amount ?? $accessor->amount ?? 0;
                    $this->priceDetails['liftgate'] = $liftGatePrice;
                    $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $liftGatePrice;
                }
            }
        } catch (\Exception|\Throwable $exception) {

            Log::info('Exception on getting liftgate price in fedex ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->deliveryTimestamp ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days);

    }

    public function getFedexServiceType($serviceName)
    {
        $serviceTitle = '';
        switch (strtoupper($serviceName)) {
            case 'FEDEX_FREIGHT_ECONOMY':
                $serviceTitle = 'Economy';
                break;
            case 'FEDEX_FREIGHT_PRIORITY':
                $serviceTitle = 'Priority';
                break;
            default:
                $serviceTitle = ucwords(str_replace("_", " ", $serviceName));
        }
        return $serviceTitle;
    }

    public function getLabelByType($fedexServiceType)
    {
        if ($fedexServiceType == "Economy") {
            $label = isset($this->quoteSettings['economy_label']) && trim($this->quoteSettings['economy_label']) != null ? $this->quoteSettings['economy_label'] . ' ' : 'FedEx Freight Economy ';
        } else {
            $label = isset($this->quoteSettings['priority_label']) && trim($this->quoteSettings['priority_label']) != null ? $this->quoteSettings['priority_label'] . ' ' : 'FedEx Freight Priority ';
        }
        return $label;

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

    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $label, $serviceType)
    {
        try {
            $serviceType = strtolower($serviceType);
            $serviceCheck = $serviceType . '_htm';
            $htmCharge = $holdAtTerminalResponse->totalNetCharge ?? "";

            if (!isset($this->quoteSettings[$serviceCheck]) || !$this->quoteSettings[$serviceCheck] || isset($holdAtTerminalResponse->severity) || empty($htmCharge)) {
                return [];
            }

            $transit = $this->getDeliveryEstimates($holdAtTerminalResponse);
            // Get the miles text form the response.
            //Added ternanry operator for managing new API and OLD FedEx API
            $milesText = $holdAtTerminalResponse->distance->Value ?? $holdAtTerminalResponse->distance->value ?? "";

            // Only get numbers (miles) from the string
            $miles = (float)$milesText;
            // Get transit date or days according to quoteSettings


            // Initialize the empty address string
            $address = '';

            // Concatenate all the info to make the complete string. This string will be used as a description for the
            // service on the checkout page.
            //$holdDescription = 'Hold at terminal | ';
            $holdDescription = $miles . ' miles away | ';

            if (isset($this->connectionSettings['api_type']) && $this->connectionSettings['api_type'] == "new") {
                $address .= (is_array($holdAtTerminalResponse->address->streetLines) ? $holdAtTerminalResponse->address->streetLines[0]
                        : $holdAtTerminalResponse->address->streetLines) . ', ';
                $address .= $holdAtTerminalResponse->address->city . ' ';
                $address .= $holdAtTerminalResponse->address->stateOrProvinceCode . ' ';
                $address .= $holdAtTerminalResponse->address->postalCode;
                $phone = $holdAtTerminalResponse->custServicePhoneNbr->phoneNumber;
            } else {
                $address .= (is_array($holdAtTerminalResponse->address->StreetLines) ? $holdAtTerminalResponse->address->StreetLines[0]
                        : $holdAtTerminalResponse->address->StreetLines) . ', ';
                $address .= $holdAtTerminalResponse->address->City . ' ';
                $address .= $holdAtTerminalResponse->address->StateOrProvinceCode . ' ';
                $address .= $holdAtTerminalResponse->address->PostalCode;
                $phone = $holdAtTerminalResponse->custServicePhoneNbr->PhoneNumber;
            }


            $description = $holdDescription . $address . ' | T: ' . $phone;


            $totalPrice = $this->addHandlingFee((str_replace(',', '', $htmCharge)),
                $this->quoteSettings['hold_at_terminal_price'] ?? 0);

            $holdAtTermLabel = $this->quoteSettings[$serviceType . '_htm_label'] ?? "";
            $serviceLabel = empty($holdAtTermLabel) ? $label . $transit . ' (T)' : $holdAtTermLabel;

            return [
                'service_name' => $serviceLabel,
                'total_price' => $totalPrice,
                'description' => 'Hold at terminal | ' . $description
            ];

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on getting hold at terminal for fedex' . jsonEncode(getExceptionLogArr($exception)));
            return [];
        }

    }

    public function sumServiceRatesForMultiSHip($groups)
    {
        /*
         * Grouping Services According to Service Type
         *
         * e.g fedex_freight_priority
         * */
        $filteredArray = [];
        foreach ($groups as $locId => $services) {
            foreach ($services as $serviceType => $rates) {
                $filteredArray[$serviceType][] = $rates;
            }

        }
        $multiResp = [];
        $normalPrioritySum = 0;
        $liftgatePrioritySum = 0;
        $holdAtTermPrioritySum = 0;
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;
        /*
         * Checking if customer enabled fedex priority and fedex priority is there in results
         *
         * Making SUm of all priorities service types e.g normal,liftgate,hold at terminal
         * */
        if (isset($filteredArray['fedex_freight_priority'])) {
            $priorityArray = $filteredArray['fedex_freight_priority'];
            $normalPrioritySum = self::sumQuoteTypes($priorityArray, 'normal', 'total_price');

            $normalArr = array_column($priorityArray, 'normal');
            $normalOrderWidgetDet = call_user_func_array('array_merge',
                array_column($normalArr, 'order_widget_details'));
            $multiResp['normal'] = $this->getServiceArray($multiLabel, '', $normalPrioritySum, 1, 'ms',
                $this->currency);
            $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
            if ($normalPrioritySum <= 0) {
                $multiResp['normal']['service_name'] = Constant::FREE_SHIPPING;
                $multiResp['normal']['description'] = '';
                $multiResp['normal']['accessorials'] = [];
            } else {
                $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
                $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
                $multiResp['normal']['accessorials'] = $this->getAccessorials();
            }

            $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;

            $liftgatePrioritySum = self::sumQuoteTypes($priorityArray, 'liftgate', 'total_price');
            if ($liftgatePrioritySum > 0 && $this->lfgAsOptionEnable) {
                $liftgateArr = array_column($priorityArray, 'liftgate');
                $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                    array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray($multiLabel, '', $liftgatePrioritySum, 1, 'ms',
                    $this->currency);
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }
            $holdAtTermPrioritySum = self::sumQuoteTypes($priorityArray, 'hold_at_term', 'total_price');
            if ($holdAtTermPrioritySum > 0 && $this->holdAtTerminal) {
                $holdAtTermArr = array_column($priorityArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge',
                    array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray($multiLabel, '', $holdAtTermPrioritySum, 1, 'ms',
                    $this->currency);
                $multiResp['hold_at_term']['service_name'] = $multiResp['hold_at_term']['service_name'] . ' (T)';
                $multiResp['hold_at_term']['description'] = '';
                $multiResp['hold_at_term']['accessorials'] = ['T'];
                $multiResp['hold_at_term']['order_widget_details'] = $holdAtTermOrderWidgetDet;
            }
        }
        /*
         * Checking if Fedex Economy Service is there
         *
         *
         * if fedex economies normal service sum is less than fedex priorities normal service sum then overriding the data of multiresponse of normal
            * if fedex economies liftgate service sum is less than fedex priorities liftgate service sum then overriding the data of multiresponse of liftgate

         * */
        if (isset($filteredArray['fedex_freight_economy'])) {
            $economyArray = $filteredArray['fedex_freight_economy'];
            $normalEconomySum = self::sumQuoteTypes($economyArray, 'normal', 'total_price');
            if ($normalEconomySum > 0 && ($normalPrioritySum == 0 || $normalPrioritySum > $normalEconomySum)) {
                $normalArr = array_column($economyArray, 'normal');
                $normalOrderWidgetDet = call_user_func_array('array_merge',
                    array_column($normalArr, 'order_widget_details'));
                $multiResp['normal'] = $this->getServiceArray($multiLabel, '', $normalEconomySum, 1, 'ms',
                    $this->currency);
                $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
                $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
                $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
                $multiResp['normal']['accessorials'] = $this->getAccessorials();
                $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
            }
            $liftgateEconomySum = self::sumQuoteTypes($economyArray, 'liftgate', 'total_price');
            if (($liftgateEconomySum > 0 && $this->lfgAsOptionEnable) && ($liftgatePrioritySum == 0 || $liftgatePrioritySum > $liftgateEconomySum)) {
                $liftgateArr = array_column($economyArray, 'liftgate');
                $liftgateOrderWidgetDet = call_user_func_array('array_merge',
                    array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray($multiLabel, '', $liftgateEconomySum, 1, 'ms',
                    $this->currency);
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }
            $holdAtTermEconomySum = self::sumQuoteTypes($economyArray, 'hold_at_term', 'total_price');
            if (($holdAtTermEconomySum > 0 && $this->holdAtTerminal) && ($holdAtTermPrioritySum == 0 || $holdAtTermPrioritySum > $holdAtTermEconomySum)) {
                $holdAtTermArr = array_column($economyArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge',
                    array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray($multiLabel, '', $holdAtTermEconomySum, 1, 'ms',
                    $this->currency);
                $multiResp['hold_at_term']['service_name'] = $multiResp['hold_at_term']['service_name'] . ' (T)';
                $multiResp['hold_at_term']['description'] = '';
                $multiResp['hold_at_term']['accessorials'] = ['T'];
                $multiResp['hold_at_term']['order_widget_details'] = $holdAtTermOrderWidgetDet;
            }
        }
        return array_values($multiResp);
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {

        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);


    }

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }


}
