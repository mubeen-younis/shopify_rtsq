<?php


namespace App\CustomClasses\QuickTransfer;

use App\Constants\Constant;
use App\CustomClasses\QuickTransfer\QuickTransfer;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviderCarrier;
use App\Models\MultiCarrierProvider;
use App\Models\QuoteSettings;
use Illuminate\Support\Arr;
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

    public $enabledCarriers;
    public $cheapestRateFromShipment;
    public $limitedAccessAsOption;
    public $alwaysLimitedAccess;

    public $liftGateFee;
    public $insideDeliveryFee;
    public $limitedAccessFee;
    public $notifyBDFee;

    public $fedExCarrierScac;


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
        $this->fedExCarrierScac = "FXFR";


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
            Log::info('Exception on compiling UniShipper Rates ' . jsonEncode(getExceptionLogArr($exception)));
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
        $this->enabledCarriers = $this->getEnabledCarriers($providerId);

        $this->setAccessorialsOption($objectData);
        // Checking count of responses
        if (count($originsRatesResponse) > 1) {
            $this->isMultiShipment = true;
        }

        foreach ($originsRatesResponse as $locId => $quickTransferRates) {

            $quickTransferRates = jsonDecode($quickTransferRates);

            if (self::isErrorExists($quickTransferRates)) {
                return [];
            }

            $originAndItems = ProvidersHelperTrait::getOriginAndItemsFromLocId($locId, $allOriginAndItems);

            $productMarkup = $originAndItems['origin']['product_markup'] ?? 0;

            $ratesResponse = optional($quickTransferRates)->q ?? null;
            $quotesWithoutLiftGate = optional($quickTransferRates)->quotesWithoutLiftgate ?? null;

            if (blank($ratesResponse)) {
                return [];
            }

            $serviceArr = $this->getRatesServiceArray($ratesResponse, $locId, $originAndItems, $quotesWithoutLiftGate);

            if (!blank($serviceArr)) {
                $serviceArr = $this->applyRatingMethods($serviceArr, $locId, $productMarkup);
                $this->setCheapestForMultiShipment($locId, $serviceArr);
            } else {
                $serviceArr = [];
            }

            $groups[$locId] = $serviceArr;
        }

        if (!isset($serviceArr)) {
            return [];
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


    /**
     * @param $providerId
     * @return array|int[]|string[]
     */
    public function getEnabledCarriers($providerId)
    {
        $enabledCarriersJson = InstalledProviderCarrier::getInstCarriersFromInstProviderId($providerId);

        if (blank($enabledCarriersJson)) {
            return [];
        }
        $enabledCarriersId = collect(jsonDecode($enabledCarriersJson, true))->pluck('id')->toArray();
        $enabledCarrierDetail = MultiCarrierProvider::getCarrierDetails($enabledCarriersId);
        $enabledCarriersScac = collect($enabledCarrierDetail)->pluck('scac')->toArray();
        $enabledCarriersScac = array_map('nestedLowercase', $enabledCarriersScac);
        return array_flip($enabledCarriersScac);

    }

    /**
     * @param $objectData
     * @return void
     */
    public function setAccessorialsOption($objectData)
    {
        $this->isResidential = $objectData['isDestResidential'] ?? false;
        $this->isAutoResidential = $objectData['autoResidential'] ?? false;

        $this->isAlwaysLfg = $this->quoteSettings['always_quote_lift_gate_delivery'];
        // Checking if liftgate as an option is enabled
        $this->lfgAsOptionEnable = $this->quoteSettings['offer_lift_gate_delivery'] ?? false;
        $this->isLfgResidential = $this->isAutoResidential && $this->quoteSettings['auto_detected_residential_addresses_Lfg'];

        $this->insideDeliveryAsOption = $this->quoteSettings['inside_delivery_as_option'] ?? false;

        $this->alwaysLimitedAccess = $this->quoteSettings['always_quote_limited_access_delivery'] ?? false;
        // Checking if liftgate as an option is enabled
        $this->limitedAccessAsOption = $this->quoteSettings['offer_limited_access_delivery'] ?? false;
    }

    /**
     * @param $ratesResponse
     * @return bool
     */
    public static function isErrorExists($ratesResponse): bool
    {
        return (isset($ratesResponse->severity) && $ratesResponse->severity == "ERROR") || !empty($ratesResponse->error);

    }

    /**
     * @param $quickTransferRatesResponse
     * @param $locId
     * @param $originAndItems
     * @return array
     */
    public function getRatesServiceArray($quickTransferRatesResponse, $locId, $originAndItems, $quotesWithoutLiftGate): array
    {
        $serviceLevel = "standard";
        $servicesWithAccessorial = [];

        //The accessorials which WS carrier don't support, but we have in quote settings
        $this->setQuoteSettingsManualAccessorialsFee();


        //Removing Guaranteed services from the response
        $filteredQuickTransferRatesResponse = collect($quickTransferRatesResponse)->filter(function ($item) {
            return strpos($item->serviceLevel ?? "", 'Guaranteed') === false;
        });


        $filteredQuickTransferRatesResponseWithoutLFG = [];
        if (!empty($quotesWithoutLiftGate)) {
            $filteredQuickTransferRatesResponseWithoutLFG = collect($quotesWithoutLiftGate)->filter(function ($item) {
                return strpos($item->serviceLevel ?? "", 'Guaranteed') === false;
            });
        }


        foreach ($filteredQuickTransferRatesResponse as $ratesResponse) {
            //Skipping service if is not selected in Carriers Page
            if ($this->skipService($ratesResponse)) {
                continue;
            }
            //Normal price,containing all accessorials prices
            $carrierReturnedPrice = $ratesResponse->priceTotal ?? 0;

            if ($carrierReturnedPrice <= 0) {
                continue;
            }

            //Setting Accessorial price e.g liftGateFee
            $this->setAccessorialsFee($ratesResponse, $filteredQuickTransferRatesResponseWithoutLFG);

            //Normal price is price without any accessorial, but it includes residential charges all others are subtracted
            $normalPrice = $this->getNormalPrice($carrierReturnedPrice);

            //Getting Delivery Estimates
            $transit = $this->getDeliveryEstimates($ratesResponse);

            //Carrier Name from WS response
            if ($ratesResponse->carrierSCAC == $this->fedExCarrierScac) {
                $label = $this->getFedExServicesTitle($ratesResponse);
            } else {
                $label = $ratesResponse->carrierName ?? 'Freight';
            }

            // All the combinations of single rate with respect to quote settings
            $ratesCombinations = $this->getAccessorialCombinations(getObjectData($this, []));

            foreach ($ratesCombinations as $accCombName => $accessorialCombination) {
                $serviceArr = [];
                //Checking if the combination is true
                if (!$accessorialCombination['enable']) {
                    continue;
                }

                $accessorials = $accessorialCombination['accessorial'];
                $suffix = $accessorialCombination['label_concat'];
                $description = $accessorialCombination['description'];

                //Returns the price by adding all the accessorial prices within the combination
                $price = $this->getCombinationPrice(getObjectData($this, []), $normalPrice, $accessorials);

                $serviceArr[$accCombName] = $this->getServiceArray3pl($label, $transit, $price, $serviceLevel,
                    $this->currency);
                $serviceArr[$accCombName]['service_name'] = $serviceArr[$accCombName]['service_name'] . " " . $suffix;
                $serviceArr[$accCombName]['description'] = $description;
                $serviceArr[$accCombName]['accessorials'] = $accessorials;
                $serviceArr[$accCombName]['scac'] = strtolower(optional($ratesResponse)->carrierSCAC);
//                $serviceArr[$accCombName] = ProvidersHelperTrait::addQuoteIDInCheckoutOpt($accCombName,
//                    $ratesResponse->offerId ?? "");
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
     * @return void
     */
    public function setQuoteSettingsManualAccessorialsFee()
    {
        $this->limitedAccessFee = 0;
    }

    /**
     * @param $service
     * @return bool
     */
    public function skipService($service): bool
    {
        $scac = optional($service)->carrierSCAC ?? "";
        if ($scac == $this->fedExCarrierScac) {
            $scac = $this->getFedExServicesScac($service);
        }
        return !isset($this->enabledCarriers[strtolower($scac)]);
    }

    public function getFedExServicesScac($service)
    {
        return isset($service->serviceLevel) && $service->serviceLevel == "Priority" ? "FXFP" : "FXFR";

    }

    public function getFedExServicesTitle($service)
    {
        return isset($service->serviceLevel) && $service->serviceLevel == "Priority" ? "FEDEX FREIGHT PRIORITY" : "FEDEX FREIGHT ECONOMY";

    }


    /**
     * @param $surchargeList
     * @return void
     */
    public function setAccessorialsFee($ratesResponse, $filteredQuickTransferRatesResponseWithoutLFG)
    {
        if (!empty($filteredQuickTransferRatesResponseWithoutLFG)) {
            $withoutLiftGateRate = collect($filteredQuickTransferRatesResponseWithoutLFG)
                ->where('carrierSCAC', $ratesResponse->carrierSCAC)
                ->where('serviceLevel', $ratesResponse->serviceLevel)->first();

            if (!blank($withoutLiftGateRate)) {
                $this->liftGateFee = $ratesResponse->priceTotal - $withoutLiftGateRate->priceTotal;
            } else {
                $this->liftGateFee = 0;

            }

        } else {
            $this->liftGateFee = $this->getPriceByChargeCode('LFTD', $ratesResponse->priceAccessorials);

        }
        $this->insideDeliveryFee = 0;
        $this->notifyBDFee = 0;


    }

    /**
     * @param $chargeCode
     * @param $surchargeList
     * @return int
     */
    public function getPriceByChargeCode($chargeCode, $surchargeList)
    {
        foreach ($surchargeList as $surcharge) {

            if ($surcharge->accessorialCode == $chargeCode) {
                return $surcharge->accessorialPrice ?? 0;
            }

        }

        return 0;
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
        $date = $serviceDetail->deliveryDate ?? null;
        $days = $serviceDetail->totalTransitTimeInDays ?? null;
        return ProvidersHelperTrait::getDeliveryEstimateString($this->quoteSettings, $date, $days, false);

    }

    /**
     * @param $rates
     * @param $locId
     * @return array
     */
    public function applyRatingMethods($rates, $locId, $productMarkup = 0): array
    {
        $applyRatMethRates = [];
        $ratingMethod = $this->quoteSettings['rating_method'] ?? 1;
        // 1 fpr cheapest, 2 for cheapest options , 3 for average
        switch ($ratingMethod) {
            case 1:
                $applyRatMethRates = $this->getCheapest($rates);
                break;
            case 2:
                $applyRatMethRates = $this->getCheapestOptions($rates);
                break;
            case 3:
                $applyRatMethRates = $this->getAverage($rates);
                break;
        }

        $applyRatMethRates = $this->addProductMarkup3pl($applyRatMethRates, $productMarkup, $locId);

        return $this->addHandlingAmount3pl($applyRatMethRates, $this->quoteSettings['handling_fee'] ?? 0, $locId);
    }

    /**
     * @param $rates
     * @return array
     */
    public function getCheapest($rates): array
    {
        $serviceArr = [];
        $cheapestRates = $this->getNumberOfCheapest($rates, 1);
        $labelAs = $this->quoteSettings['label_as'] ?? "";
        //Setting the service name for displaying on checkout
        foreach ($cheapestRates as $combinationKey => $cheapestService) {
            $cheapestService = head($cheapestService);
            $transit = $cheapestService['transit'] ?? "";
            $cheapestService['service_name'] = blank($labelAs) ? $cheapestService['service_name'] : $labelAs . $transit;
            $serviceArr[$combinationKey][] = $cheapestService;
        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest');
        return $serviceArr;
    }

    /**
     * @param $rates
     * @return array
     */
    public function getCheapestOptions($rates): array
    {
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 1;
        $serviceArr = $this->getNumberOfCheapest($rates, $numberOfOptions);

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Cheapest Options');
        return $serviceArr;
    }

    /**
     * @param $combinationOfRates
     * @return array
     */
    public function getAverage($combinationOfRates): array
    {
        $serviceArr = [];
        $numberOfOptions = $this->quoteSettings['number_of_options'] ?? 2;
        $label = $this->quoteSettings['label_as'] ?? 'Freight';

        foreach ($combinationOfRates as $combinationKey => $rates) {

            $collection = collect($rates);
            $sorted = $collection->sortBy('total_price');
            $optionsTaken = $sorted->take($numberOfOptions);

            $filteredOdwServices = $optionsTaken->map(function ($item, $key) {
                return Arr::except($item, 'order_widget_details');
            });

            $normalAvgPrice = $optionsTaken->avg('total_price');
            $originAndItems = (head(data_get($rates, '*.order_widget_details')));
            $locId = key($originAndItems);

            unset($originAndItems[$locId]['service']);

            $originAndItems = reset($originAndItems);
            // Creating Average of accessorial combination  Array
            $averageRate = $this->getShopifyServiceArr($label, $normalAvgPrice, $locId, $originAndItems,
                $combinationKey, $rates[0] ?? []);

            //Adding the services used to calculate the average rate for odw
            data_fill($averageRate, 'order_widget_details.*.rating_method.services',
                array_values($filteredOdwServices->all()));

            $serviceArr[$combinationKey][] = $averageRate;

        }

        // Adding rating_method in order widget details
        data_fill($serviceArr, '*.*.order_widget_details.*.rating_method.name', 'Average Rate');
        return $serviceArr;
    }

    /**
     * @param $label
     * @param $price
     * @param $locId
     * @param $originAndItems
     * @param $combinationType
     * @param $rate
     * @return array
     */
    public function getShopifyServiceArr($label, $price, $locId, $originAndItems, $combinationType, $rate): array
    {
        $suffix = $rate['suffix'] ?? "";
        $accessorials = $rate['accessorials'] ?? "";
        $description = $rate['description'] ?? "";

        $suffix = !blank($suffix) ? " " . $suffix : $suffix;

        $serviceArr[$combinationType] = $this->getServiceArray3pl($label, $suffix, $price, '', $this->currency);

        $serviceArr[$combinationType]['accessorials'] = $accessorials;
        $serviceArr[$combinationType]['description'] = $description;


        // For Order Widget
        $ordWidget['order_widget_details'][$locId] = $originAndItems;
        $ordWidget['order_widget_details'][$locId]['service'] = $serviceArr[$combinationType];
        $serviceArr[$combinationType]['order_widget_details'] = $ordWidget['order_widget_details'];
        return $serviceArr[$combinationType];
    }

    /**
     * @param $locId
     * @param $shipmentRates
     * @return void
     */
    public function setCheapestForMultiShipment($locId, $shipmentRates)
    {
        if (!blank($shipmentRates)) {
            foreach ($shipmentRates as $serviceAccsType => $shipmentRate) {
                $rates = collect($shipmentRate);
                $minRate = $rates->where('total_price', $rates->min('total_price'))->first();
                $this->cheapestRateFromShipment[$locId][$serviceAccsType] = $minRate;
            }
        }

    }

    /**
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups): array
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
                $ordWidgetDetails);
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

}
