<?php


namespace App\CustomClasses\XPO;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use phpDocumentor\Reflection\Types\True_;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class XPOCompileResults extends XPO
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

    public $connectionSettings = "";

    public function __construct()
    {
        parent::__construct();
        $this->rates = [];
        $this->lfgAsOptionEnable = false;
        $this->insideDeliveryAsOption = false;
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
            Log::info('Exception on compiling XPO Ltl Rates ' . jsonEncode($exception->getTrace()));
            return [];
        }
    }

    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        Log::info('XPO Rates Response: Provider Id : ' . $providerId . ' Response : ' . jsonEncode($originsRatesresponse));
        $groups = [];
        $allOriginAndItems = $objectData['originWithItems'] ?? [];
        $this->currency = $objectData['currency'] ?? 'USD';
        $providers = $objectData['installedProviders'] ?? [];
        $this->connectionSettings = collect($providers)->where('installed_provider_id', $providerId)->first() ?? [];
        if (blank($this->connectionSettings)) {
            return [];
        }
        $this->connectionSettings = jsonDecode($this->connectionSettings['connection_settings'], true);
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
        $this->lfgAsOptionEnable = ($this->quoteSettings['offer_lift_gate_delivery']) ? true : false;
        $this->holdAtTerminal = $this->quoteSettings['hold_at_terminal'] ?? false;
        $this->insideDeliveryAsOption = $this->quoteSettings['inside_delivery_as_option'] ?? false;

        // Checking count of responses
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }


        foreach ($originsRatesresponse as $locId => $xmlResponse) {
            Log::info('XPO Rates Response : Provider ' . $providerId . ' Response ' . $xmlResponse);

            $xmlResponse = jsonDecode($xmlResponse);
            if (blank($xmlResponse) || isset($xmlResponse->error)) {
                return [];
            }

            $this->lfgStatus = isset($xmlResponse->liftGateStatus) && $xmlResponse->liftGateStatus == "l" ? True : false;
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $this->orderWidgetDetails[$locId] = $originAndItems;

            // Checking if no rates returned
            $formattedResponse = $this->formattedApiTypeResponse($xmlResponse);
            if (blank($formattedResponse)) {
                return [];
            }

            $params = ['holdAtTerminalResponse' => $formattedResponse['holdAtTerminalResponse'] ?? [],
                'additionalCharges' => $formattedResponse['additionalCharges'] ?? [],
            ];

            $serviceArr = $this->getRatesServiceArray($formattedResponse['formattedResponse'], $locId, $originAndItems, $params);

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

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl', $this->isMultiShipment);
        return $this->rates;

    }


    /**
     * @param $response
     * @return array
     */
    public function formattedApiTypeResponse($response)
    {
        if (!empty($this->connectionSettings['api_key'])) {
            $formattedResponse = $this->formatAccTokApiResp($response);
        } else {
            $formattedResponse = $this->formatSimpleCredsApiResp($response);
        }
        return $formattedResponse;

    }

    /**
     * @param $xmlResponse
     * @return array
     */
    public function formatAccTokApiResp($xmlResponse)
    {
        if (!isset($xmlResponse->q) || !isset($xmlResponse->q->totalNetCharge) || blank($xmlResponse)) {
            return [];
        }

        $xmlResponse = $xmlResponse->q;
        $priceDetail = $this->priceWithCurrencyNewVersion($xmlResponse);

        $params['formattedResponse'][0]['price'] = $priceDetail['price'];
        $params['formattedResponse'][0]['deliveryDate'] = $xmlResponse->deliveryTimestamp;
        $params['formattedResponse'][0]['totalTransitDays'] = $xmlResponse->totalTransitTimeInDays;
        $params['additionalCharges']['liftgateFee'] = optional($xmlResponse)->surcharges->liftgateFee ?? 0;
        $params['additionalCharges']['insideDeliveryCharge'] = optional($xmlResponse)->surcharges->insideDeliveryFee ?? 0;
        $params['holdAtTerminalResponse'] = $xmlResponse->holdAtTerminalResponse ?? [];
        return $params;
    }

    /**
     * @param $xmlResponse
     * @return array
     */
    public function priceWithCurrencyNewVersion($xmlResponse)
    {
        $result = [];

        if ($this->currency == 'USD' && isset($xmlResponse->totalNetCharge) && $xmlResponse->totalNetCharge > 0) {

            $result = array('price' => $xmlResponse->totalNetCharge, 'currency' => $this->currency);
        } else if ($this->currency == 'CAD' && isset($xmlResponse->totalNetChargeCAD) && $xmlResponse->totalNetChargeCAD > 0) {
            $result = array('price' => $xmlResponse->totalNetChargeCAD, 'currency' => $this->currency);
        } else {
            if (isset($xmlResponse->totalNetCharge) && $xmlResponse->totalNetCharge > 0) {
                $result = array('price' => $xmlResponse->totalNetCharge, 'currency' => 'USD');
            } else if (isset($xmlResponse->totalNetChargeCAD) && $xmlResponse->totalNetChargeCAD > 0) {
                $result = array('price' => $xmlResponse->totalNetChargeCAD, 'currency' => 'CAD');

            }
        }
        return $result;

    }

    public function formatSimpleCredsApiResp($xmlResponse)
    {
        if (!isset($xmlResponse->q) || !isset($xmlResponse->q->NetCharge) || (!(array)($xmlResponse->q->NetCharge) && (count($xmlResponse->q->NetCharge) < 1))) {
            return [];
        }

        $xmlResponse = $xmlResponse->q;
        $priceDetail = $this->priceWithCurrency($xmlResponse->NetCharge);
        if (empty($priceDetail['price'])) {
            return [];
        }

        $params['formattedResponse'][0]['price'] = $priceDetail['price'];
        $params['formattedResponse'][0]['deliveryDate'] = $xmlResponse->deliveryDate;
        $params['formattedResponse'][0]['totalTransitDays'] = $xmlResponse->totalTransitTimeInDays;
        $params['additionalCharges']['liftgateFee'] = $xmlResponse->AccessorialCharges->OtherAccessorialChargesFormated->DLG ?? 0;
        $params['additionalCharges']['insideDeliveryCharge'] = $xmlResponse->AccessorialCharges->OtherAccessorialChargesFormated->DID ?? 0;
        $params['holdAtTerminalResponse'] = [];

        return $params;


    }


    /**
     * @param $charges
     * @return array|false|mixed
     */
    public function priceWithCurrency($charges)
    {

        $result = [];
        if (count((array)$charges) > 2) {
            $allRates = [];

            foreach ($charges as $charge) {
                if (empty($charge->{'0'})) {
                    continue;
                }

                $allRates[$charge->currency]['price'] = $charge->{'0'};
                $allRates[$charge->currency]['currency'] = $charge->currency;

            }
            $result = (array_key_exists($this->currency, $allRates)) ? $allRates[$this->currency] : reset($allRates);
        } else if (count((array)$charges) == 2) {
            $result = array('price' => $charges->{'0'} ?? $charges[0]->{'0'} ?? "", 'currency' => $charges->currency ?? $charges[0]->currency ?? "USD");
        }

        return $result;

    }

    public function singleShipmentRates($rates)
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
    public function getRatesServiceArray($ratesResponse, $locId, $originAndItems, $params)
    {
        $this->priceDetails = [];
        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

        $serviceArr = [];
        $holdAtTerminalResponse = $params['holdAtTerminalResponse'];
        $additionalCharges = $params['additionalCharges'];

        $liftgate = $additionalCharges['liftgateFee'] ?? 0;
        $insideDeliveryCharge = $additionalCharges['insideDeliveryCharge'] ?? 0;


        foreach ($ratesResponse as $index => $service) {

            $price = $service['price'];
            $price = $price + $productMarkup;
            //Price without lift-gate and inside delivery charge
            $priceWithoutAccessorialFee = $price - $liftgate - $insideDeliveryCharge;

            // Price With Liftgate
            $priceWithLfg = $priceWithoutAccessorialFee + $liftgate;
            $serviceType = "xpo";
            $this->transit = $this->getDeliveryEstimates((object)$service);
            $this->label = $this->quoteSettings['label_as'] ?? Constant::LTL_MULTI_LABEL;


            $normalPrice = $this->isAlwaysLfg ? $priceWithLfg : ($this->isLfgResidential ? $priceWithLfg : $priceWithoutAccessorialFee);
            $serviceArr['normal'][$index] = $this->getNormalRates($normalPrice, $serviceType, $locId, $originAndItems);


            if ($this->insideDeliveryAsOption && $insideDeliveryCharge > 0) {
                // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
                $insidePrice = $priceWithoutAccessorialFee + $insideDeliveryCharge;
                if (!$this->lfgAsOptionEnable) {
                    $insidePrice = $this->isAlwaysLfg ? $insidePrice + $liftgate : ($this->isLfgResidential ? $insidePrice + $liftgate : $insidePrice);
                }
                //-----------------//
                $serviceArr['insideDel'][$index] = $this->getInsideDeliveryAsOption($insidePrice, $serviceType, $locId, $originAndItems);
            }

            /* Liftgate
             * Checking if Liftgate as an option selected
            * */
            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'][$index] = $this->getLiftgateAsOption($priceWithLfg, $serviceType, $locId, $originAndItems);

                if ($this->insideDeliveryAsOption && $insideDeliveryCharge > 0) {
                    $serviceArr['insideDelWithLfg'][$index] = $this->getInsideDeliveryAndLfgAsOption($price, $serviceType, $locId, $originAndItems);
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
        $serviceArr['normal']['suffix'] = $suffix;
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
        $suffix = $this->isAutoResidential ? ' (R|I)' : ' (I)';
        if ($serviceArr['insideDel']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDel']['service_name'] = $serviceArr['insideDel']['service_name'] . $suffix;
        }
        $serviceArr['insideDel']['description'] = $this->isAutoResidential ? ' with residential and inside delivery' : 'with inside delivery';
        $serviceArr['insideDel']['accessorials'] = $this->isResidential ? ['R', 'I'] : ['I'];

        // Adding this if in case always lfg is enabled or the liftgate to be added in case of address residential
        if (!$this->lfgAsOptionEnable && ($this->isAlwaysLfg || $this->isLfgResidential)) {
            $serviceArr['insideDel']['accessorials'][] = 'L';
        }

        $serviceArr['insideDel']['scac'] = $serviceType;
        $serviceArr['insideDel']['suffix'] = $suffix;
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
        $suffix = $this->isAutoResidential ? ' (R|L|I)' : ' (L|I)';
        if ($serviceArr['insideDelWithLfg']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['insideDelWithLfg']['service_name'] = $serviceArr['insideDelWithLfg']['service_name'] . $suffix;
        }
        $serviceArr['insideDelWithLfg']['description'] = $this->isAutoResidential ? ' with residential,liftgate and inside delivery' : ' with liftgate and inside delivery';
        $serviceArr['insideDelWithLfg']['accessorials'] = $this->isResidential ? ['R', 'L', 'I'] : ['L', 'I'];
        $serviceArr['insideDelWithLfg']['scac'] = $serviceType;
        $serviceArr['insideDelWithLfg']['suffix'] = $suffix;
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
        $suffix = $this->isAutoResidential ? ' (R|L)' : ' (L)';
        if ($serviceArr['liftgate']['service_name'] != Constant::FREE_SHIPPING) {
            $serviceArr['liftgate']['service_name'] = $serviceArr['liftgate']['service_name'] . $suffix;
        }
        $serviceArr['liftgate']['description'] = $this->isAutoResidential ? ' with residential and liftgate delivery' : 'with liftgate delivery';
        $serviceArr['liftgate']['accessorials'] = $this->isResidential ? ['R', 'L'] : ['L'];
        $serviceArr['liftgate']['scac'] = $serviceType;
        $serviceArr['liftgate']['suffix'] = $suffix;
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

    /**
     * @param $holdAtTerminalResponse
     * @param $serviceCode
     * @param $locId
     * @param $serviceType
     * @param $originAndItems
     * @return array
     */
    public function formatHoldAtTerminalResponse($holdAtTerminalResponse, $serviceCode, $locId, $serviceType, $originAndItems)
    {
        try {
            if (isset($holdAtTerminalResponse->totalNetCharge)) {

                // Get the miles text form the response.
                $milesText = $holdAtTerminalResponse->distance->text;
                $miles = explode(' ', $milesText);
                $miles = $miles[0];

                // Initialize the empty address string
                $address = '';

                // Concatenate all the info to make the complete string. This string will be used as a description for the
                // service on the checkout page.
                $holdDescription = 'Hold at terminal | ';
                $holdDescription .= $miles . ' miles away | ';
                $address .= $holdAtTerminalResponse->address->addressLine2 . ', ';
                $address .= $holdAtTerminalResponse->address->cityName . ', ';
                $address .= $holdAtTerminalResponse->address->stateCd . ', ';
                $address .= $holdAtTerminalResponse->address->postalCd;
                $phone = $holdAtTerminalResponse->custServicePhoneNbr;
                $description = $holdDescription . $address . ' | T: ' . $phone;

                $holdAtTermLabel = $this->quoteSettings['hold_at_terminal_label'] ?? "";
                $serviceLabel = empty($holdAtTermLabel) ? $this->label . $this->transit . ' (T)' : $holdAtTermLabel;

                $holdTerminal = [
                    'service_name' => $serviceLabel,
                    'total_price' => $holdAtTerminalResponse->totalNetCharge,
                    'description' => $description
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
            return [];
        } catch (\Exception $exception) {
            Log::info('Exception on compiling hold at terminal quotes for XPO ' . jsonEncode([$exception->getMessage(), $exception->getLine()]));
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

    /**
     * @param $surchargeDetail
     * @return void
     */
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
    public function getXPOServiceNameByType($code)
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
        try {
            $deliveryEstimates = '';
            if ($this->quoteSettings['delivery_estimate_options'] == 3) {
                $deliveryEstimates = " (" . Constant::DELIVERY_DATE_LABEL . " " . date('m-d-Y', strtotime($ratesResponse->deliveryDate)) . ")";

            } elseif ($this->quoteSettings['delivery_estimate_options'] == 2) {
                $deliveryEstimates = " (" . Constant::DELIVERY_DAYS_LABEL . " " . $ratesResponse->totalTransitDays . ")";
            }
            return $deliveryEstimates;
        } catch (\Exception $exception) {
            Log::info('Exception on getting estimates XPO :' . json_encode($ratesResponse) . " : " . json_encode([$exception->getMessage(), $exception->getLine()]));
            return "";
        }

    }


}
