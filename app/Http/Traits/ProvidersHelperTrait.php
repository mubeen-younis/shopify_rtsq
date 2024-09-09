<?php

namespace App\Http\Traits;

use App\Constants\Constant;
use App\Http\Controllers\SettingsController;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use App\Models\Locations;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
trait ProvidersHelperTrait
{

    public static function addQuoteIDInCheckoutOpt($serviceArr, $quoteID)
    {
        try {
            Log::info('Acc combination array ' . jsonEncode($serviceArr));
            $serviceArr['quote_id'] = $quoteID;
            return $serviceArr;
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception Acc combination array ' . jsonEncode(getExceptionLogArr($exception)));
            return $serviceArr;
        }

    }

    public static function groupResponseByProvider($curlResponse)
    {
        $groupedResponse = [];
        foreach ($curlResponse as $provWithZip => $response) {
            $provWithZip = explode('-', $provWithZip);
            // $provWithZip[0]= Provider Name
            // $provWithZip[1]= Provider Id
            // $provWithZip[2]= Zip Code
            $provWithId = $provWithZip[0] . '-' . $provWithZip[1];
            // [Fedex-1][32550]
            /*
             * As Fedex SMall COntains response with types e.g 'normal,smart_post'*/
            if ($provWithZip[0] == "FedexSmall") {
                // [$provWithZip[3]]=type e.g normal,smart_post
                $groupedResponse[$provWithId][$provWithZip[2]][$provWithZip[3]] = $response;
            } else {
                $groupedResponse[$provWithId][$provWithZip[2]] = $response;

            }
        }
        return $groupedResponse;
    }

    public static function addBoxFeeInQuote($quoteResp, $packaging, $locId, $rateType)
    {
        return $quoteResp;
    }

    /**
     * @param $items
     * @return string
     */
    public static function addProductLevelMarkup($items)
    {
        try {

            $markupValue = 0;

            foreach ($items as $item) {
                $itemMarkup = $item['markup'] ?? "";
                $quantity = $item['quantity'] ?? "";
                $price = $item['price'] ?? "";

                if (blank($itemMarkup) || $price <= 0) {
                    continue;
                }

                $markupValue += ($quantity * self::calculateMarkup($price, $itemMarkup));

            }

            return numberFormat($markupValue);

        } catch (\Exception $exception) {
            return 0;
        }


    }

    /**
     * @param $price
     * @param $itemMarkup
     * @return float|int|string
     */
    public static function calculateMarkup($price, $itemMarkup)
    {
        try {
            $price = (float)self::getFloatPrice($price);

            if (strrchr($itemMarkup, "%")) {

                $negative = (bool)strrchr($itemMarkup, "-");
                $prcnt = (float)str_replace("-", "", $itemMarkup);
                $handelFeeAmt = (float)$price / 100 * $prcnt;
                $markupValue = (float)$negative ? "-" . $handelFeeAmt : $handelFeeAmt;

            } else {
                $markupValue = (float)$itemMarkup;
            }

            return numberFormat($markupValue);
        } catch (\Exception $exception) {
            return 0;
        }


    }

    public static function getFloatPrice($priceStr)
    {
        $search = '$';
        $replace = '';
        $count = 0;
        return str_replace($search, $replace, $priceStr, $count);
    }

    public static function addProviderIndexInServices(
        $providerId,
        $rates,
        $shipmentType = 'ltl',
        $multiShipment = false
    )
    {
        foreach ($rates as $key => $rate) {
            $rates[$key]['provider_id'] = $providerId;
            $rates[$key]['shipment_type'] = $shipmentType;
            $rates[$key]['is_multi_shipment'] = $multiShipment;
        }
        data_fill($rates, '*.order_widget_details.*.service.provider_id', $providerId);
        return $rates;
    }

    /**
     * @param $endpoint
     * @param $request
     * @param $headers
     * @param $additonalData
     * @return array
     */
    public static function getRequestArray($endpoint, $request, $headers)
    {
        $request['request_from_rtsq'] = true;
        return [
            'endpoint' => $endpoint,
            'request' => http_build_query($request), 'headers' => $headers
        ];
    }

    public static function getOriginFromLocId($locId)
    {
        $locId = preg_replace("/[^0-9]/", "", $locId);
        $locationDet = Locations::where('id', $locId)->first();
        return [
            'city' => $locationDet->city,
            'state' => $locationDet->state,
            'postal_code' => $locationDet->zip_code,
            'country' => $locationDet->country,
            'street_address' => $locationDet->address ?? "",
            'nickname' => $locationDet->nickname ?? "",
        ];
    }

    public static function convertAmountToCents($ratesResponse)
    {
        foreach ($ratesResponse as $key => $value) {
            $amount = $value['total_price'] * 100;
            $ratesResponse[$key]['total_price'] = numberFormat($amount);
        }
        return $ratesResponse;
    }

    public static function getOriginAndItemsFromLocId($locId, $originWithItems)
    {
        $items = $originWithItems[$locId]['items'];
        $origin = $originWithItems[$locId]['location_info'];
        $origin = collect($origin)->only([
            'city', 'state', 'zip_code', 'country', 'is_hazardous', 'product_markup', 'shopify_location', 'nickname'
        ])->toArray();
        return ['origin' => $origin, 'items' => $items];
    }

    /**
     * @param $quoteSettings
     * @param $date
     * @param $days
     * @return string
     */
    public static function getDeliveryEstimateString($quoteSettings, $date, $days, $showTime = true): string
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
            $estimatedDateFormat = $showTime ? 'm-d-Y h:i A' : 'm-d-Y';
            $deliveryEstimates = "";
            if (isset($quoteSettings['delivery_estimate_options']) && $quoteSettings['delivery_estimate_options'] == 2) {
                $deliveryEstimates = !blank($days) ? " (" . Constant::DELIVERY_DAYS_LABEL . " " . $days . ")" : "";
            } elseif (isset($quoteSettings['delivery_estimate_options']) && $quoteSettings['delivery_estimate_options'] == 3) {
                $deliveryEstimates = !blank($date) ? " (" . Constant::DELIVERY_DATE_LABEL . " " . date($estimatedDateFormat,
                        strtotime($date)) . ")" : "";
            }

            return $deliveryEstimates;
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on compiling delivery estimates ' . jsonEncode(getExceptionLogArr($exception)));
            return "";
        }

    }

    /**
     * @param $itemsDetail
     * @return int|mixed
     */
    public static function getProductLevelOffsetDays($itemsDetail)
    {
        $offsetDays = 0;
        foreach ($itemsDetail as $itemDetail) {
            if (empty($itemDetail['offset_days'])) {
                continue;
            }
            $offsetDays = max($itemDetail['offset_days'], $offsetDays);
        }
        return $offsetDays;
    }

    /**
     * @param $cutOffDetails
     * @param $productLevelOffsetDays
     * @return mixed
     */
    public static function shipmentOffsetDays($cutOffDetails, $productLevelOffsetDays, $settings = [])
    {
        if (!empty($cutOffDetails) && $productLevelOffsetDays > 0) {
            $cutOffDetails['modifyShipmentDateTime'] = isset($settings['delivery_estimate_options']) && $settings['delivery_estimate_options'] != "1";
            $cutOffDetails['shipmentOffsetDays'] = $productLevelOffsetDays;
        }
        return $cutOffDetails;
    }

    /**
     * @param $settings
     * @param $storeDateTime
     * @return array
     */
    public static function getShipDateTime($settings, $storeDateTime): array
    {
        $cutOffTime = !empty($settings['order_cut_off_time']) ? $settings['order_cut_off_time'] : '';
        $fulfillmentOffsetDays = $settings['fulfillment_offset_days'] ?? null;

        $deliveryEstimatesEnabled = isset($settings['delivery_estimate_options']) && $settings['delivery_estimate_options'] != "1";
        $allWeekDaysNotSelected = isset($settings['all_week_days_select']) && !$settings['all_week_days_select'];
        $modifyShipmentDateTime = !$deliveryEstimatesEnabled ? 0 :
            (!empty($fulfillmentOffsetDays) || !empty($cutOffTime) || $allWeekDaysNotSelected ? 1 : 0);

        return [
            'modifyShipmentDateTime' => $modifyShipmentDateTime,
            'OrderCutoffTime' => $cutOffTime,
            'shipmentOffsetDays' => $fulfillmentOffsetDays,
            'storeDateTime' => $storeDateTime
        ];


    }

    public static function removeUnwantedIndexFromRates($ratesResponse)
    {
        $filteredRates = [];
        foreach ($ratesResponse as $rates) {
            $filteredRates[] = collect($rates)->only([
                'service_name', 'service_code', 'total_price', 'currency', 'description'
            ])->toArray();
        }
        return $filteredRates;

    }

    public static function testRatesResponse()
    {
        $fedex1[0]['service_name'] = 'Fedex_p';
        $fedex1[0]['service_code'] = 'ON';
        $fedex1[0]['total_price'] = 900;
        $fedex1[0]['description'] = 'Test abc';
        $fedex1[0]['currency'] = 'USD';
        $fedex2[1]['service_name'] = 'Fedex_p2';
        $fedex2[1]['service_code'] = 'ON';
        $fedex2[1]['total_price'] = 780;
        $fedex2[1]['description'] = 'Test abc';
        $fedex2[1]['currency'] = 'USD';
        $cc['rates'] = array_merge($fedex1, $fedex2);
        return response()->json($cc);
    }

    public static function getProviderClassByInsProvId($installedProvId)
    {
        $provider = InstalledProviders::getRouteIdByInstProviderId($installedProvId);
        $providerClass = SettingsController::getProviderClass($provider);
        if (!class_exists($providerClass)) {
            Log::info('Class Not Found - Order Widget Request' . $providerClass);
            return null;
        }
        return $providerClass;
    }

    public static function getEnabledServices($serviceTypeArr)
    {
        if (blank($serviceTypeArr)) {
            return [];
        }
        $services = Arr::where($serviceTypeArr, function ($value, $key) {
            return $value == true;
        });
        return array_keys($services);

    }

    public static function getProviderConnectionSettings($installedProvId, $installedProviders)
    {
        $installedProvider = collect($installedProviders)->where('installed_provider_id', $installedProvId)->first();
        return jsonDecode($installedProvider['connection_settings'], true);
    }

    public static function providersCurl($provRequestArray)
    {
        $chs = [];
        // create array for responses
        $responses = [];
        // init curl multi handle
        $mh = curl_multi_init();
        // create running flag
        $running = null;
        // cycle through requests and set up
        foreach ($provRequestArray as $provName => $provider) {
            $provNameWithoutProvId = explode('-', $provName);
            foreach ($provider as $key => $request) {
                /*
                 * Customization done FOr Fedex SMall as Fedex Contains Services with types
                 * Which needs an extra layer of loop to get types and there request data*/
                if ($provNameWithoutProvId[0] == "FedexSmall") {
                    foreach ($request as $type => $req) {
                        // $key = $provName . '-' . $key . '-' . $type;
                        $requestKey = $provName . '-' . $key . '-' . $type;
                        $requestData = $req['request'];
                        $header = $req['headers'];
                        $hittingUrl = $req['endpoint'];
                        $chs[$requestKey] = curl_init();
                        curl_setopt($chs[$requestKey], CURLOPT_URL, $hittingUrl);
                        curl_setopt($chs[$requestKey], CURLOPT_POST, 1);
                        curl_setopt($chs[$requestKey], CURLOPT_POSTFIELDS, $requestData);

                        curl_setopt($chs[$requestKey], CURLOPT_RETURNTRANSFER, 1);
                        curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYPEER, false);
                        curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYHOST, 0);
                        curl_setopt($chs[$requestKey], CURLOPT_HTTPHEADER, $header);

                        curl_multi_add_handle($mh, $chs[$requestKey]);
                    }
                    /*
                     * Else Condition if For All Other Carriers*/
                } else {
                    $requestKey = $provName . '-' . $key;
                    $requestData = $request['request'];
                    $header = $request['headers'];
                    $hittingUrl = $request['endpoint'];
                    // init individual curl handle
                    $chs[$requestKey] = curl_init();
                    // set url
                    curl_setopt($chs[$requestKey], CURLOPT_URL, $hittingUrl);
                    // check for post data and handle if present
                    curl_setopt($chs[$requestKey], CURLOPT_POST, 1);
                    curl_setopt($chs[$requestKey], CURLOPT_POSTFIELDS, $requestData);

                    curl_setopt($chs[$requestKey], CURLOPT_RETURNTRANSFER, 1);
                    curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYPEER, false);
                    curl_setopt($chs[$requestKey], CURLOPT_SSL_VERIFYHOST, 0);
                    curl_setopt($chs[$requestKey], CURLOPT_HTTPHEADER, $header);
                    curl_multi_add_handle($mh, $chs[$requestKey]);
                }

            }
        }

        do {
            // execute curl requests
            curl_multi_exec($mh, $running);
        } while ($running > 0);

        // cycle through requests
        foreach ($chs as $requestKey => $ch) {
            $response = curl_multi_getcontent($ch);

            $info = curl_getinfo($ch);

            // Checking if smc3 token is expired earlier then 24 hours then firing request again for multi curl
            $responses[$requestKey] = $response;
            // close individual handle
            curl_multi_remove_handle($mh, $ch);
        }
        // close multi handle
        curl_multi_close($mh);

        return $responses;
    }

    public static function getGroupedUSPSBoxes($shopId): array
    {
        $uspsBoxes = optional(BoxSizes::getUspsSmallAvailableBoxes($shopId))->toArray() ?? [];
        if (blank($uspsBoxes)) {
            return [];
        }
        return self::groupUspsBoxesByTypes($uspsBoxes);

    }

    public static function groupUspsBoxesByTypes($uspsBoxes)
    {
        $uspsGroupedBoxes = [];
        foreach ($uspsBoxes as $uspsBox) {
            $boxCode = $uspsBox['box_code'];
            $boxId = $uspsBox['id'];
            if ($boxCode == "UPMB" || $boxCode == "UMEB" || $boxCode == "UFLAT") {
                $uspsGroupedBoxes[$uspsBox['box_code']][$boxId] = $uspsBox;
            } else {
                $uspsGroupedBoxes['customBoxes'][$boxId] = $uspsBox;
            }
        }
        return $uspsGroupedBoxes;
    }

    public static function setOriginIdsAndTypes($originAndTypes): array
    {
        $originAndTypesArr = [];
        foreach ($originAndTypes as $originId => $originAndType) {
            $originAndTypesArr[$originId] = $originAndType['is_ltl'] ? 'ltl' : 'small';
        }
        return $originAndTypesArr;
    }

    /**
     * @return array
     */
    public static function getProvidersCommonQuoteSettings()
    {
        return array(
            'delivery_estimate_options' => 2,
            'order_cut_off_time' => '',
            'fulfillment_offset_days' => '',
            'all_week_days_select' => true,
            'week_days' => [1, 2, 3, 4, 5],
        );
    }

    /**
     * @param $rates
     * @param $handlingFee
     * @return array
     */
    public function addProductMarkup3pl($rates, $productMarkup, $locId = null)
    {
        try {
            if ($productMarkup != 0) {

                foreach ($rates as $rateType => $serviceRates) {
                    foreach ($serviceRates as $key => $rate) {

                        $price = $rates[$rateType][$key]['total_price'] + ($productMarkup);

                        $rates[$rateType][$key]['total_price'] = $price;

                        if (!blank($locId)) {
                            $rates[$rateType][$key]['order_widget_details'][$locId]['service']['total_price'] = $price < 0 ? 0 : $price;
                        }

                    }
                }
            }

            return $rates;
        } catch (\Exception $exception) {
            Log::info('Exception on adding product markup in 3pl carrier ' . jsonEncode(getExceptionLogArr($exception)));
            return $rates;
        }

    }

    /**
     * @param $rates
     * @param $handlingFee
     * @return array
     */
    public function addHandlingAmount3pl($rates, $handlingFee, $locId = null)
    {
        try {
            foreach ($rates as $rateType => $serviceRates) {
                foreach ($serviceRates as $key => $rate) {

                    $price = $this->addHandlingFee($rate['total_price'], $handlingFee);
                    $rates[$rateType][$key]['total_price'] = $price < 0 ? 0 : $price;

                    if (!blank($locId)) {
                        $rates[$rateType][$key]['order_widget_details'][$locId]['service']['total_price'] = $price < 0 ? 0 : $price;
                    }

                    if ($price <= 0) {
                        $title = Constant::FREE_SHIPPING;
                        $rates[$rateType][$key]['service_name'] = $title;
                        if (!blank($locId)) {
                            $rates[$rateType][$key]['order_widget_details'][$locId]['service']['service_name'] = $title;
                        }
                    }

                }
            }

            return $rates;

        } catch (\Exception $exception) {
            Log::info('Exception on adding handling fee in 3pl carrier ' . jsonEncode(getExceptionLogArr($exception)));
            return $rates;
        }

    }

    /**
     * @param $price
     * @param $handlingFee
     * @return float
     */
    public function addHandlingFee($price, $handlingFee)
    {

        /*Added this condition after product level markup in case if price is negative
         and handling fee is also negative because it will increase more negativity
        */
        if ($price < 0 && strrchr($handlingFee, "-")) {
            return $price;
        }

        $percent = false;
        $negative = false;
        if ($handlingFee != '' && $handlingFee != 0) {
            $price = (float)self::getFloatPrice($price);
            if (strrchr($handlingFee, "%")) {
                $percent = true;
                $negative = (bool)strrchr($handlingFee, "-");
                $prcnt = (float)str_replace("-", "", $handlingFee);
                $handelFeeAmt = (float)$price / 100 * $prcnt;
                $handelFeeAmt = (float)$negative ? "-" . $handelFeeAmt : $handelFeeAmt;
            } else {
                $handelFeeAmt = (float)$handlingFee;
            }
            /* Added this condition due to a bug of php subtraction
            e.g adding 122.25  -122.25  giving an exponential number
            */
            if ($percent && $negative && (isset($prcnt) && $prcnt >= 100)) {
                $price = 0.00;
            } else {
                $price = $handelFeeAmt + $price;
            }
            return (float)$price;
        }

        return (float)$price;
    }

    /**
     * @param $price
     * @param $handlingFee
     * @return float
     */
    public function addMarkupFee($price, $handlingFee)
    {
        return $this->addHandlingFee($price, $handlingFee);
    }

    public function gracefulRound($val, $min = 2, $max = 4)
    {
        $result = round($val, $min);
        if ($result == 0 && $min < $max) {
            return $this->gracefulRound($val, ++$min, $max);
        } else {
            return $result;
        }
    }

    public function addHazardousFee($code, $price, $hazardous, $quoteSettings)
    {

        $shortCodes = array(
            'air' => array(
                14, 01, 13, 59, 02, 12, 'ups_2nd_day_air_am', 'ups_next_day_air_early_am', 'ups_next_day_air',
                'ups_next_day_air_saver', 'ups_2nd_day_air', 'ups_3_day_select', '1DA', '1DM',
                '1DP', '3DS', 'ND', 'ND4', 'ND5', 'SC', 'SC3', 'SC25', 'SND', 'SND5',
                'FDX_INTERNATIONAL_PRIORITY', 'FDX_INTERNATIONAL_ECONOMY', 'FDX_PRIORITY_OVERNIGHT',
                'FDX_STANDARD_OVERNIGHT', 'FDX_FEDEX_2_DAY_AM', 'FDX_FEDEX_2_DAY', 'FDX_FEDEX_EXPRESS_SAVER',
                'PUR_PurolatorExpress9AM', 'PUR_PurolatorExpress10:30AM', 'PUR_PurolatorExpress',
                'FEDEX_EXPRESS_SAVER', 'FEDEX_2_DAY_AM', 'FEDEX_2_DAY', 'STANDARD_OVERNIGHT',
                'PRIORITY_OVERNIGHT', 'FIRST_OVERNIGHT', 'INTERNATIONAL_FIRST', 'INTERNATIONAL_PRIORITY',
                'INTERNATIONAL_ECONOMY', 'PurolatorExpress', 'PurolatorExpressU.S.',
                'PurolatorExpressU.S.9AM', 'PurolatorExpressU.S.10:30AM',
                'PurolatorExpress10:30AM', 'PurolatorExpress9AM', 'PuroloatorExpressU.S.9AM',
                'PurolatorExpressInternational', 'PurolatorExpressInternational12:00',
                'first_overnight', 'standard_overnight', 'priority_overnight', '2_day_am', '2_day', 'express_saver',
                'international_first', 'international_priority_express', 'international_priority'
            )
        );
        $onlyQuoteGroundHazardous = $quoteSettings['hazardous_enabled'] ?? 0;
        $airHazardousFee = $quoteSettings['air_hazardous_material_fee'] ?? 0;
        $price = floatval($price);
        $groundHazardousFee = $quoteSettings['ground_hazardous_material_fee'] ?? 0;
        /*
         * If Hazardous is enabled
         * */
        if ($hazardous == 1 && $price != 0) {
            /*
             * If It is ground Service and customer defined hazardous fee
             * WIll add hazardous fee to service price
             * */
            if (!in_array($code, $shortCodes['air']) && $groundHazardousFee != 0) {
                $price = $price + $groundHazardousFee;
            }
            /*
             * If It is air service and only quote ground service for hazardous is disabled
             * */
            if ($onlyQuoteGroundHazardous != 1 && in_array($code,
                    $shortCodes['air']) && floatval($airHazardousFee) != 0) {
                $price = $price + $airHazardousFee;
            }
        }
        return $price;
    }

    public function importCustomerData(Request $request)
    {
        $productVariants = [];
        $data = DB::table('product_settings_shop')->where('user_id', $request->shop)->get();
        $data = $data->chunk(500);
        foreach ($data as $chunkKey => $productsChunk) {
            foreach ($productsChunk as $key => $product) {
                $filtArr['name'] = "";
                $filtArr['variant_id'] = $product->variant_id;
                $filtArr['source_product_id'] = $product->product_id;
                $filtArr['sku'] = $product->product_sku ?? null;
                $filtArr['nmfc'] = $product->nmfc ?? null;
                $filtArr['length'] = $product->product_length ?? null;
                $filtArr['width'] = $product->product_widht ?? null;
                $filtArr['height'] = $product->product_height ?? null;
                $filtArr['weight'] = $product->product_weight ?? null;
                $filtArr['quote_as_ltl'] = $product->freight_enable ?? 0;
                $filtArr['quote_as_parcel'] = $product->small_enable ?? 0;
                $filtArr['freight_class'] = $product->product_freight_class ?? null;
                $filtArr['dropship_enabled'] = $product->dropship_enable ?? 0;
                if (!empty($product->dropship_location) && $product->dropship_location != 0) {
                    $filtArr['dropship_location'] = $product->dropship_location ?? null;
                }
                $filtArr['hazardous_enabled'] = $product->hazardous_enable ?? 0;
                $filtArr['insurance'] = 0;
                $filtArr['store_id'] = 2;
                $filtArr['settings'] = jsonEncode([]);
                $productVariants[] = $filtArr;
            }
        }
        $noOfRowsAffected = DB::table('product_settings')->upsert($productVariants, 'variant_id');
        dd(123, $noOfRowsAffected);
    }
}
