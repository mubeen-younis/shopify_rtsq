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

    protected $quoteID;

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
        $this->quoteID = null;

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
            Log::info('Exception on compiling RANDL Ltl Rates ' . jsonEncode(getExceptionLogArr($exception)));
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
        $this->isAlwaysLfg = (bool)$this->quoteSettings['always_quote_lift_gate_delivery'] ?? false;

        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = ($this->quoteSettings['offer_lift_gate_delivery']) && !$this->isLfgResidential;
        $this->holdAtTerminal = (isset($this->quoteSettings['hold_at_terminal']) && $this->quoteSettings['hold_at_terminal']) ||
            (isset($this->quoteSettings['randl_standard_service_htm']) && $this->quoteSettings['randl_standard_service_htm']) ||
            (isset($this->quoteSettings['randl_guaranteed_am_htm']) && $this->quoteSettings['randl_guaranteed_am_htm']) ||
            (isset($this->quoteSettings['randl_guaranteed_pm_htm']) && $this->quoteSettings['randl_guaranteed_pm_htm']) ||
            (isset($this->quoteSettings['randl_hourly_window_htm']) && $this->quoteSettings['randl_hourly_window_htm']);

        $this->insideDeliveryAsOption = $this->quoteSettings['inside_delivery_as_option'] ?? false;

        // Checking count of responses
        if (count($originsRatesResponse) > 1) {
            $this->isMultiShipment = true;
        }


        foreach ($originsRatesResponse as $locId => $xmlResponse) {
            Log::info('RANDL Rates Response : Provider ' . $providerId . ' Response ' . $xmlResponse);

            $xmlResponse = jsonDecode($xmlResponse);
            if (blank($xmlResponse) || isset($xmlResponse->error)) {
                return [];
            }

            $this->lfgStatus = isset($xmlResponse->liftGateStatus) && $xmlResponse->liftGateStatus == "l";

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->orderWidgetDetails[$locId] = $originAndItems;


            if (isset($xmlResponse->q->soapBody)) {
                $params = $this->getOldApiResp($xmlResponse);
            } else {
                $params = $this->getNewApiResp($xmlResponse);
            }

            $ratesResponse = $params['ratesResponse'] ?? [];

            if (blank($ratesResponse)) {
                return [];
            }

            unset($params['ratesResponse']);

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


    /**
     * @param $xmlResponse
     * @return array
     */
    public function getNewApiResp($xmlResponse): array
    {
        $response = [
            'ratesResponse' => [],
            'holdAtTerminalResponse' => [],
            'additionalCharges' => [],
            'api' => 2
        ];
        // Checking if no rates returned
        if (!empty($xmlResponse->q)) {

            $quotes = $xmlResponse->q;
            $response['additionalCharges'] = $quotes->Charges ?? [];

            //Checking if the services returned in form of array
            if (is_array($quotes->ServiceLevels)) {
                $response['ratesResponse'] = $quotes->ServiceLevels;
            } else {
                $response['ratesResponse'][] = $quotes->ServiceLevels;
            }

            $response['holdAtTerminalResponse'] = $xmlResponse->holdAtTerminalResponse ?? [];

        }

        return $response;
    }

    /**
     * @param $xmlResponse
     * @return array
     */
    public function getOldApiResp($xmlResponse): array
    {
        $response = [
            'ratesResponse' => [],
            'holdAtTerminalResponse' => [],
            'additionalCharges' => [],
            'insideDeliveryAdditionalCharges' => [],
            'insideDeliveryResponse' => [],
            'api' => 1
        ];
        // Checking if no rates returned
        if (optional($xmlResponse)->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->WasSuccess == 'true') {

            $response['additionalCharges'] = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->Charges->Charge ?? 0;
            //Checking if the services returned in form of array
            if (is_array($xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel)) {
                $response['ratesResponse'] = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel;
            } else {
                $response['ratesResponse'][] = $xmlResponse->q->soapBody->GetRateQuoteResponse->GetRateQuoteResult->Result->ServiceLevels->ServiceLevel;
            }


            $response['holdAtTerminalResponse'] = $xmlResponse->holdAtTerminalResponse ?? null;


            if (isset($xmlResponse->quotesWithInsideDel) && $xmlResponse->quotesWithInsideDel->soapBody->
                GetRateQuoteResponse->GetRateQuoteResult->WasSuccess == 'true') {

                if (isset($xmlResponse->quotesWithInsideDel->soapBody->GetRateQuoteResponse->
                    GetRateQuoteResult->Result)) {
                    // inside delivery response
                    $response['insideDeliveryResponse'] = $xmlResponse->quotesWithInsideDel->soapBody->GetRateQuoteResponse->
                    GetRateQuoteResult->Result;
                    $response['insideDeliveryAdditionalCharges'] = $response['insideDeliveryResponse']->Charges->Charge;
                }
            }


        }
        return $response;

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

    /**
     * @param $ratesResponse
     * @param $locId
     * @param $originAndItems
     * @param $params
     * @return array
     */
    public function getRatesServiceArray($ratesResponse, $locId, $originAndItems, $params): array
    {
        $this->priceDetails = [];
        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;
        $serviceArr = [];
        $holdAtTerminalResponse = $params['holdAtTerminalResponse'];
        $additionalCharges = $params['additionalCharges'];
        $insideDeliveryAdditionalCharges = $params['insideDeliveryAdditionalCharges'] ?? 0;
        $prefixedLabel = $this->quoteSettings['label_as'] ?? "";
        $apiVersion = $params['api'] ?? 2;

        $liftGate = $this->getAdditionalCharge('LIFT', $additionalCharges);

        // if the inside delivery is enabled and API returned the inside delivery rates
        $insideDeliveryCharge = 0;
        if ($this->insideDeliveryAsOption && !empty($insideDeliveryAdditionalCharges) && $apiVersion == 1) {
            $insideDeliveryCharge = $this->getAdditionalCharge('ID', $insideDeliveryAdditionalCharges);
            //Added this condition in case api version is 2, because in APIVersion 2 inside charge is in Additional charges array
        } elseif ($this->insideDeliveryAsOption && $apiVersion == 2) {
            $insideDeliveryCharge = $this->getAdditionalCharge('ID', $additionalCharges);
        }

        foreach ($ratesResponse as $service) {

            if ($this->skipService($service->Code, $this->quoteSettings)) {
                continue;
            }

            $index = $service->Code;
            $price = $this->currencyFilter($service->NetCharge);

            $this->quoteID = $service->QuoteNumber ?? "";

            //Adding product level markup
            $price = $price + $productMarkup;

            $priceWithoutAccs = $price - $liftGate - $insideDeliveryCharge;
            //price without lift-gate
            $priceWithLfg = $priceWithoutAccs + $liftGate;

            $serviceType = $service->Code;
            $this->transit = $this->getDeliveryEstimates($service);
            $this->label = $prefixedLabel . " " . $this->getRANDLServiceNameByType($serviceType);

            $normalPrice = $this->isAlwaysLfg ? $priceWithLfg : ($this->isLfgResidential ? $priceWithLfg : $priceWithoutAccs);
            $serviceArr['normal'][$index] = $this->getNormalRates($normalPrice, $serviceType, $locId, $originAndItems);

            if ($this->insideDeliveryAsOption && !empty($insideDeliveryCharge)) {
                // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
                $insidePrice = $priceWithoutAccs;
                if (!$this->lfgAsOptionEnable) {
                    $insidePrice = $this->isAlwaysLfg ? $priceWithLfg : ($this->isLfgResidential ? $priceWithLfg : $priceWithoutAccs);
                }
                //-----------------//
                $serviceArr['insideDel'][$index] = $this->getInsideDeliveryAsOption($insidePrice + $insideDeliveryCharge, $serviceType, $locId, $originAndItems);
            }

            /* Liftgate
             * Checking if Liftgate as an option selected
            * */
            if ($this->lfgAsOptionEnable) {

                $serviceArr['liftgate'][$index] = $this->getLiftgateAsOption($priceWithLfg, $serviceType, $locId, $originAndItems);

                if ($this->insideDeliveryAsOption && !empty($insideDeliveryCharge)) {
                    $serviceArr['insideDelWithLfg'][$index] = $this->getInsideDeliveryAndLfgAsOption($priceWithLfg + $insideDeliveryCharge, $serviceType, $locId, $originAndItems);
                }

            }

            /* Hold At Terminal
             * Checking if hold at terminal is enabled and Ws returned hold at termianl response
             * */
            if ($this->holdAtTerminal && !empty($holdAtTerminalResponse)) {
                $holdAtTermResp = $this->formatHoldAtTerminalResponse($holdAtTerminalResponse, $serviceType, $locId, $originAndItems);
                if (!empty($holdAtTermResp)) {
                    $serviceArr['hold_at_term'][$index] = $holdAtTermResp;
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
    public function additionalOptionsCheckoutWithOrd($serviceArr, $locId, $originAndItems)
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
        $serviceArr['normal']['suffix'] = $suffix;
        $serviceArr['normal']['transit'] = $this->isAutoResidential ? $this->transit . $suffix : $this->transit;
        $serviceArr['normal']['quote_id'] = $this->quoteID;
        // For Order Widget
        $serviceArr['normal']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['normal'], $locId, $originAndItems);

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

        if ($this->isLfgResidential) {
            $suffix = ' (R|L|I)';
            $description = ' with residential,lift gate and inside delivery';
        } else {
            $suffix = $this->isAutoResidential ? ' (R|I)' : ' (I)';
            $description = $this->isAutoResidential ? ' with residential and inside delivery' : ' with inside delivery';
        }

        if ($serviceArr['insideDel']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDel']['service_name'] = $serviceArr['insideDel']['service_name'] . $suffix;
        }

        $serviceArr['insideDel']['description'] = $description;
        $serviceArr['insideDel']['accessorials'] = $this->isResidential ? ['R', 'I'] : ['I'];
        // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
        if ($this->isAlwaysLfg || $this->isLfgResidential) {
            $serviceArr['insideDel']['accessorials'][] = 'L';
        }

        $serviceArr['insideDel']['scac'] = $serviceType;
        $serviceArr['insideDel']['suffix'] = $suffix;
        $serviceArr['insideDel']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|I)' : $this->transit . ' (I)';
        $serviceArr['insideDel']['quote_id'] = $this->quoteID;

        // For Order Widget
        $serviceArr['insideDel']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['insideDel'], $locId, $originAndItems);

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
        $suffix = $this->isAutoResidential ? ' (R|L|I)' : ' (L|I)';
        if ($serviceArr['insideDelWithLfg']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDelWithLfg']['service_name'] = $serviceArr['insideDelWithLfg']['service_name'] . $suffix;
        }
        $serviceArr['insideDelWithLfg']['description'] = $this->isAutoResidential ? ' with residential,liftgate and inside delivery' : ' with liftgate and inside delivery';
        $serviceArr['insideDelWithLfg']['accessorials'] = $this->isResidential ? ['R', 'L', 'I'] : ['L', 'I'];
        $serviceArr['insideDelWithLfg']['scac'] = $serviceType;
        $serviceArr['insideDelWithLfg']['suffix'] = $suffix;
        $serviceArr['insideDelWithLfg']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|L|I)' : $this->transit . ' (L|I)';
        $serviceArr['insideDelWithLfg']['quote_id'] = $this->quoteID;

        // For Order Widget
        $serviceArr['insideDelWithLfg']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['insideDelWithLfg'], $locId, $originAndItems);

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
        $suffix = $this->isAutoResidential ? ' (R|L)' : ' (L)';
        if ($serviceArr['liftgate']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
        }
        $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
        $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
        $serviceArr['liftgate']['scac'] = $serviceType;
        $serviceArr['liftgate']['suffix'] = $suffix;
        $serviceArr['liftgate']['transit'] = $this->isAutoResidential ? $this->transit . ' (R|L)' : $this->transit . ' (L)';
        $serviceArr['liftgate']['quote_id'] = $this->quoteID;
        // For Order Widget
        $serviceArr['liftgate']['order_widget_details'] = $this->additionalOptionsCheckoutWithOrd($serviceArr['liftgate'], $locId, $originAndItems);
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

    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $serviceType, $locId, $originAndItems)
    {
        if ($this->skipServiceHoldAtTerm($serviceType)) {
            return [];
        }
        // Initialize the hold at terminal empty array
        $holdTerminal = [];
        // Check for the errors.
        $holdTerService = $holdAtTerminalResponse->serviceLevels->{$serviceType};

        $milesText = !empty($holdAtTerminalResponse->distance->text) ? $holdAtTerminalResponse->distance->text : '';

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

        $indexCode = $this->htmIndexByServiceCode($serviceType);
        $holdAtTermLabel = $this->quoteSettings[$indexCode . '_label'] ?? "";
        $serviceLabel = empty($holdAtTermLabel) ? $this->label . $this->transit . ' (T)' : $holdAtTermLabel;

        $holdTerminal = [
            'service_name' => $serviceLabel,
            'total_price' => $holdTerService->totalNetCharge,
            'description' => 'Hold at terminal | ' . $description
        ];

        $serviceArr['hold_at_term'] = $this->getServiceArray($holdTerminal['service_name'], '', $holdTerminal['total_price'], 1, 'htm', $this->currency);
        $serviceArr['hold_at_term']['total_price'] = $this->addHandlingFee($serviceArr['hold_at_term']['total_price'], $this->quoteSettings['hold_at_terminal_price'] ?? 0);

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


    /**
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups)
    {
        $multiResp = [];
        $multiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;

        $cheapestRates = [];
        foreach ($groups as $locId => $services) {
            foreach ($services as $serviceType => $rates) {
                $collectionOfRates = collect($rates);
                $cheapest = $collectionOfRates->where('total_price', $collectionOfRates->min('total_price'))->values()->all();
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
            $multiResp[] = $this->getMultiRateArray($multiLabel . $suffix, $sumOfRates, $description, $accessorials, $ordWidgetDetails);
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
    public function getMultiRateArray($serviceName, $price, $description, $accessorials, $orderWidget)
    {
        $multiResp = $this->getServiceArray($serviceName, '', $price, 1, 'ms', $this->currency);
        $multiResp['service_name'] = $serviceName;
        $multiResp['total_price'] = $price;
        $multiResp['description'] = $description;
        $multiResp['accessorials'] = $accessorials;
        $multiResp['order_widget_details'] = $orderWidget;
        return $multiResp;
    }

    public static function sumQuoteTypes($array, $column, $toSumColumn)
    {

        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);


    }

    /**
     * @param $code
     * @return string
     */
    public function getRANDLServiceNameByType($code)
    {
        $serviceNameArr = [
            'STD' => 'Standard Service',
            'GSDS' => 'Guaranteed PM',
            'GSAM' => 'Guaranteed AM',
            'GSHW' => 'Guaranteed Hourly Window',
        ];
        return $serviceNameArr[$code] ?? "";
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
        try {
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
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on skipping service RANDL ' . jsonEncode(getExceptionLogArr($exception)));
            return true;
        }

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

        return empty($charge) ? 0 : $charge;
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
        return $servicePrice - $lfgPrice;

    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail): string
    {
        $date = $serviceDetail->deliveryDate ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

    }

    /**
     * Check that the service needs to skipped
     *
     * @param $code
     * @param $settings
     *
     * @return bool
     */
    public function skipServiceHoldAtTerm($code)
    {
        try {
            $index = $this->htmIndexByServiceCode($code);
            if (blank($index)) {
                return true;
            }
            return !($this->quoteSettings[$index] ?? false);
        } catch (\Exception $exception) {
            Log::info('Exception on skip service hold at term');
            return true;
        }
    }

    /**
     * @param $code
     * @return string|null
     */
    public function htmIndexByServiceCode($code)
    {
        $arr = [
            'STD' => 'randl_standard_service_htm',
            'GSDS' => 'randl_guaranteed_pm_htm',
            'GSAM' => 'randl_guaranteed_am_htm',
            'GSHW' => 'randl_hourly_window_htm',

        ];
        return $arr[$code] ?? null;
    }


}
