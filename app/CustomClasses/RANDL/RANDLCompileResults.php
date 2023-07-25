<?php


namespace App\CustomClasses\RANDL;

use App\Constants\Constant;
use App\CustomClasses\RANDL\RANDL;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use phpDocumentor\Reflection\Types\True_;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class RANDLCompileResults extends RANDL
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

    public $insideDeliveryAsOption;
    public $multiShipLabel = "Freight";

    public $label = "";

    public $transit = "";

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

    }

    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception $exception) {
            dd(333, $exception);
            Log::info('Exception on compiling RANDL Ltl Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        Log::info('RANDL Rates Response: Provider Id : ' . $providerId . ' Response : ' . jsonEncode($originsRatesresponse));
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
        $this->holdAtTerminal = $this->quoteSettings['hold_at_terminal'] ?? false;
        $this->insideDeliveryAsOption = $this->quoteSettings['inside_delivery_as_option'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }


        foreach ($originsRatesresponse as $locId => $xmlResponse) {
            Log::info('RANDL Rates Response : Provider ' . $providerId . ' Response ' . $xmlResponse);

            $xmlResponse = jsonDecode($xmlResponse);
            if (blank($xmlResponse) || isset($xmlResponse->error)) {
                return [];
            }

            $ratesResponse = [];
            $insideDeliveryResponse = [];
            $insideDeliveryAdditionalCharges = null;
            $this->lfgStatus = isset($xmlResponse->liftGateStatus) && $xmlResponse->liftGateStatus == "l" ? True : false;
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->orderWidgetDetails[$locId] = $originAndItems;

            // Checking if no rates returned
            if (optional($xmlResponse)->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->WasSuccess == 'true') {

                $additionalCharges = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->Charges->Charge ?? 0;
                //Checking if the services returned in form of array
                if (is_array($xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel)) {
                    $ratesResponse = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel;
                } else {
                    $ratesResponse[] = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel;
                }


                $holdAtTerminalResponse = isset($xmlResponse->holdAtTerminalResponse) ? $xmlResponse->holdAtTerminalResponse : null;


                if (isset($xmlResponse->quotesWithInsideDel) && $xmlResponse->quotesWithInsideDel->soapBody->
                    GetRateQuoteResponse->GetRateQuoteResult->WasSuccess == 'true') {

                    if (isset($xmlResponse->quotesWithInsideDel->soapBody->GetRateQuoteResponse->
                        GetRateQuoteResult->Result)) {
                        // inside delivery response
                        $insideDeliveryResponse = $xmlResponse->quotesWithInsideDel->soapBody->GetRateQuoteResponse->
                        GetRateQuoteResult->Result;
                        $insideDeliveryAdditionalCharges = $insideDeliveryResponse->Charges->Charge;
                    }
                }
            } else {
                return [];
            }


            $params = ['holdAtTerminalResponse' => $holdAtTerminalResponse,
                'additionalCharges' => $additionalCharges,
                'insideDeliveryAdditionalCharges' => $insideDeliveryAdditionalCharges ?? "",
                'insideDeliveryResponse' => $insideDeliveryResponse ?? [],
            ];

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems, $params);

            if (blank($serviceArr)) {
                continue;
            }
            $groups[$locId] = $serviceArr;
        }


        // Checking if responses and groups are greater then 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups);
        } else {
            $this->rates = $this->singleShipmentRates($serviceArr);
        }
        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl', $this->isMultiShipment);
        return $this->rates;

    }

    public function singleShipmentRates($rates)
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }

    public function getRatesServiceArray($ratesResponse, $locId, $originAndItems, $params)
    {
        $this->priceDetails = [];
        $serviceArr = [];
        $holdAtTerminalResponse = $params['holdAtTerminalResponse'];
        $additionalCharges = $params['additionalCharges'];
        $insideDeliveryAdditionalCharges = $params['insideDeliveryAdditionalCharges'];
        $insideDeliveryResponse = $params['insideDeliveryResponse'];

        $liftGate = $this->getAdditionalCharge('LIFT', $additionalCharges);

        // if the inside delivery is enabled and API returned the inside delivery rates
        $insideDeliveryCharge = 0;
        if ($this->insideDeliveryAsOption && !empty($insideDeliveryAdditionalCharges)) {
            $insideDeliveryCharge = $this->getAdditionalCharge('ID', $insideDeliveryAdditionalCharges);
        }


        foreach ($ratesResponse as $index => $service) {
            if ($this->skipService($service->Code, $this->quoteSettings)) {
                continue;
            }
            $index = $service->Code;

            $price = $this->currencyFilter($service->NetCharge);
            //price without lift-gate
            $priceWithoutLfg = $this->getPricewdLfg($price, $liftGate);
            $serviceType = $service->Code;
            $this->transit = $this->getDeliveryEstimates($service);
            $this->label = $service->Title;

            $normalPrice = $this->isAlwaysLfg ? $price : ($this->isLfgResidential ? $price : $priceWithoutLfg);
            $serviceArr['normal'][$index] = $this->getNormalRates($normalPrice, $serviceType, $locId, $originAndItems);


            if ($this->insideDeliveryAsOption && !empty($insideDeliveryCharge)) {
                $serviceArr['insideDel'][$index] = $this->getInsideDeliveryAsOption($insideDeliveryCharge + $priceWithoutLfg, $serviceType, $locId, $originAndItems);
            }
            /* Liftgate
             * Checking if Liftgate as an option selected
            * */
            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'][$index] = $this->getLiftgateAsOption($price, $serviceType, $locId, $originAndItems);

                if ($this->insideDeliveryAsOption && !empty($insideDeliveryCharge)) {
                    $serviceArr['insideDelWithLfg'][$index] = $this->getInsideDeliveryAndLfgAsOption($price + $insideDeliveryCharge, $serviceType, $locId, $originAndItems);
                }

            }

            /* Hold At Terminal
             * Checking if hold at terminal is enabled and Ws returned hold at termianl response
             * */

            if ($this->holdAtTerminal && !empty($holdAtTerminalResponse)) {
                $holdAtTermResp = $this->formatHoldAtTerminalResponse($holdAtTerminalResponse, $serviceType, $locId, $serviceType, $originAndItems);
                if (!empty($holdAtTermResp)) {
                    $serviceArr['hold_at_term'][$index] = $holdAtTermResp;

                    /////
                }

            }


        }

        return $serviceArr;
    }


    /**
     * @param $serviceArr
     * @param $locId
     * @param $originAndItems
     * @return mixed
     */
    public function addtionalOptionsCheckoutWithOrd($serviceArr, $locId, $originAndItems)
    {
        // For Order Widget
        $ordWid['order_widget_details'][$locId] = $originAndItems;
        $ordWid['order_widget_details'][$locId]['service'] = $serviceArr;
        return $ordWid['order_widget_details'];

    }


    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getNormalRates($price, $serviceType, $locId, $originAndItems)
    {
        $serviceArr['normal'] = $this->getServiceArray($this->label, $this->transit, $price, 1, 'nrm', $this->currency);
        $serviceArr['normal']['total_price'] = $this->addHandlingFee($serviceArr['normal']['total_price'], $this->quoteSettings['handling_fee']);
        $suffix = $this->isLfgResidential ? ' (R|L)' : ($this->isAutoResidential ? ' (R)' : '');

        $serviceArr['normal']['service_name'] = $serviceArr['normal']['service_name'] . $suffix;
        $serviceArr['normal']['description'] = $this->isAutoResidential ?
            ($this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery') : '';

        $serviceArr['normal']['accessorials'] = $this->getAccessorials();
        $serviceArr['normal']['scac'] = $serviceType;
        $serviceArr['normal']['transit'] = $this->isAutoResidential ? $this->transit . $suffix : $this->transit;
        // For Order Widget
        $serviceArr['normal']['order_widget_details'] = $this->addtionalOptionsCheckoutWithOrd($serviceArr['normal'], $locId, $originAndItems);

        return $serviceArr['normal'];
    }

    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getInsideDeliveryAsOption($price, $serviceType, $locId, $originAndItems)
    {
        $serviceArr['insideDel'] = $this->getServiceArray($this->label, $this->transit, $price, 1, 'ID', $this->currency);
        $serviceArr['insideDel']['total_price'] = $this->addHandlingFee($serviceArr['insideDel']['total_price'], $this->quoteSettings['handling_fee']);
        if ($serviceArr['insideDel']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDel']['service_name'] = $this->isAutoResidential ? $serviceArr['insideDel']['service_name'] . ' (R|I)' : $serviceArr['insideDel']['service_name'] . ' (I)';
        }
        $serviceArr['insideDel']['description'] = $this->isAutoResidential ? ' with residential and inside delivery' : 'with inside delivery';
        $serviceArr['insideDel']['accessorials'] = $this->isResidential ? ['R', 'I'] : ['I'];
        $serviceArr['insideDel']['scac'] = $serviceType;
        $serviceArr['insideDel']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|I)' : $this->transit . ' (I)';

        // For Order Widget
        $serviceArr['insideDel']['order_widget_details'] = $this->addtionalOptionsCheckoutWithOrd($serviceArr['insideDel'], $locId, $originAndItems);

        return $serviceArr['insideDel'];
    }

    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getInsideDeliveryAndLfgAsOption($price, $serviceType, $locId, $originAndItems)
    {
        $serviceArr['insideDelWithLfg'] = $this->getServiceArray($this->label, $this->transit, $price, 1, 'ID', $this->currency);
        $serviceArr['insideDelWithLfg']['total_price'] = $this->addHandlingFee($serviceArr['insideDelWithLfg']['total_price'], $this->quoteSettings['handling_fee']);
        if ($serviceArr['insideDelWithLfg']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDelWithLfg']['service_name'] = $this->isAutoResidential ? $serviceArr['insideDelWithLfg']['service_name'] . ' (R|L|I)' : $serviceArr['insideDelWithLfg']['service_name'] . ' (L|I)';
        }
        $serviceArr['insideDelWithLfg']['description'] = $this->isAutoResidential ? ' with residential,liftgate and inside delivery' : ' with liftgate and inside delivery';
        $serviceArr['insideDelWithLfg']['accessorials'] = $this->isResidential ? ['R', 'L', 'I'] : ['L', 'I'];
        $serviceArr['insideDelWithLfg']['scac'] = $serviceType;
        $serviceArr['insideDelWithLfg']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|L|I)' : $this->transit . ' (L|I)';

        // For Order Widget
        $serviceArr['insideDelWithLfg']['order_widget_details'] = $this->addtionalOptionsCheckoutWithOrd($serviceArr['insideDelWithLfg'], $locId, $originAndItems);

        return $serviceArr['insideDelWithLfg'];
    }


    /**
     * @param $price
     * @param $serviceType
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getLiftgateAsOption($price, $serviceType, $locId, $originAndItems)
    {
        $serviceArr['liftgate'] = $this->getServiceArray($this->label, $this->transit, $price, 1, 'lfg', $this->currency);
        $serviceArr['liftgate']['total_price'] = $this->addHandlingFee($serviceArr['liftgate']['total_price'], $this->quoteSettings['handling_fee']);

        if ($serviceArr['liftgate']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['liftgate']['service_name'] = $this->isAutoResidential ? $serviceArr['liftgate']['service_name'] . ' (R|L)' : $serviceArr['liftgate']['service_name'] . ' (L)';
        }
        $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
        $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
        $serviceArr['liftgate']['scac'] = $serviceType;
        $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|L)' : $this->transit . ' (L)';
        // For Order Widget
        $serviceArr['liftgate']['order_widget_details'] = $this->addtionalOptionsCheckoutWithOrd($serviceArr['liftgate'], $locId, $originAndItems);
        return $serviceArr['liftgate'];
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

    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $serviceCode, $locId, $serviceType, $originAndItems)
    {
        // Initialize the hold at terminal empty array
        $holdTerminal = [];
        // Check for the errors.
        $holdTerService = $holdAtTerminalResponse->serviceLevels->{$serviceCode};

        $milesText = !empty((array)$holdAtTerminalResponse->distance->text) ? $holdAtTerminalResponse->distance->text : '';

        // Only get numbers (miles) from the string
        $miles = (float)$milesText;

        // Initialize the empty address string
        $address = '';

        // Concatenate all the info to make the complete string. This string will be used as a description for the
        // service on the checkout page.
        $holdDescription = $miles . ' miles away | '; // miles
        $address .= !empty((array)$holdAtTerminalResponse->address->Address1) ? $holdAtTerminalResponse->address->Address1 . ', ' : '';
        if (!empty((array)$holdAtTerminalResponse->address->City) && !empty((array)$holdAtTerminalResponse->address->State)) {
            $address .= !empty((array)$holdAtTerminalResponse->address->City) ? $holdAtTerminalResponse->address->City . ', ' : '';
            $address .= !empty((array)$holdAtTerminalResponse->address->State) ? $holdAtTerminalResponse->address->State . ', ' : '';
        } else {
            $address .= !empty((array)$holdAtTerminalResponse->address->Location) ? $holdAtTerminalResponse->address->Location . ', ' : '';
        }

        $address .= !empty((array)$holdAtTerminalResponse->address->ZipCode) ? $holdAtTerminalResponse->address->ZipCode : '';
        $phone = !empty((array)$holdAtTerminalResponse->address->Phone) ? $holdAtTerminalResponse->address->Phone : '';

        $description = $holdDescription . $address . ' | T: ' . $phone;

        $holdTerminal = [
            'service_name' => $this->label . $this->transit . ' (T)',
            'total_price' => $holdTerService->totalNetCharge,
            'description' => 'Hold at terminal | ' . $description
        ];

        $serviceArr['hold_at_term'] = $this->getServiceArray($holdTerminal['service_name'], '', $holdTerminal['total_price'], 1, 'htm', $this->currency);
        $serviceArr['hold_at_term']['total_price'] = $this->addHandlingFee($serviceArr['hold_at_term']['total_price'], $this->quoteSettings['hold_at_terminal_price'] ?? 0);

        $serviceArr['hold_at_term']['description'] = $holdTerminal['description'];
        $serviceArr['hold_at_term']['accessorials'] = ['T'];
        $serviceArr['hold_at_term']['scac'] = $serviceType;
        $serviceArr['hold_at_term']['transit'] = $holdTerminal['service_name'];

        // For Order Widget
        $holdAtTermOrdWid['order_widget_details'][$locId] = $originAndItems;
        $holdAtTermOrdWid['order_widget_details'][$locId]['service'] = $serviceArr['hold_at_term'];
        $serviceArr['hold_at_term']['order_widget_details'] = $holdAtTermOrdWid['order_widget_details'];

        return $serviceArr['hold_at_term'];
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
            if ($accessor->SurchargeType == 'LIFTGATE_DELIVERY' && !empty($accessor->Amount->Amount)) {
                $this->priceDetails['liftgate'] = $accessor->Amount->Amount;
                $this->priceDetails['total_price_without_liftgate'] = $this->priceDetails['total_price'] - $accessor->Amount->Amount;
            }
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
            $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
            $multiResp['normal'] = $this->getServiceArray($multiLabel, '', $normalPrioritySum, 1, 'ms', $this->currency);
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
                $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray($multiLabel, '', $liftgatePrioritySum, 1, 'ms', $this->currency);
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }


            $holdAtTermPrioritySum = self::sumQuoteTypes($priorityArray, 'hold_at_term', 'total_price');
            if ($holdAtTermPrioritySum > 0 && $this->holdAtTerminal) {
                $holdAtTermArr = array_column($priorityArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge', array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray($multiLabel, '', $holdAtTermPrioritySum, 1, 'ms', $this->currency);
                $multiResp['hold_at_term']['service_name'] = $multiResp['hold_at_term']['service_name'] . ' (T)';
                $multiResp['hold_at_term']['description'] = '';
                $multiResp['hold_at_term']['accessorials'] = ['T'];
                $multiResp['hold_at_term']['order_widget_details'] = $holdAtTermOrderWidgetDet;
            }
        }
        /*
         * Checking if RANDL Economy Service is there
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
                $normalOrderWidgetDet = call_user_func_array('array_merge', array_column($normalArr, 'order_widget_details'));
                $multiResp['normal'] = $this->getServiceArray($multiLabel, '', $normalEconomySum, 1, 'ms', $this->currency);
                $suffix = $this->isLfgResidential ? ' (R|L)' : ' (R)';
                $multiResp['normal']['service_name'] = $this->isAutoResidential ? $multiResp['normal']['service_name'] . $suffix : $multiResp['normal']['service_name'];
                $multiResp['normal']['description'] = $this->isAutoResidential ? $this->isLfgResidential ? ' with residential and liftgate delivery' : ' with residential delivery' : '';
                $multiResp['normal']['accessorials'] = $this->getAccessorials();
                $multiResp['normal']['order_widget_details'] = $normalOrderWidgetDet;
            }
            $liftgateEconomySum = self::sumQuoteTypes($economyArray, 'liftgate', 'total_price');
            if (($liftgateEconomySum > 0 && $this->lfgAsOptionEnable) && ($liftgatePrioritySum == 0 || $liftgatePrioritySum > $liftgateEconomySum)) {
                $liftgateArr = array_column($economyArray, 'liftgate');
                $liftgateOrderWidgetDet = call_user_func_array('array_merge', array_column($liftgateArr, 'order_widget_details'));
                $multiResp['liftgate'] = $this->getServiceArray($multiLabel, '', $liftgateEconomySum, 1, 'ms', $this->currency);
                $multiResp['liftgate']['service_name'] = $this->isAutoResidential ? $multiResp['liftgate']['service_name'] . ' (R|L)' : $multiResp['liftgate']['service_name'] . ' (L)';
                $multiResp['liftgate']['description'] = $this->isAutoResidential ? 'with residential and liftgate delivery' : 'with liftgate delivery';
                $multiResp['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
                $multiResp['liftgate']['order_widget_details'] = $liftgateOrderWidgetDet;
            }
            $holdAtTermEconomySum = self::sumQuoteTypes($economyArray, 'hold_at_term', 'total_price');
            if (($holdAtTermEconomySum > 0 && $this->holdAtTerminal) && ($holdAtTermPrioritySum == 0 || $holdAtTermPrioritySum > $holdAtTermEconomySum)) {
                $holdAtTermArr = array_column($economyArray, 'hold_at_term');
                $holdAtTermOrderWidgetDet = call_user_func_array('array_merge', array_column($holdAtTermArr, 'order_widget_details'));
                $multiResp['hold_at_term'] = $this->getServiceArray($multiLabel, '', $holdAtTermEconomySum, 1, 'ms', $this->currency);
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

    public function getRANDLServiceType($serviceName)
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


    /**
     * Check that the service needs to skipped
     *
     * @param $code
     * @param $settings
     *
     * @return bool
     */
    public function skipService($code, $settings)
    {
        $skip = false;
        switch ($code) {
            case 'STD':
                $skip = $settings['randl_standard_service'] != 1;
                break;
            case 'GSDS':
                $skip = $settings['randl_guaranteed_pm'] != 1;
                break;
            case 'GSAM':
                $skip = $settings['randl_guaranteed_am'] != 1;
                break;
            case 'GSHW':
                $skip = $settings['randl_hourly_window'] != 1;
                break;
        }

        return $skip;
    }

    /**
     * Gets the Additional charges based on the type.
     *
     * @param $type
     * @param $charges
     *
     * @return array|float|int
     */
    public function getAdditionalCharge($type, $charges)
    {
        $charge = array_filter($charges, function ($ar) use ($type) {
            return ($ar->Type == $type && !empty($ar->Amount) && is_string($ar->Amount));
        });

        if (!empty($charge)) {
            // Return the current element in an array
            $charge = current($charge);

            // Remove the dollar sign ($)
            $charge = $this->currencyFilter($charge->Amount);
        }

        return $charge;
    }

    /**
     * This function is responsible to filter the currency symbol, commas in the price string.
     * Like if the price string is $1,457.05 then it will return us 1457.05
     *
     * @param $currency
     *
     * @return int|mixed
     */
    protected function currencyFilter($currency)
    {
        $filtered = 0;
        if (!empty($currency)) {
            $filtered = filter_var($currency, FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
        }

        return $filtered;
    }

    protected function getPricewdLfg($servicePrice, $lfgPrice)
    {
        $servicePrice = ($this->lfgAsOptionEnable == 1 && isset($lfgPrice)) ?
            $servicePrice - $lfgPrice : $servicePrice;

        return $servicePrice;
    }

    public function getDeliveryEstimates($ratesResponse)
    {
        /**
         * Delivery estimation changed to date from days count
         *
         *
         * delivery_estimate_options == 1 means Don't display delivery estimates.
         * delivery_estimate_options == 2 means Display estimated number of days.
         * delivery_estimate_options == 3 means Display estimated delivery date.
         */
        $deliveryEstimates = '';
        if ($this->quoteSettings['delivery_estimate_options'] == 3) {
            try {
                $dateTimeObj = new \DateTime($ratesResponse->deliveryDate);
                $deliveryEstimates = " (Estimated transit date " . $dateTimeObj->format('Y-m-d \b\y h:i A') . ")";
            } catch (\Exception $e) {
                return '';
            }
        } elseif ($this->quoteSettings['delivery_estimate_options'] == 2) {
            $deliveryEstimates = " (Estimated transit time of " . $ratesResponse->totalTransitTimeInDays . " business days.)";
        }
        return $deliveryEstimates;
    }


}
