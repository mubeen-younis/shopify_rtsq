<?php


namespace App\CustomClasses\ODFL;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ODFLCompileResults extends ODFL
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
            Log::info('Exception on compiling ODFL Ltl Rates ' . jsonEncode(getExceptionLogArr($exception)));
            return [];
        }
    }

    /**
     * @param $originsRatesresponse
     * @param $providerId
     * @param $objectData
     * @return array|mixed
     */
    public function getCompiledRates($originsRatesresponse, $providerId, $objectData)
    {
        Log::info('ODFL Rates Response: Provider Id : ' . $providerId . ' Response : ' . jsonEncode($originsRatesresponse));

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
        if (count($originsRatesresponse) > 1) {
            $this->isMultiShipment = true;
        }


        foreach ($originsRatesresponse as $locId => $xmlResponse) {

            $xmlResponse = jsonDecode($xmlResponse);

            if (blank($xmlResponse) || isset($xmlResponse->soapenvBody->ns2getLTLRateEstimateResponse->return->errorMessages)) {
                return [];
            }


            $this->lfgStatus = isset($xmlResponse->liftGateStatus) && $xmlResponse->liftGateStatus == "l";
            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);

            $this->orderWidgetDetails[$locId] = $originAndItems;

            $ratesResponse = [];
            // Checking if no rates returned
            $ratesResponse[] = $xmlResponse->soapenvBody->ns2getLTLRateEstimateResponse->return;
            $this->currency = "USD";


            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);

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
     * @param $rates
     * @return array
     */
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
    public function getRatesServiceArray($ratesResponse, $locId, $originAndItems)
    {
        $this->priceDetails = [];
        $serviceArr = [];
        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;


        foreach ($ratesResponse as $index => $service) {

            $additionalCharges = $service->surcharges ?? [];

            $liftgateAccsFee = $this->getAdditionalCharge('liftgateFee', $additionalCharges);

            $price = $this->currencyFilter($service->rateEstimate->netFreightCharge);

            if ($price <= 0) {
                return [];
            }
            // Add product level markup
            $price = $price + ($productMarkup);
            //Price without lift-gate and inside delivery charge
            $priceWithoutAccessorizeFee = $price - $liftgateAccsFee;

            $serviceType = "odfl";
            $this->transit = $this->getDeliveryEstimates($service);
            $this->label = $this->quoteSettings['label_as'] ?? Constant::LTL_MULTI_LABEL;


            $normalPrice = $this->isAlwaysLfg ? $price : ($this->isLfgResidential ? $price : $priceWithoutAccessorizeFee);
            $serviceArr['normal'][$index] = $this->getNormalRates($normalPrice, $serviceType, $locId, $originAndItems);

            /* Liftgate
             * Checking if Liftgate as an option selected
            * */
            if ($this->lfgAsOptionEnable) {
                $serviceArr['liftgate'][$index] = $this->getLiftgateAsOption($price, $serviceType, $locId, $originAndItems);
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


    /**
     * @return array
     */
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
        return $charges->{$type} ?? 0;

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


    /**
     * @param $ratesResponse
     * @return string
     */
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
                $deliveryEstimates = " (" . Constant::DELIVERY_DAYS_LABEL . " " . $ratesResponse->totalTransitTimeInDays . ")";
            }
            return $deliveryEstimates;
        } catch (\Exception $exception) {
            return "";
        }

    }


}
