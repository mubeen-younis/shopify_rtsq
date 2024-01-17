<?php

namespace App\CustomClasses\ShippingRule;

use App\Constants\Constant;
use App\Models\ShippingRule;

class ApplyShippingRule
{

    public $shippingRulesByType;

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


        // Implementing override rates
        $ratesResponse = array_values($ratesResponse);
        $isMulti = $ratesResponse[0]['is_multi_shipment'] ?? false;
        $overrideRates = !empty($this->shippingRulesByType['overriderates']['shipment']) ? array_values($this->shippingRulesByType['overriderates']['shipment']) : [];


        if (!$isMulti && !empty($overrideRates[0])) {
            $ratesResponse = array_merge($ratesResponse, $overrideRates[0]);
        }


        $suppressRates = !empty($this->shippingRulesByType['suppressRates']['shipment']) ? array_values($this->shippingRulesByType['suppressRates']['shipment']) : [];

        if (!$isMulti && !empty($suppressRates[0]) && !empty($overrideRates[0])) {
            $ratesResponse = $overrideRates[0];
        }


        return $ratesResponse;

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


    public function applyBothSide()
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


            // Implementing override rates
            $ratesResponse = array_values($ratesResponse);
            $isMulti = $ratesResponse[0]['is_multi_shipment'] ?? false;
            $overrideRates = !empty($this->shippingRulesByType['overriderates']['shipment']) ? array_values($this->shippingRulesByType['overriderates']['shipment']) : [];


            if (!$isMulti && !empty($overrideRates[0])) {
                $ratesResponse = array_merge($ratesResponse, $overrideRates[0]);
            }


            $suppressRates = !empty($this->shippingRulesByType['suppressRates']['shipment']) ? array_values($this->shippingRulesByType['suppressRates']['shipment']) : [];

            if (!$isMulti && !empty($suppressRates[0]) && !empty($overrideRates[0])) {
                $ratesResponse = $overrideRates[0];
            }


            return $ratesResponse;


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


    public function applyCheapestRules($ratesResponse)
    {
        $ltlSmallExist = ShippingRule::where([
            'rule_type' => Constant::CHEAPEST_RULE_TYPE,
            'apply_to' => Constant::CHEAPEST_APPLY_TO_BOTH,
            'available' => 1,
        ])->exists();

        if (!$ltlSmallExist) {
            $smallExist = ShippingRule::where([
                'rule_type' => Constant::CHEAPEST_RULE_TYPE,
                'apply_to' => Constant::CHEAPEST_APPLY_TO_PARCEL,
                'available' => 1,
            ])->exists();

            $ltlExist = ShippingRule::where([
                'rule_type' => Constant::CHEAPEST_RULE_TYPE,
                'apply_to' => Constant::CHEAPEST_APPLY_TO_LTL,
                'available' => 1,
            ])->exists();

            if ($smallExist && $ltlExist) {
                $ltlSmallExist = true;
            }

        } else {
            $smallExist = true;
            $ltlExist = true;
        }





        dd(111, $ratesResponse);
    }
}
