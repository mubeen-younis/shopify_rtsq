<?php

namespace App\CustomClasses\ShippingRule;

use App\Constants\Constant;
use App\Models\InstalledProviders;
use App\Models\ShippingRule;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ApplyShippingRule
{

    public $shippingRulesByType;

    public $cheapestNormalIndex = "R";

    public function __construct($shippingRulesByType = [])
    {
        $this->shippingRulesByType = $shippingRulesByType;
    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyShipmentLevelRules($ratesResponse)
    {
        // Applying surcharge
        if (!empty($this->shippingRulesByType['surcharge']['shipment'])) {
            foreach ($ratesResponse as $key => $rate) {
                $surchargeOverallPrice = 0;
                if (!empty($rate['order_widget_details'])) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $surchargePriceArr = $this->shippingRulesByType['surcharge']['shipment'][$locID] ?? [];
                        if (blank($surchargePriceArr)) {
                            continue;
                        }

                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $surchargePrice = ShippingRule::getSurchargeOrDiscPriceFromArr($totalPrice, $surchargePriceArr);


                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice + $surchargePrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['surcharge_price'] = $surchargePrice;

                        $surchargeOverallPrice += $surchargePrice;

                    }
                }

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] + $surchargeOverallPrice;

            }
        }


        // Applying Shipment level discount
        if (!empty($this->shippingRulesByType['discount']['shipment'])) {

            foreach ($ratesResponse as $key => $rate) {
                $discountOverallPrice = 0;

                if (!empty($rate['order_widget_details'])) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {
                        $discountPriceArr = $this->shippingRulesByType['discount']['shipment'][$locID] ?? null;
                        if (blank($discountPriceArr)) {
                            continue;
                        }
                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $discountPrice = ShippingRule::getSurchargeOrDiscPriceFromArr($totalPrice, $discountPriceArr);

                        $price = $totalPrice - $discountPrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $price < 0 ? 0 : $price;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['discount_price'] = $discountPrice;

                        $discountOverallPrice += $discountPrice;

                    }

                }
                $price = $ratesResponse[$key]['total_price'] - $discountOverallPrice;
                $ratesResponse[$key]['total_price'] = $price;

                if ($price < 0) {
                    unset($ratesResponse[$key]);
                }


            }
        }

        return $this->applyOverrideRulesIfApplied($ratesResponse);

    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyCartLevelRules($ratesResponse)
    {

        //Applying cart level surcharge
        if (!empty($this->shippingRulesByType['surcharge']['cart']) && $this->shippingRulesByType['surcharge']['cart'] > 0) {

            $surchargePriceArr = $this->shippingRulesByType['surcharge']['cart'];

            foreach ($ratesResponse as $key => $rate) {

                $surchargePrice = ShippingRule::getSurchargeOrDiscPriceFromArr($ratesResponse[$key]['total_price'], $surchargePriceArr);

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] + $surchargePrice;

                if (!$rate['is_multi_shipment']) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice + $surchargePrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['surcharge_price'] = $surchargePrice;

                    }
                }


            }


        }


        // Applying Cart level discount
        if (!empty($this->shippingRulesByType['discount']['cart']) && $this->shippingRulesByType['discount']['cart'] > 0) {

            $discountPriceArr = $this->shippingRulesByType['discount']['cart'];

            foreach ($ratesResponse as $key => $rate) {
                $discountPrice = ShippingRule::getSurchargeOrDiscPriceFromArr($ratesResponse[$key]['total_price'], $discountPriceArr);

                $ratesResponse[$key]['total_price'] = $ratesResponse[$key]['total_price'] - $discountPrice;

                if ($ratesResponse[$key]['total_price'] < 0) {
                    unset($ratesResponse[$key]);
                    continue;
                }

                if (!$rate['is_multi_shipment']) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $totalPrice = $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] ?? 0;

                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['total_price'] = $totalPrice - $discountPrice;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['discount_price'] = $discountPrice;

                    }
                }


            }


        }


        // Implementing override rates

        if (!empty($this->shippingRulesByType['overriderates']['cart'])) {
            $ratesResponse = array_merge($ratesResponse, $this->shippingRulesByType['overriderates']['cart']);
        }

        if (!empty($this->shippingRulesByType['suppressRates']['cart']) && !empty($this->shippingRulesByType['overriderates']['cart'])) {
            $ratesResponse = $this->shippingRulesByType['overriderates']['cart'];
        }


        return $ratesResponse;

    }


    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applyCheapestRules($ratesResponse, $storeID)
    {
        Log::info('Rates response before combination  ' . jsonEncode($ratesResponse));
        if (InstalledProviders::getStoreInsProvCount($storeID) < Constant::MIN_REQUIRE_FOR_CHEAPEST) {
            return $ratesResponse;
        }

        //if there is rule of LTL and parcel providers
        $ltlSmallExist = ShippingRule::where([
            'rule_type' => Constant::CHEAPEST_RULE_TYPE,
            'apply_to' => Constant::CHEAPEST_APPLY_TO_BOTH,
            'available' => 1,
            'store_id' => $storeID
        ])->exists();
        Log::info('LTL Small Rule Exist ' . jsonEncode($ltlSmallExist));

        if (!$ltlSmallExist) {
            //if there is  rule for Cheapest Small
            $smallExist = ShippingRule::where([
                'rule_type' => Constant::CHEAPEST_RULE_TYPE,
                'apply_to' => Constant::CHEAPEST_APPLY_TO_PARCEL,
                'available' => 1,
                'store_id' => $storeID
            ])->exists();

            //if there is  rule for cheapest Ltl and Cheapest Small
            $ltlExist = ShippingRule::where([
                'rule_type' => Constant::CHEAPEST_RULE_TYPE,
                'apply_to' => Constant::CHEAPEST_APPLY_TO_LTL,
                'available' => 1,
                'store_id' => $storeID
            ])->exists();

            //Setting $ltlSmallExist to true if there is individual rule for cheapest Ltl and Cheapest Small
            if ($smallExist && $ltlExist) {
                $ltlSmallExist = true;
            }

        } else {
            $smallExist = true;
            $ltlExist = true;
        }

        if ($ltlSmallExist || $smallExist) {
            $ratesResponse = $this->getCheapestParcelRates($ratesResponse);
        }

        if ($ltlSmallExist || $ltlExist) {
            $ratesResponse = $this->getCheapestLTLRates($ratesResponse);
        }

        //Rule for cheapest between parcel and ltl
        $cheapestParcelOrLTL = ShippingRule::where([
            'rule_type' => Constant::CHEAPEST_RULE_TYPE,
            'apply_to' => Constant::CHEAPEST_PARCEL_OR_LTL,
            'available' => 1,
            'store_id' => $storeID
        ])->exists();

        if ($cheapestParcelOrLTL) {
            $ratesResponse = $this->getCheapestParcelOrLTLRates($ratesResponse);
        }

        return $ratesResponse;

    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function getCheapestParcelRates($ratesResponse)
    {
        try {
            $type = "small";
            $collectionOfRates = $this->makeCollection($ratesResponse);

            $otherRates = $collectionOfRates->where('shipment_type', '!=', $type)->all();
            $parcelRates = $collectionOfRates->where('shipment_type', $type)->all();

            if (blank($parcelRates)) {
                return $ratesResponse;
            }


            $parcelRates = $this->makeCollection($parcelRates);
            $cheapestRate = $parcelRates->where('total_price', $parcelRates->min('total_price'))->all();

            if (blank($cheapestRate)) {
                return $ratesResponse;
            }

            return array_merge($cheapestRate, $otherRates);

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling cheapest Small rates ' . jsonEncode(getExceptionLogArr($exception)));

            return $ratesResponse;
        }

    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function getCheapestLTLRates($ratesResponse, $mergeOther = true)
    {
        try {
            $type = "ltl";
            $collectionOfRates = $this->makeCollection($ratesResponse);
            $otherRates = $collectionOfRates->where('shipment_type', '!=', $type)->all();

            $cheapestLTLRates = $collectionOfRates->where('shipment_type', $type)->all();

            if (blank($cheapestLTLRates)) {
                return $ratesResponse;
            }

            $cheapestCombinationRates = $this->getCheapestLtlCombinations($cheapestLTLRates);

            if (blank($cheapestCombinationRates)) {
                return $ratesResponse;
            }

            if ($mergeOther) {
                return array_merge($cheapestCombinationRates, $otherRates);
            } else {
                return $cheapestCombinationRates;
            }


        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling cheapest LTL rates ' . jsonEncode(getExceptionLogArr($exception)));
            return $ratesResponse;
        }
    }

    /**
     * Returns the cheapest parcel or ltl rate combination
     * @param $ratesResponse
     * @return mixed
     */
    public function getCheapestParcelOrLTLRates($ratesResponse)
    {
        try {
            $parcelType = "small";
            $ltlType = "ltl";

            $collectionOfRates = $this->makeCollection($ratesResponse);

            $ltlRates = $collectionOfRates->where('shipment_type', $ltlType)->all();
            $parcelRates = $collectionOfRates->where('shipment_type', $parcelType)->all();

            if (empty($parcelRates) && empty($ltlRates)) {
                return $ratesResponse;
            }

            if (empty($parcelRates)) {
                return $this->getCheapestLTLRates($ratesResponse);
            }

            if (empty($ltlRates)) {
                return $this->getCheapestParcelRates($ratesResponse);
            }
            Log::info('parcel rate ' . jsonEncode($parcelRates));
            Log::info('LTL rate ' . jsonEncode($ltlRates));

            $parcelRates = $this->makeCollection($parcelRates);
            $cheapestParcelRate = $parcelRates->where('total_price', $parcelRates->min('total_price'))->first();

            $ltlRates = $this->makeCollection($ltlRates);
            $cheapestLTLRate = $parcelRates->where('total_price', $ltlRates->min('total_price'))->first();
            Log::info('Cheapest parcel rate ' . jsonEncode($cheapestParcelRate));
            Log::info('Cheapest LTL rate ' . jsonEncode($cheapestLTLRate));
            // Compare the two and select the cheapest one
            if ($cheapestParcelRate['total_price'] <= $cheapestLTLRate['total_price']) {
                $cheapestOfParcelOrLTL[] = $cheapestParcelRate;
                return $cheapestOfParcelOrLTL;
            } else {
                return $this->getCheapestLTLRates($ratesResponse, false);
            }

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling cheapest Small rates ' . jsonEncode(getExceptionLogArr($exception)));

            return $ratesResponse;
        }

    }

    /**
     * @param $cheapestLTLRates
     * @return array
     */
    public function getCheapestLtlCombinations($cheapestLTLRates): array
    {
        $combinationRates = [];
        foreach ($cheapestLTLRates as $cheapestLTLRate) {
            if (!empty($cheapestLTLRate['accessorials']) && is_array($cheapestLTLRate['accessorials'])) {
                $accessorialString = $this->getAccessorialString($cheapestLTLRate);
                $combinationRates[$accessorialString][] = $cheapestLTLRate;
            } else {
                $combinationRates[$this->cheapestNormalIndex][] = $cheapestLTLRate;
            }

        }


        if (blank($cheapestLTLRates)) {
            return [];
        }

        $cheapestCombinedRates = [];
        foreach ($combinationRates as $combinationRate) {

            $collectionOfCombinationRate = $this->makeCollection($combinationRate);
            $cheapestCombinedRates[] = $collectionOfCombinationRate->where('total_price', $collectionOfCombinationRate->min('total_price'))->first();

        }

        return array_values($cheapestCombinedRates);

    }


    /**
     * @param $rates
     * @return string
     */
    public function getAccessorialString($ratesResponse): string
    {
        try {
            if (isset($ratesResponse['suffix'])) {
                $string = $ratesResponse['suffix'];
                if (empty($string)) {
                    return $this->cheapestNormalIndex;
                }
                /*We have added that block of code to filter them by there suffixes
                Which was one of the partify customer bug*/
                // Use Str helper to clean and split the string
                $rates = Str::of($string)
                    ->replaceMatches('/^\s*\(\s*/', '') // Remove leading parenthesis and spaces
                    ->replaceMatches('/\s*\)\s*$/', '') // Remove trailing parenthesis and spaces
                    ->split('/\s*\|\s*/') // Split by pipe, allowing for spaces
                    ->map(function ($rate) {
                        return trim($rate);
                    }) // Trim each rate
                    ->sort() // Sort the rates
                    ->values(); // Reset the keys

                // Join the rates or return "$this->cheapestNormalIndex" if empty
                return $rates->isEmpty() ? $this->cheapestNormalIndex : $rates->implode('');

            } else {
                $rates = $ratesResponse['accessorials'];
                sort($rates);
                return !empty($rates) ? implode('', $rates) : $this->cheapestNormalIndex;

            }
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling accessories string for cheapest rates' . jsonEncode(getExceptionLogArr($exception)));
            return $this->cheapestNormalIndex;
        }
    }


    /**
     * @param $ratesResponse
     * @return Collection
     */
    public function makeCollection($ratesResponse): Collection
    {
        return collect($ratesResponse);

    }

    /**
     * @param $ratesResponse
     * @return array|mixed
     */
    public function applyOverrideRulesIfApplied($ratesResponse)
    {
        //  Implementing override rates
        $indexedRatesResponse = array_values($ratesResponse);
        $isMulti = $indexedRatesResponse[0]['is_multi_shipment'] ?? false;

        if ($isMulti) {
            $ratesResponse = $this->applyMultiShipmentOverride($ratesResponse);
        } else {
            $ratesResponse = $this->applySingleShipmentOverride($ratesResponse);
        }

        return $ratesResponse;

    }

    /**
     * @param $ratesResponse
     * @return mixed
     */
    public function applySingleShipmentOverride($ratesResponse)
    {
        $overrideRates = !empty($this->shippingRulesByType['overriderates']['shipment']) ? array_values($this->shippingRulesByType['overriderates']['shipment']) : [];

        if (!empty($overrideRates[0])) {
            $ratesResponse = array_merge($ratesResponse, $overrideRates[0]);
        }

        $suppressRates = !empty($this->shippingRulesByType['suppressRates']['shipment']) ? array_values($this->shippingRulesByType['suppressRates']['shipment']) : [];

        if (!empty($suppressRates[0]) && !empty($overrideRates[0])) {
            $ratesResponse = $overrideRates[0];
        }

        return $ratesResponse;
    }

    /**
     * @param $ratesResponse
     * @return array|mixed
     */
    public function applyMultiShipmentOverride($ratesResponse)
    {
        try {
            $shippingRulesByType = $this->shippingRulesByType['overriderates']['shipment'] ?? [];
            if (empty($shippingRulesByType)) {
                return $ratesResponse;
            }

            foreach ($ratesResponse as $key => $rate) {
                $overridePrice = 0;

                if (!empty($rate['order_widget_details'])) {

                    foreach ($rate['order_widget_details'] as $locID => $orderWidgetDetail) {

                        $overRideRatesArr = $shippingRulesByType[$locID] ?? [];

                        if (blank($overRideRatesArr)) {
                            $price = $orderWidgetDetail['service']['total_price'] ?? 0;
                            $overridePrice = $overridePrice + $price;
                            continue;
                        }

                        //Getting the first override rule
                        $overRideRatesArr = collect($overRideRatesArr);
                        $overRideRatesArr = $overRideRatesArr->where('total_price', $overRideRatesArr->min('total_price'))->first();
                        $providerID = $orderWidgetDetail['service']['provider_id'] ?? "";
                        $price = $overRideRatesArr['total_price'] ?? 0;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service'] = $overRideRatesArr;
                        $ratesResponse[$key]['order_widget_details'][$locID]['service']['provider_id'] = $providerID;
                        $overridePrice += $price;
                    }

                }

                if ($overridePrice < 0) {
                    $overridePrice = 0;
                }

                $ratesResponse[$key]['total_price'] = $overridePrice;

            }

            return $ratesResponse;

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling multishipment override rates ' . jsonEncode(getExceptionLogArr($exception)));
            return $ratesResponse;

        }


    }


}


