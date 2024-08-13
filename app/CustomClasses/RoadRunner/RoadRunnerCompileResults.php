<?php


namespace App\CustomClasses\RoadRunner;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class RoadRunnerCompileResults extends RoadRunner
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
            Log::info('Exception on compiling RoadRunner Rates '.jsonEncode(getExceptionLogArr($exception)));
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
        foreach ($originsRatesResponse as $locId => $roadRunnerRates) {

            $roadRunnerRates = jsonDecode($roadRunnerRates);

            Log::info('RoadRunner Rates response : Origin Id : '.$locId.'  Response : '.jsonEncode($roadRunnerRates));


            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $roadRunnerRates = optional($roadRunnerRates)->q ?? null;

            if (blank($roadRunnerRates)) {
                return [];
            }


            //Getting liftgate price by comparing $roadRunnerRates and $quotesWithoutLiftGate
            $liftGatePrice = $this->getLiftGatePrice($roadRunnerRates);

            $ratesResponse = $this->setIterableRatesResponse($roadRunnerRates);

            $params = [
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

        $this->isAlwaysLfg = (bool) $this->quoteSettings['always_quote_lift_gate_delivery'];
        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = (bool) $this->quoteSettings['offer_lift_gate_delivery'] ?? false;
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        $this->holdAtTerminal = false;

        $this->insideDeliveryAsOption = false;

        $this->alwaysLimitedAccess = false;

        $this->limitedAccessAsOption = false;
    }

    /**
     * @param $roadRunnerRates
     * @param $quotesWithoutLiftGate
     * @return int|mixed|string
     */
    public function getLiftGatePrice($roadRunnerRates)
    {
        try {
            return (float) $this->getAdditionalCharge('LGD', $roadRunnerRates->RateDetails->QuoteDetail);
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on getting liftgate price '.jsonEncode(getExceptionLogArr($exception)));
            return 0;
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
            return ($ar->Code == $type && !empty($ar->Charge) && is_string($ar->Charge));
        });


        if (!empty($charge)) {
            // Return the current element in an array
            $charge = current($charge);

            // Remove the dollar sign ($)
            return $this->currencyFilter($charge->Charge);
        }

        return 0;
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
     * @param $roadRunnerRates
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getRatesServiceArray($roadRunnerRates, $locId, $originAndItems, $params): array
    {
        $serviceLevel = "standard";

        $servicesWithAccessorial = [];
        //Setting it here because we will use that in guaranteed options as well
        $this->liftGateFee = $params['liftGatePrice'];


        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

        //The accessorials which WS carrier don't support, but we have in quote settings
        $this->setQuoteSettingsManualAccessorialsFee();
        // All the combinations of single rate with respect to quote settings
        $ratesCombinations = $this->getAccessorialCombinations(getObjectData($this, []));

        foreach ($roadRunnerRates as $ratesResponse) {

            //Normal price,containing all accessorials prices
            $carrierReturnedPrice = $ratesResponse->NetCharge ?? 0;

            if ($carrierReturnedPrice <= 0) {
                continue;
            }

            //Setting Accessorial price e.g liftGateFee
            $this->setAccessorialsFee();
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
                $serviceArr[$accCombName]['service_name'] = $serviceArr[$accCombName]['service_name']." ".$suffix;
                $serviceArr[$accCombName]['description'] = $description;
                $serviceArr[$accCombName]['accessorials'] = $accessorials;
                $serviceArr[$accCombName]['scac'] = "";
                //Append quote id in checkout options
                $serviceArr[$accCombName] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($serviceArr[$accCombName],
                    $ratesResponse->QuoteNumber ?? "");
                $serviceArr[$accCombName]['transit'] = $transit." ".$suffix;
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
    public function setAccessorialsFee()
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
        return (float) $carrierReturnedPrice - $this->liftGateFee - $this->insideDeliveryFee;
    }

    /**
     * @param $serviceDetail
     * @return string
     */
    public function getDeliveryEstimates($serviceDetail)
    {
        $date = optional($serviceDetail->RoutingInfo)->deliveryDate ?? null;
        $days = optional($serviceDetail->RoutingInfo)->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

    }

    /**
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups, $currency = "USD")
    {
        $multiResp = [];
        $multiLabel = Constant::MULTI_IDENTIFIER.Constant::LTL_MULTI_LABEL;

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
            $multiResp[] = $this->getMultiRateArray($multiLabel." ".$suffix, $sumOfRates, $description, $accessorials,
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
