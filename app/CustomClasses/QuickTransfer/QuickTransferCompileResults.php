<?php


namespace App\CustomClasses\QuickTransfer;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class QuickTransferCompileResults extends QuickTransfer
{
    public $rates;
    public $lfgAsOptionEnable;
    public $insideDeliveryAsOption;
    public $isMultiShipment;
    public $priceDetails;
    public $quoteSettings;
    public $isResidential;
    public $currency;
    public $orderWidgetDetails;
    /**
     * @var false
     */
    public $isAutoResidential;
    /**
     * @var bool
     */
    public $isAlwaysLfg;
    /**
     * @var bool
     */
    public $isLfgResidential;

    /**
     * @var bool
     *  Flag for hold at terminal
     */
    public $holdAtTerminal;

    public $enabledCarriers;
    public $cheapestRateFromShipment;
    public $limitedAccessAsOption;
    public $alwaysLimitedAccess;

    public $liftGateFee;
    public $insideDeliveryFee;
    public $limitedAccessFee;
    public $notifyBDFee;

    public $label = "";
    public $transit = "";


    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->insideDeliveryAsOption = false;
        $this->limitedAccessAsOption = false;
        $this->alwaysLimitedAccess = false;
        $this->isMultiShipment = false;
        $this->priceDetails = [];
        $this->quoteSettings = [];
        $this->orderWidgetDetails = [];
        $this->holdAtTerminal = false;
        $this->cheapestRateFromShipment = [];

        $this->liftGateFee = 0;
        $this->insideDeliveryFee = 0;
        $this->limitedAccessFee = 0;
        $this->notifyBDFee = 0;


    }

    /**
     * @param $response
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public static function getRatesResponse($response, $providerId, $objectData)
    {
        try {
            return (new self())->getCompiledRates($response, $providerId, $objectData);
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling QuickTransfer Rates ' . jsonEncode(getExceptionLogArr($exception)));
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

        //Setting all accessorial enabled options
        $this->setAccessorialsOption($objectData);

        // Checking count of responses and setting multishipment
        if (count($originsRatesResponse) > 1) {
            $this->isMultiShipment = true;
        }

        foreach ($originsRatesResponse as $locId => $quickTransferRates) {

            $quickTransferRates = jsonDecode($quickTransferRates);

            dd(33, $quickTransferRates);

            Log::info('QuickTransfer Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($quickTransferRates));

            if (self::isErrorExists($quickTransferRates)) {
                return [];
            }

            $holdAtTerminalResponse = $quickTransferRates->holdAtTerminalResponse ?? null;
            $quotesWithoutLiftGate = $quickTransferRates->quotesWithoutLiftgate ?? null;

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $quickTransferRates = optional($quickTransferRates)->q ?? null;


            if (blank($quickTransferRates)) {
                return [];
            }
            //Setting guaranteed rates
            $guaranteedRates = optional($quickTransferRates)->GUARANTEEDOPTIONS->OPTION ?? null;


            //Getting liftgate price by comparing $quickTransferRates and $quotesWithoutLiftGate
            $liftGatePrice = $this->getLiftGatePrice($quickTransferRates, $quotesWithoutLiftGate);

            $ratesResponse = $this->setIterableRatesResponse($quickTransferRates);

            $params = [
                'holdAtTerminalResponse' => $holdAtTerminalResponse,
                'guaranteedRates' => $guaranteedRates,
                'liftGatePrice' => $liftGatePrice ?? 0
            ];


            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems, $params);

            if (blank($serviceArr)) {
                continue;
            }

            $groups[$locId] = $serviceArr;
        }

        if (!isset($serviceArr)) {
            return [];
        }

        // Checking if responses and groups are greater than 1 then treating as multi shipment
        if ($this->isMultiShipment && count($groups) > 1) {
            $this->rates = $this->sumServiceRatesForMultiSHip($groups, $this->currency);
        } else {
            $this->rates = $this->singleShipmentRates($serviceArr);
        }

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl',
            $this->isMultiShipment);

        return $this->rates;

    }

    /**
     * @param $objectData
     * @return void
     */
    public function setAccessorialsOption($objectData)
    {
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'];
        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool)$this->quoteSettings['offer_lift_gate_delivery'] ?? false;
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];
        $this->holdAtTerminal = $this->quoteSettings['hold_at_terminal'] ?? false;

        $this->insideDeliveryAsOption = false;

        $this->alwaysLimitedAccess = false;

        $this->limitedAccessAsOption = false;
    }

    /**
     * @param $ratesResponse
     * @return bool
     */
    public static function isErrorExists($ratesResponse): bool
    {
        return isset($ratesResponse->q->ERROR) || empty($ratesResponse);

    }

    /**
     * @param $quickTransferRates
     * @param $quotesWithoutLiftGate
     * @return int|mixed|string
     */
    public function getLiftGatePrice($quickTransferRates, $quotesWithoutLiftGate)
    {
        try {
            $withLiftGateCharge = $quickTransferRates->CHARGE;
            $withoutLiftGateCharge = optional($quotesWithoutLiftGate)->CHARGE ?? 0;

            //Added this condition if $quotesWithoutLiftGate not return it will set the charge price as liftgate price
            if ($withoutLiftGateCharge == 0) {
                //it means $quotesWithoutLiftGate is empty, and we need to check it from inside q, in case of always quote liftgate delivery
                $liftGatePrice = optional($quickTransferRates)->INCLUDEDCHARGES->LIFTGATEGROUNDDELIVERY ?? null;
                $liftGatePrice = !empty($liftGatePrice) && is_string($liftGatePrice) ? $liftGatePrice : 0;
            } else {
                $liftGatePrice = $withLiftGateCharge - $withoutLiftGateCharge;

            }
            return (float)$liftGatePrice;
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on getting liftgate price ' . jsonEncode(getExceptionLogArr($exception)));
            return 0;
        }
    }

    /**
     * @param $quickTransferRates
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getRatesServiceArray($quickTransferRates, $locId, $originAndItems, $params): array
    {
        $serviceLevel = "standard";
        $servicesWithAccessorial = [];
        //Setting it here because we will use that in guaranteed options as well
        $this->liftGateFee = $params['liftGatePrice'] ?? 0;

        $showGuaranteedOptions = $this->quoteSettings['show_guaranteed_abf'] ?? false;

        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

        //The accessorials which WS carrier don't support, but we have in quote settings
        $this->setQuoteSettingsManualAccessorialsFee();
        // All the combinations of single rate with respect to quote settings
        $ratesCombinations = $this->getAccessorialCombinations(getObjectData($this, []));

        foreach ($quickTransferRates as $ratesResponse) {

            //Normal price,containing all accessorials prices
            $carrierReturnedPrice = $ratesResponse->CHARGE ?? 0;

            if ($carrierReturnedPrice <= 0) {
                continue;
            }

            //Setting Accessorial price e.g liftGateFee
            $this->setAccessorialsFee($ratesResponse->INCLUDEDCHARGES ?? null);
            //Normal price is price without any accessorial, but it includes residential charges all others are subtracted
            $normalPrice = $this->getNormalPrice($carrierReturnedPrice);
            // Adding product level markup
            $normalPrice = $normalPrice + $productMarkup;
            //Adding quote settings handling fee
            $normalPrice = $this->addHandlingFee($normalPrice, $this->quoteSettings['handling_fee']);
            //Getting Delivery Estimates
            $this->transit = $transit = $this->getDeliveryEstimates($ratesResponse);
            //Carrier Name from Quote settings
            $this->label = $label = !empty($this->quoteSettings['label_as']) ? $this->quoteSettings['label_as'] : Constant::SIMPLE_LTL_LABEL;
            //Iterating through all possible combinations in quote settings
            foreach ($ratesCombinations as $accCombName => $accessorialCombination) {
                $serviceArr = [];
                //Checking if the combination is enabled
                if (!$accessorialCombination['enable']) {
                    continue;
                }

                $accessorials = $accessorialCombination['accessorial'];
                $suffix = $accessorialCombination['label_concat'];
                $description = $accessorialCombination['description'];

                //Returns the price by adding all the accessorial prices within the combination
                $price = $this->getCombinationPrice(getObjectData($this, []), $normalPrice, $accessorials);

                $serviceArr[$accCombName] = $this->getServiceArray($label, $transit, $price, $serviceLevel, "",
                    $this->currency);
                $serviceArr[$accCombName]['service_name'] = $serviceArr[$accCombName]['service_name'] . " " . $suffix;
                $serviceArr[$accCombName]['description'] = $description;
                $serviceArr[$accCombName]['accessorials'] = $accessorials;
                $serviceArr[$accCombName]['scac'] = "";
                $serviceArr[$accCombName]['quote_id'] = $ratesResponse->QUOTEID ?? "";
                $serviceArr[$accCombName]['transit'] = $transit . " " . $suffix;
                $serviceArr[$accCombName]['suffix'] = $suffix;

                // For Order Widget
                $ordWidget['order_widget_details'][$locId] = $originAndItems;
                $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$accCombName];
                $serviceArr[$accCombName]['order_widget_details'] = $ordWidget['order_widget_details'];

                //Setting it in main initialized array
                $servicesWithAccessorial[$accCombName][] = $serviceArr[$accCombName];

            }
        }

        //For hold at terminal response
        $holdAtTerminalResponse = $params['holdAtTerminalResponse'] ?? [];
        if ($this->holdAtTerminal && !empty($holdAtTerminalResponse)) {
            $holdAtTermResp = $this->formatHoldAtTerminalResponse($holdAtTerminalResponse, $locId, "abf",
                $originAndItems);
            if (!empty($holdAtTermResp)) {
                $servicesWithAccessorial['hold_at_term'][] = $holdAtTermResp;
            }

        }

        //For guaranteed rates
        $guaranteedRates = $params['guaranteedRates'] ?? [];
        if ($showGuaranteedOptions && !empty($guaranteedRates) && !empty($servicesWithAccessorial)) {
            $additionalParams = [
                'locId' => $locId,
                'originAndItems' => $originAndItems,
                'ratesCombinations' => $ratesCombinations,
                'productMarkup' => $productMarkup
            ];
            $servicesWithAccessorial = $this->compileGuaranteedRates($servicesWithAccessorial, $guaranteedRates,
                $additionalParams);
        }

        return $servicesWithAccessorial;


    }

    /**
     * @return void
     */
    public function setQuoteSettingsManualAccessorialsFee()
    {
        $this->limitedAccessFee = 0;
    }

    /**
     * @param $surchargeList
     * @return void
     */
    public function setAccessorialsFee($surchargeList)
    {
        $this->insideDeliveryFee = 0;
        $this->notifyBDFee = 0;
    }

    /**
     * @param $carrierReturnedPrice
     * @return float
     */
    public function getNormalPrice($carrierReturnedPrice): float
    {
        return (float)$carrierReturnedPrice - $this->liftGateFee - $this->insideDeliveryFee;
    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = $serviceDetail->ADVERTISEDDUEDATE ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

    }

    /**
     * @param $holdAtTerminalResponse
     * @param $serviceCode
     * @param $locId
     * @param $serviceType
     * @param $originAndItems
     * @return array
     */
    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $locId, $serviceType, $originAndItems)
    {
        try {
            if (isset($holdAtTerminalResponse->totalNetCharge)) {

                // Get the miles text form the response.
                $milesText = $holdAtTerminalResponse->distance->text ?? "";

                $miles = explode(' ', $milesText);
                $miles = $miles[0] ?? "";

                // Initialize the empty address string
                $address = '';

                // Concatenate all the info to make the complete string. This string will be used as a description for the
                // service on the checkout page.
                $holdDescription = 'Hold at terminal | ';
                $miles != "" ? $holdDescription .= $miles . ' miles away | ' : "";
                $address .= $holdAtTerminalResponse->address->DESTTERMADDRESS . ', ';
                $address .= $holdAtTerminalResponse->address->DESTTERMCITY . ', ';
                $address .= $holdAtTerminalResponse->address->DESTTERMSTATE . ', ';
                $address .= $holdAtTerminalResponse->address->DESTTERMZIP;
                $phone = $holdAtTerminalResponse->address->DESTTERMPHONE;
                $description = $holdDescription . $address . ' | T: ' . $phone;

                $holdAtTermLabel = $this->quoteSettings['hold_at_terminal_label'] ?? "";
                $serviceLabel = empty($holdAtTermLabel) ? "Freight " . $this->transit . ' (T)' : $holdAtTermLabel;

                $holdTerminal = [
                    'service_name' => $serviceLabel,
                    'total_price' => $holdAtTerminalResponse->totalNetCharge,
                    'description' => $description
                ];

                $serviceArr['hold_at_term'] = $this->getServiceArray($holdTerminal['service_name'], '',
                    $holdTerminal['total_price'], 1, 'htm', $this->currency);
                $serviceArr['hold_at_term']['total_price'] = $this->addHandlingFee($serviceArr['hold_at_term']['total_price'],
                    $this->quoteSettings['hold_at_terminal_price'] ?? 0);

                $serviceArr['hold_at_term']['description'] = $holdTerminal['description'];
                $serviceArr['hold_at_term']['accessorials'] = ['T'];
                $serviceArr['hold_at_term']['scac'] = $serviceType;
                $serviceArr['hold_at_term']['suffix'] = ' (T)';
                $serviceArr['hold_at_term']['transit'] = $holdTerminal['service_name'];

                // For Order Widget
                $holdAtTermOrdWid['order_widget_details'][$locId] = $originAndItems;
                $holdAtTermOrdWid['order_widget_details'][$locId]['service'] = $serviceArr['hold_at_term'];
                $serviceArr['hold_at_term']['order_widget_details'] = $holdAtTermOrdWid['order_widget_details'];

                return $serviceArr['hold_at_term'];
            }
            return [];
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling hold at terminal quotes for XPO ' . jsonEncode(getExceptionLogArr($exception)));
            return [];
        }

    }

    /**
     * @param $servicesWithAccessorial
     * @param $guaranteedRates
     * @param $additionalParams
     * @return array
     */
    public function compileGuaranteedRates($servicesWithAccessorial, $guaranteedRates, $additionalParams): array
    {
        try {
            $locId = $additionalParams['locId'];
            $originAndItems = $additionalParams['originAndItems'];
            $ratesCombinations = $additionalParams['ratesCombinations'];
            $productMarkup = $additionalParams['productMarkup'];
            $serviceLevel = "guaranteed";

            foreach ($guaranteedRates as $ratesResponse) {
                //Normal price,containing all accessorials prices
                $carrierReturnedPrice = $ratesResponse->GUARANTEEDCHARGE ?? 0;

                if ($carrierReturnedPrice <= 0) {
                    continue;
                }

                //Normal price is price without any accessorial, but it includes residential charges all others are subtracted
                $normalPrice = $this->getNormalPrice($carrierReturnedPrice);
                // Adding product level markup
                $normalPrice = $normalPrice + $productMarkup;
                //Adding quote settings handling fee
                $normalPrice = $this->addHandlingFee($normalPrice, $this->quoteSettings['handling_fee']);
                //Getting Delivery Estimates
                $transit = $this->getGuaranteedDelEstimates($ratesResponse);

                if (blank($transit)) {
                    continue;
                }

                $guaranteedText = "Guaranteed by " . $transit['deliveryDate'] . ' ' . $transit['hoursAndMinutes'];
                //Carrier Name from Quote settings
                $label = !empty($this->quoteSettings['label_as']) ? $this->quoteSettings['label_as'] . ' ' . $guaranteedText : Constant::SIMPLE_LTL_LABEL . ' ' . $guaranteedText;
                //Iterating through all possible combinations in quote settings
                foreach ($ratesCombinations as $accCombName => $accessorialCombination) {
                    $serviceArr = [];
                    //Checking if the combination is enabled
                    if (!$accessorialCombination['enable']) {
                        continue;
                    }

                    $accessorials = $accessorialCombination['accessorial'];
                    $suffix = $accessorialCombination['label_concat'];
                    $description = $accessorialCombination['description'];

                    //Returns the price by adding all the accessorial prices within the combination
                    $price = $this->getCombinationPrice(getObjectData($this, []), $normalPrice, $accessorials);

                    $serviceArr[$accCombName] = $this->getServiceArray($label, "", $price, $serviceLevel, "",
                        $this->currency);
                    $serviceArr[$accCombName]['service_name'] = $serviceArr[$accCombName]['service_name'] . " " . $suffix;
                    $serviceArr[$accCombName]['description'] = $description;
                    $serviceArr[$accCombName]['accessorials'] = $accessorials;
                    $serviceArr[$accCombName]['scac'] = "";
                    $serviceArr[$accCombName]['transit'] = $guaranteedText . " " . $suffix;
                    $serviceArr[$accCombName]['suffix'] = $suffix;

                    // For Order Widget
                    $ordWidget['order_widget_details'][$locId] = $originAndItems;
                    $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$accCombName];
                    $serviceArr[$accCombName]['order_widget_details'] = $ordWidget['order_widget_details'];

                    //Setting it in main initialized array
                    $servicesWithAccessorial[$accCombName][] = $serviceArr[$accCombName];

                }
            }
            return $servicesWithAccessorial;

        } catch (\Exception|\Throwable $exception) {
            return $servicesWithAccessorial;
        }

    }

    /**
     * @param $response
     * @return array
     */
    public function getGuaranteedDelEstimates($response): array
    {
        try {
            $deliveryEstimateEnabled = isset($this->quoteSettings['delivery_estimate_options']) && $this->quoteSettings['delivery_estimate_options'] != 1;
            $time = str_split($response->GUARANTEEDBYTIME, 2);
            $hours = $time[0];
            $minutes = $time[1];
            $hoursIn12HourForm = $hours > 12 ? $hours - 12 : $hours;
            $meridiem = $hours > 11 ? ($hours == 24 ? 'AM' : 'PM') : 'AM';
            $hoursAndMinutes = $hoursIn12HourForm . ':' . $minutes . ' ' . $meridiem;
            $deliveryDate = ($deliveryEstimateEnabled) ? $response->GUARANTEEDDELDATE : '';
            $deliveryDate = !empty($deliveryDate) ? (new \DateTime($deliveryDate))->format('m-d-Y') : '';
            return [
                'deliveryDate' => $deliveryDate,
                'hoursAndMinutes' => $hoursAndMinutes,
            ];
        } catch (\Exception|\Throwable $exception) {
            return [];
        }

    }

    /**
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups, $currency = "USD")
    {
        $multiResp = [];
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;

        $cheapestRates = [];
        foreach ($groups as $locId => $services) {
            foreach ($services as $serviceType => $rates) {
                $collectionOfRates = collect($rates);
                $cheapest = $collectionOfRates->where('total_price',
                    $collectionOfRates->min('total_price'))->values()->all();
                $cheapestRates[$serviceType][$locId] = reset($cheapest);
            }

        }

        if (blank($cheapestRates)) {
            return [];
        }

        foreach ($cheapestRates as $rates) {
            $rates = array_values($rates);
            $sumOfRates = collect($rates)->sum('total_price');
            $suffix = $rates[0]['suffix'] ?? "";
            $accessorials = $rates[0]['accessorials'] ?? "";
            $description = $rates[0]['description'] ?? "";
            $ordWidgetDetails = call_user_func_array('array_merge', array_column($rates, 'order_widget_details'));
            $multiResp[] = $this->getMultiRateArray($multiLabel . " " . $suffix, $sumOfRates, $description, $accessorials,
                $ordWidgetDetails, $currency);
        }
        return array_values($multiResp);
    }

    /**
     * @param $serviceName
     * @param $price
     * @param $description
     * @param $accessorials
     * @param $orderWidget
     * @return array
     */
    public function getMultiRateArray($serviceName, $price, $description, $accessorials, $orderWidget, $currency)
    {
        $multiResp = $this->getServiceArray($serviceName, '', $price, 1, 'ms', $currency);
        $multiResp['service_name'] = $serviceName;
        $multiResp['total_price'] = $price;
        $multiResp['description'] = $description;
        $multiResp['accessorials'] = $accessorials;
        $multiResp['order_widget_details'] = $orderWidget;
        return $multiResp;
    }

    /**
     * @param $rates
     * @return array
     */
    public function singleShipmentRates($rates): array
    {
        $collection = collect($rates);
        $services = $collection->flatten(1);
        return $services->values()->all();
    }


}
