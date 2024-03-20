<?php

namespace App\CustomClasses;


use App\Constants\Constant;
use App\Http\Traits\ProvidersHelperTrait;
use App\Http\Traits\QuoteSettingTrait;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CarrierProviders
{
    use QuoteSettingTrait, ProvidersHelperTrait;

    public function __construct()
    {
    }


    /**
     * Will get Quotes From WS and group response by providers
     * @param $provRequestArray
     * @return array
     */
    public static function getQuotesFromWs($provRequestArray)
    {
        $curlResp = self::providersCurl($provRequestArray);
        $groupedResp = self::groupResponseByProvider($curlResp);
        return $groupedResp;
    }


    /**
     * @param $shippingOriginIdsAndType
     * @param $ratesResponse
     * @return array
     */
    public static function getSmallAndLtlMultiShip($shippingOriginIdsAndType, $ratesResponse): array
    {
        $sumOfShipments = 0;
        $orderWidgetDetails = [];
        $allOrderWidgetDetails = array_column($ratesResponse, 'order_widget_details');
        foreach ($shippingOriginIdsAndType as $locKey => $shipmentType) {
            $locRates = data_get($allOrderWidgetDetails, '*.' . $locKey);
            $filteredLocRates = Arr::whereNotNull($locRates);
            if (blank($filteredLocRates)) {
                return [];
            }
            $cheapestRateDetails = self::getCheapestShipmentRate($filteredLocRates, $locKey);
            $sumOfShipments += $cheapestRateDetails['rate'];
            $orderWidgetDetails[$locKey] = $cheapestRateDetails;
        }
        return self::multiShipTypeShopifyArr($sumOfShipments, $orderWidgetDetails);
    }


    /**
     * @param $filteredLocRates
     * @param $locKey
     * @return mixed
     */
    public static function getCheapestShipmentRate($filteredLocRates, $locKey)
    {
        foreach ($filteredLocRates as $key => $filteredLocRate) {
            $filteredLocRates[$key]['rate'] = $filteredLocRate['service']['total_price'];
        }
        $cheapestRate = collect($filteredLocRates);
        return $cheapestRate->where('rate', $cheapestRate->min('rate'))->first();
    }


    /**
     * @param $shipmentsSum
     * @param $orderWidgetDetails
     * @return array
     */
    public static function multiShipTypeShopifyArr($shipmentsSum, $orderWidgetDetails): array
    {
        $multiInstalledProviderDetails = self::provSpecOrderWidgetDet($orderWidgetDetails);
        $currency = 'USD';
        $multiResp['multi'] = shopifyServicesArray('Freight', $shipmentsSum, $currency, '', false);
        $multiResp['multi']['accessorials'] = [];
        $multiResp['multi']['order_widget_details'] = $orderWidgetDetails;
        // This is for the case of being ltl and small shipment in same order
        $multiResp['multi']['order_widget_details']['multi_provider_order_widget'] = $multiInstalledProviderDetails;
        Log::info('Order is of multi type shipment');
        return array_values($multiResp);
    }


    /**
     * @param $orderWidgetDetails
     * @return array
     */
    public static function provSpecOrderWidgetDet($orderWidgetDetails): array
    {
        $multiInstalledProviderDetails = [];
        foreach ($orderWidgetDetails as $key => $orderWidgetDetail) {
            $multiInstalledProviderDetails[$orderWidgetDetail['service']['provider_id']][$key] = $orderWidgetDetail;
        }
        return $multiInstalledProviderDetails;
    }


    /**
     * @param $ratesResponse
     * @return array|mixed
     */
    public static function getSimpleMultiShipmentRates($ratesResponse)
    {
        $collectionOfRates = collect($ratesResponse);
        $freightMultiLabel = Constant::MULTI_IDENTIFIER . Constant::LTL_MULTI_LABEL;
        $isSmallMultiShipExist = $collectionOfRates->contains('service_name', Constant::SMALL_MULTI_LABEL);
        $ltlRatesResp = self::getLtlMultiResp($collectionOfRates, $freightMultiLabel);
        $isLtlMultiShipExist = !blank($ltlRatesResp) ? true : false;
        Log::info('Is small multi ship exist :' . $isSmallMultiShipExist . 'Is LTL multi ship exists :' . $isLtlMultiShipExist);
        if (!$isSmallMultiShipExist && !$isLtlMultiShipExist) {
            return [];
        }
        if ($isSmallMultiShipExist && $isLtlMultiShipExist) {
            $ratesResponse = $collectionOfRates->where('total_price', $collectionOfRates->min('total_price'))->all();
        } elseif ($isSmallMultiShipExist) {
            $ratesResponse = $collectionOfRates->where('service_name', Constant::SMALL_MULTI_LABEL)->all();
        } elseif ($isLtlMultiShipExist) {
            $ratesResponse = $ltlRatesResp;
        }
        return $ratesResponse;
    }


    /**
     * @param $collectionOfRates
     * @param $freightMultiLabel
     * @return array
     */
    public static function getLtlMultiResp($collectionOfRates, $freightMultiLabel): array
    {
        $ratesResponse = $collectionOfRates->filter(function ($item) use ($freightMultiLabel) {
            // Added Or COndition to cater multishipment of free shipping
            return Str::contains($item['service_name'], $freightMultiLabel) || Str::contains($item['service_name'], Constant::FREE_SHIPPING);
        });
        if (blank($ratesResponse)) {
            return [];
        }
        return array_values($ratesResponse->toArray());
    }


    /**
     * @param $ratesResponse
     * @return array
     */
    public static function removeMultiPrefix($ratesResponse): array
    {
        foreach ($ratesResponse as $key => $rate) {
            $ratesResponse[$key]['service_name'] = str_replace(Constant::MULTI_IDENTIFIER, '', $rate['service_name']);
        }
        return $ratesResponse;
    }

    /**
     * @param $label
     * @param $transit
     * @param $servicePrice
     * @param $serviceCount
     * @param $type
     * @return array
     */
    public function getServiceArray($label, $transit, $servicePrice, $serviceCount = null, $type = null, $currency = "usd")
    {
        if ($servicePrice <= 0) {
            $label = Constant::FREE_SHIPPING;
            $servicePrice = 0;
        } else {
            $label = $label . $transit;
        }
        return shopifyServicesArray($label, $servicePrice, $currency, '', false);

    }

    /**
     * @param $label
     * @param $transit
     * @param $servicePrice
     * @param $serviceLevel
     * @return array
     */
    public function getServiceArray3pl($label, $transit, $servicePrice, $serviceLevel = null, $currency = "usd"): array
    {
        return [
            'service_name' => $label . $transit,
            'service_code' => Str::orderedUuid()->toString(),
            'service_level' => $serviceLevel,
            'total_price' => numberFormat($servicePrice),
            'currency' => $currency
        ];

    }

    /**
     * @param $objectData
     * @return array[]
     */
    public function getAccessorialCombinations($objectData, $restrictLimitedAccessResidentialCombs = false): array
    {
        //Setting Variables of Accessorials
        [$addressResidential, $autoDetectAddressResidential,
            $offerLiftGateDeliveryOption, $alwaysLiftGateDelivery, $offerLiftGateDeliveryOnResidential,
            $insideDeliveryAsOption, $offerLimitedAccessOption, $alwaysLimitedAccess, $limitedAccessFee,
            $notifyDeliveryAsOption
        ] = $this->getAccessorialVariables($objectData);

        /*
         * Setting $alwaysLimitedAccess and $offerLimitedAccessOption to false if carrier not supports with residential address OR
         *  Limited Access fee is zero in quote settings
         * */
        if (($restrictLimitedAccessResidentialCombs && $addressResidential) || $limitedAccessFee == 0) {
            $alwaysLimitedAccess = false;
            $offerLimitedAccessOption = false;
        }

        $alwaysLiftGateAccessorial = $alwaysLiftGateDelivery || ($offerLiftGateDeliveryOnResidential && $autoDetectAddressResidential);
        $autoResidentialLiftGateEnabled = $offerLiftGateDeliveryOnResidential && $autoDetectAddressResidential;

        $liftGateAsAnOffer = $offerLiftGateDeliveryOption && !$autoResidentialLiftGateEnabled;

        //All the rating combination that an LTL Carrier posesses
        return [
            //Simple Normal Rate with residential
            "normal" => [
                "enable" => true,
                "description" => $autoResidentialLiftGateEnabled ? "with residential and lift gate delivery" :
                    ($autoDetectAddressResidential ? "with residential delivery" : ""),
                "label_concat" => $autoResidentialLiftGateEnabled ? "(R | L)" : ($autoDetectAddressResidential ? "(R)" : ""),
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['R', 'L', 'A'] :
                    ($addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L'] :
                        ($addressResidential && $alwaysLimitedAccess ? ['R', 'A'] :
                            ($alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['L', 'A'] :
                                ($alwaysLiftGateAccessorial ? ['L'] :
                                    ($alwaysLimitedAccess ? ['A'] :
                                        ($addressResidential ? ['R'] : []))))))
            ],
            //Offer Lift gate only
            "liftgate" => [
                "enable" => $liftGateAsAnOffer && !$autoResidentialLiftGateEnabled,
                "description" => $autoDetectAddressResidential ? "with residential and lift gate delivery" : "with lift gate delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L)" : "(L)",
                'accessorial' => $addressResidential && $alwaysLimitedAccess ? ['R', 'L', 'A'] :
                    ($alwaysLimitedAccess ? ['L', 'A'] : ($addressResidential ? ['R', 'L'] : ['L']))
            ],
            //Offer Lift gate and offer inside enabled
            "liftgate_inside" => [
                "enable" => $liftGateAsAnOffer && $insideDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate, and inside delivery" : "with lift gate and inside delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | I)" : "(L | I)",
                'accessorial' => $addressResidential && $alwaysLimitedAccess ? ['R', 'L', 'I', 'A'] :
                    ($alwaysLimitedAccess ? ['L', 'I', 'A'] :
                        ($addressResidential ? ['R', 'L', 'I'] : ['L', 'I']))

            ],

            "liftgate_limited_access" => [
                "enable" => $liftGateAsAnOffer && $offerLimitedAccessOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate and limited access delivery" : "with lift gate and limited access delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | A)" : "(L | A)",
                'accessorial' => $addressResidential ? ['R', 'L', 'A'] : ['L', 'A']
            ],

            "liftgate_notifyDelivery" => [
                "enable" => $liftGateAsAnOffer && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate and notify before delivery" : "with lift gate and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | N)" : "(L | N)",
                'accessorial' => $addressResidential && $alwaysLimitedAccess ? ['R', 'L', 'A', 'N'] : ($addressResidential ? ['R', 'L', 'N'] : ['L', 'N'])

            ],

            "inside" => [
                "enable" => $insideDeliveryAsOption,
                "description" => $autoResidentialLiftGateEnabled ? "with residential, lift gate and inside delivery" : ($autoDetectAddressResidential ? "with residential and inside delivery" : "with inside delivery"),
                "label_concat" => $autoResidentialLiftGateEnabled ? "(R | L | I)" : ($autoDetectAddressResidential ? "(R | I)" : "(I)"),
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['R', 'L', 'I', 'A'] :
                    ($addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'I'] :
                        ($addressResidential && $alwaysLimitedAccess ? ['R', 'I', 'A'] :
                            ($alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['L', 'I', 'A'] :
                                ($alwaysLiftGateAccessorial ? ['L', 'I'] :
                                    ($alwaysLimitedAccess ? ['I', 'A'] :
                                        ($addressResidential ? ['R', 'I'] : ['I']))))))
            ],

            "inside_limited_access" => [
                "enable" => $insideDeliveryAsOption && $offerLimitedAccessOption,
                "description" => $autoResidentialLiftGateEnabled ? "with residential, lift gate, inside, and limited access delivery" :
                    ($autoDetectAddressResidential ? "with residential, inside, and limited access delivery" : "with inside and limited access delivery"),
                "label_concat" => $autoResidentialLiftGateEnabled ? "(R | L | I | A)" : ($autoDetectAddressResidential ? "(R | I | A)" : "(I | A)"),
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'I', 'A'] :
                    ($addressResidential ? ['R', 'I', 'A'] :
                        ($alwaysLiftGateAccessorial ? ['L', 'I', 'A'] : ['I', 'A']))

            ],

            "inside_notifyDelivery" => [
                "enable" => $insideDeliveryAsOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, inside, and notify before delivery" : "with inside and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | I | N)" : "(I | N)",
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['R', 'L', 'I', 'A', 'N'] :
                    ($addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'I', 'N'] :
                        ($addressResidential && $alwaysLimitedAccess ? ['R', 'I', 'A', 'N'] :
                            ($addressResidential ? ['R', 'I', 'N'] : ['I', 'N'])))
            ],

            "limitedAccess" => [
                "enable" => $offerLimitedAccessOption,
                "description" => $autoResidentialLiftGateEnabled ? "with residential, lift gate and limited access delivery" :
                    ($autoDetectAddressResidential ? "with residential and limited access delivery" : "with limited access delivery"),
                "label_concat" => $autoResidentialLiftGateEnabled ? "(R | L | A)" : ($autoDetectAddressResidential ? "(R | A)" : "(A)"),
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'A'] :
                    ($addressResidential ? ['R', 'A'] :
                        ($alwaysLiftGateAccessorial ? ['L', 'A'] : ['A']))
            ],

            "limitedAccess_notifyDelivery" => [
                "enable" => $offerLimitedAccessOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, limited access, and notify before delivery" : "with limited access and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | A | N)" : "(A | N)",
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'A', 'N'] :
                    ($addressResidential ? ['R', 'A', 'N'] :
                        ($alwaysLiftGateAccessorial ? ['L', 'A', 'N'] : ['A', 'N']))
            ],

            "notifyDelivery" => [
                "enable" => $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential and notify before delivery" : "with notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | N)" : "(N)",
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['R', 'L', 'A', 'N'] :
                    ($addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'N'] :
                        ($addressResidential && $alwaysLimitedAccess ? ['R', 'A', 'N'] :
                            ($alwaysLiftGateAccessorial && $alwaysLimitedAccess ? ['L', 'A', 'N'] :
                                ($addressResidential ? ['R', 'N'] :
                                    ($alwaysLimitedAccess ? ['A', 'N'] :
                                        ($alwaysLiftGateAccessorial ? ['L', 'N'] : ['N'])))
                            )))
            ],

            "liftgate_inside_limitedAccess" => [
                "enable" => $liftGateAsAnOffer && $insideDeliveryAsOption && $offerLimitedAccessOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate, inside, and limited access delivery" : "with lift gate, inside, and limited access delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | I | A)" : "(L | I | A)",
                'accessorial' => $addressResidential ? ['R', 'L', 'I', 'A'] : ['L', 'I', 'A']
            ],

            "liftgate_inside_notifyDelivery" => [
                "enable" => $liftGateAsAnOffer && $insideDeliveryAsOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate, inside, and notify before delivery" : "with lift gate, inside, and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | I | N)" : "(L | I | N)",
                'accessorial' => $addressResidential && $alwaysLimitedAccess ? ['R', 'L', 'I', 'A', 'N'] :
                    ($alwaysLimitedAccess ? ['L', 'I', 'A', 'N'] : ($addressResidential ? ['R', 'L', 'I', 'N'] : ['L', 'I', 'N']))
            ],

            "liftgate_limitedAccess_notifyDelivery" => [
                "enable" => $liftGateAsAnOffer && $offerLimitedAccessOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate, limited access, and notify before delivery" : "with lift gate, limited access, and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | A | N)" : "(L | A | N)",
                'accessorial' => $addressResidential ? ['R', 'L', 'A', 'N'] : ['L', 'A', 'N']

            ],

            "inside_limitedAccess_notifyDelivery" => [
                "enable" => $insideDeliveryAsOption && $offerLimitedAccessOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, inside, limited access, and notify before delivery" : "with inside, limited access, and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | I | A | N)" : "(I | A | N)",
                'accessorial' => $addressResidential && $alwaysLiftGateAccessorial ? ['R', 'L', 'I', 'A', 'N'] :
                    ($alwaysLiftGateAccessorial ? ['L', 'I', 'A', 'N'] : ($addressResidential ? ['R', 'I', 'A', 'N'] : ['I', 'A', 'N']))

            ],

            "liftgate_inside_limitedAccess_notifyDelivery" => [
                "enable" => $liftGateAsAnOffer && $insideDeliveryAsOption && $offerLimitedAccessOption && $notifyDeliveryAsOption,
                "description" => $autoDetectAddressResidential ? "with residential, lift gate, inside, limited access, and notify before delivery" : "with lift gate, inside, limited access, and notify before delivery",
                "label_concat" => $autoDetectAddressResidential ? "(R | L | I | A | N)" : "(L | I | A | N)",
                'accessorial' => $addressResidential ? ['R', 'L', 'I', 'A', 'N'] : ['L', 'I', 'A', 'N']
            ]

        ];


    }

    /**
     * @param $objectData
     * @return array|false[]
     */
    public function getAccessorialVariables($objectData): array
    {
        $addressResidential = $objectData['isResidential'] ?? false;
        $autoDetectAddressResidential = $objectData['isAutoResidential'] ?? false;

        $alwaysLiftGateDelivery = $objectData['isAlwaysLfg'] ?? false;
        $offerLiftGateDeliveryOption = $objectData['lfgAsOptionEnable'] ?? false;
        $offerLiftGateDeliveryOnResidential = $objectData['isLfgResidential'] ?? false;

        $insideDeliveryAsOption = $objectData['insideDeliveryAsOption'] ?? false;

        $offerLimitedAccessOption = $objectData['limitedAccessAsOption'] ?? false;
        $alwaysLimitedAccess = $objectData['alwaysLimitedAccess'] ?? false;
        $limitedAccessFee = $objectData['limitedAccessFee'] ?? 0;

        //TODO:Will set when we add notify delivery as option
        $notifyDeliveryAsOption = false;

        return [$addressResidential, $autoDetectAddressResidential,
            $offerLiftGateDeliveryOption, $alwaysLiftGateDelivery, $offerLiftGateDeliveryOnResidential,
            $insideDeliveryAsOption, $offerLimitedAccessOption, $alwaysLimitedAccess, $limitedAccessFee,
            $notifyDeliveryAsOption
        ];
    }

    /**
     * @param $objectData
     * @param $price
     * @param $accessorials
     * @return int|string
     */
    public function getCombinationPrice($objectData, $price, $accessorials)
    {
        $priceProps = [
            'R' => 'residentialFee',
            'L' => 'liftGateFee',
            'I' => 'insideDeliveryFee',
            'A' => 'limitedAccessFee',
            'N' => 'notifyBDFee',
        ];

        foreach ($accessorials as $accessorial) {
            $accessorialPrice = $objectData[$priceProps[$accessorial]] ?? 0;
            $price += $accessorialPrice;
        }

        return $price;

    }

    /**
     * @param $combinationOfRates
     * @param $numberOfOptions
     * @return array
     */
    public function getNumberOfCheapest($combinationOfRates, $numberOfOptions = 1): array
    {
        $cheapestRates = [];
        foreach ($combinationOfRates as $combinationKey => $rates) {
            $collection = collect($rates);
            $sorted = $collection->sortBy('total_price');
            $cheapestRates[$combinationKey] = $sorted->take($numberOfOptions)->values()->all();
        }
        return $cheapestRates;
    }

    /**
     * @param $abfFreightRates
     * @return array
     */
    public function setIterableRatesResponse($abfFreightRates): array
    {
        if (is_array($abfFreightRates)) {
            $ratesResponse = $abfFreightRates;
        } else {
            $ratesResponse[] = $abfFreightRates;
        }
        return $ratesResponse;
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
     * @param $groups
     * @return array
     */
    public function sumServiceRatesForMultiSHip($groups, $currency = "USD"): array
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
            $multiResp[] = $this->getMultiRateArray($multiLabel . " " . $suffix, $sumOfRates, $description, $accessorials, $ordWidgetDetails, $currency);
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

}
