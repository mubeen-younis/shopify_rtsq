<?php


namespace App\CustomClasses\ABFFreight;

use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\QuoteSettings;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ABFFreightCompileResults extends ABFFreight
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

    public $enabledCarriers;
    public $cheapestRateFromShipment;
    public $limitedAccessAsOption;
    public $alwaysLimitedAccess;

    public $liftGateFee;
    public $insideDeliveryFee;
    public $limitedAccessFee;
    public $notifyBDFee;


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
        $this->enabledCarriers = [];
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
            Log::info('Exception on compiling ABF Rates ' . jsonEncode(getExceptionLogArr($exception)));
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

        foreach ($originsRatesResponse as $locId => $abfFreightRates) {

            $abfFreightRates = jsonDecode($abfFreightRates);

            Log::info('ABF Rates response : Origin Id : ' . $locId . '  Response : ' . jsonEncode($abfFreightRates));

            if (self::isErrorExists($abfFreightRates)) {
                return [];
            }

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);
            $abfFreightRates = optional($abfFreightRates)->q ?? null;

            if (blank($abfFreightRates)) {
                return [];
            }

            $ratesResponse = $this->setIterableRatesResponse($abfFreightRates);

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems);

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

        $this->rates = ProvidersHelperTrait::addProviderIndexInServices($providerId, $this->rates, 'ltl', $this->isMultiShipment);

        return $this->rates;

    }

    /**
     * @param $abfFreightRates
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getRatesServiceArray($abfFreightRates, $locId, $originAndItems): array
    {
        $serviceLevel = "standard";
        $servicesWithAccessorial = [];

        $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

        //The accessorials which WS carrier don't support, but we have in quote settings
        $this->setQuoteSettingsManualAccessorialsFee();
        // All the combinations of single rate with respect to quote settings
        $ratesCombinations = $this->getAccessorialCombinations(getObjectData($this, []));

        foreach ($abfFreightRates as $ratesResponse) {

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
            $transit = $this->getDeliveryEstimates($ratesResponse);
            //Carrier Name from Quote settings
            $label = !empty($this->quoteSettings['label_as']) ? $this->quoteSettings['label_as'] : Constant::SIMPLE_LTL_LABEL;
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

                $serviceArr[$accCombName] = $this->getServiceArray($label, $transit, $price, $serviceLevel, "", $this->currency);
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
        return $servicesWithAccessorial;


    }

    /**
     * @param $surchargeList
     * @return void
     */
    public function setAccessorialsFee($surchargeList)
    {
        $this->liftGateFee = !empty($surchargeList->LIFTGATEGROUNDDELIVERY) && is_string($surchargeList->LIFTGATEGROUNDDELIVERY) ?
            $surchargeList->LIFTGATEGROUNDDELIVERY : 0;
        $this->insideDeliveryFee = 0;
        $this->notifyBDFee = 0;
    }

    /**
     * @return void
     */
    public function setQuoteSettingsManualAccessorialsFee()
    {
        $this->limitedAccessFee = 0;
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

        $this->insideDeliveryAsOption = false;

        $this->alwaysLimitedAccess = false;

        $this->limitedAccessAsOption = false;
    }


    /**
     * @param $carrierReturnedPrice
     * @return float
     */
    public function getNormalPrice($carrierReturnedPrice): float
    {
        return (float)$carrierReturnedPrice - $this->liftGateFee - $this->insideDeliveryFee;
    }

}
