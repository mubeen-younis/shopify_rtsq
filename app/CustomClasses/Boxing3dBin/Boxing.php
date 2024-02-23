<?php

namespace App\CustomClasses\Boxing3dBin;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Http\Traits\PackagingTrait;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\AddonTransactions;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class Boxing
{
    use PackagingTrait;

    public $originWithItems;
    public $packagingRequest;
    public $shopId;
    public $storeBoxes;
    public $finalBoxesForWs;
    public $storeAddonId;
    public $perTransactionCharge;
    public $oneRatePackagingEligible;
    public $canadaPostPackagingEligible;
    public $fedexBoxes;
    public $uspsActiveServices;
    public $canadaPostBoxes;
    public $otherSmallProviders;

    public $optimizationMode;


    public function __construct()
    {
        $this->originWithItems = [];
        $this->packagingRequest = [];
        $this->shopId = '';
        $this->storeBoxes = [];
        $this->finalBoxesForWs = [];
        $this->perTransactionCharge = '';
        $this->oneRatePackagingEligible = false;
        $this->canadaPostPackagingEligible = false;
        $this->fedexBoxes = [];
        $this->uspsPackagingEligible = false;
        $this->uspsBoxes = [];
        $this->uspsActiveServices = [];
        $this->canadaPostBoxes = [];
        $this->otherSmallProviders = false;
        $this->optimizationMode = Constant::DEF_PKGING_MODE;
    }


    /**
     * @param $objectData
     * @return array
     */
    public function getItemsPackaging($objectData)
    {
        $this->originWithItems = $objectData['originWithItems'];
        $this->storeAddonId = $objectData['installedAddons']['sbs']['id'];
        $this->perTransactionCharge = $objectData['installedAddons']['sbs']['usage_charge'];
        Log::info('Installed Addon Details ' . jsonEncode($objectData['installedAddons']));
        $this->optimizationMode = $objectData['installedAddons']['sbs']['opt_mode'] ?? $this->optimizationMode;
        $this->shopId = $objectData['shopId'];
        $this->setStoreBoxes();
        if (blank($this->storeBoxes)) {
            return ['error' => Constant::SEVERE_BOXING_ERROR, 'message' => 'No boxes are there for shop ID' . $this->shopId];
        }

        $installedProviders = optional(InstalledProviders::getStoreInstalledProvidersById($this->shopId))->toArray();
        $smallProviders = array_filter($installedProviders, function ($val) {
            return ($val['type'] == 1 && $val['slug'] != Constant::CANADA_POST_SMALL_NAME);
        }, ARRAY_FILTER_USE_BOTH);

        if (!blank($smallProviders) && count($smallProviders)) {
            $this->otherSmallProviders = true;
        }

        $this->setOneRateEligAndFedexBoxes();
        $this->setUspsPckgEligAndUspsBoxes();
        $this->setCanadaPostEligAndBoxes();
        $this->setPackagingRequest();

        Log::info('3dbin packaging request Before send ' . jsonEncode($this->packagingRequest));

        if (!blank($this->packagingRequest) && blank($this->finalBoxesForWs)) {
            // Checking if the request of boxing is already in DB and with the specified time frame
            $cachedFormattedResponse = $this->getCachedResponse($this->packagingRequest, $this->shopId, 1);
            if (!blank($cachedFormattedResponse)) {
                Log::info('Response comming from cache ' . jsonEncode($this->finalBoxesForWs));
                return $cachedFormattedResponse;
            }
        }

        $this->getAndSet3dBinResponse();

        if (!blank($this->packagingRequest)) {
            // Storing cached response in DB to get later if the request matches
            $this->storeCachedResponseInDB([
                'payload' => $this->packagingRequest,
                'response' => $this->finalBoxesForWs,
                'type' => 1,
                'store_id' => $this->shopId,
            ]);
        }

        Log::info('Final response of boxes ' . jsonEncode($this->finalBoxesForWs));


        return $this->finalBoxesForWs;
    }


    public function setStoreBoxes()
    {
        $this->storeBoxes = BoxSizes::getAvailableBoxesOfStore($this->shopId);
    }


    /**
     * @return void|null
     */
    public function setOneRateEligAndFedexBoxes()
    {
        $fedexBoxes = optional(BoxSizes::getFedexSmallAvailableBoxes($this->shopId))->toArray() ?? [];
        if (blank($fedexBoxes)) {
            return null;
        }
        $this->fedexBoxes = $fedexBoxes;
        $fedexProviders = optional(InstalledProviders::getFedexSmallActiveProviders($this->shopId))->toArray() ?? [];
        if (blank($fedexProviders)) {
            return null;
        }
        $this->oneRatePackagingEligible = true;
    }


    public function setUspsPckgEligAndUspsBoxes()
    {
        $uspsBoxes = ProvidersHelperTrait::getGroupedUSPSBoxes($this->shopId) ?? [];
        if (blank($uspsBoxes)) {
            return null;
        }
        $this->uspsBoxes = $uspsBoxes;
        $uspsProviders = optional(InstalledProviders::getUspsSmallActiveProviders($this->shopId))->toArray() ?? [];

        if (blank($uspsProviders)) {
            return null;
        }

        $this->setUspsActiveServices($uspsProviders);
        $this->uspsPackagingEligible = true;
    }

    public function setCanadaPostEligAndBoxes()
    {
        $canadaPostBoxes = optional(BoxSizes::getCanadaPostSmallAvailableBoxes($this->shopId))->toArray() ?? [];
        if (blank($canadaPostBoxes)) {
            return null;
        }

        $this->canadaPostBoxes = $canadaPostBoxes;
        $canadaPostProviders = optional(InstalledProviders::getCanadaPostActiveProviders($this->shopId))->toArray() ?? [];

        if (blank($canadaPostProviders)) {
            return null;
        }

        $this->canadaPostPackagingEligible = true;
    }

    public function setUspsActiveServices($uspsProviders)
    {
        $allServices = [];

        foreach ($uspsProviders as $provider) {
            $quoteSettings = jsonDecode($provider['settings'], true) ?? [];

            if (!blank($quoteSettings)) {
                $allServices = array_merge($allServices, $quoteSettings['services']['domestic'] ?? [], $quoteSettings['services']['international'] ?? []) ?? [];

                if (!blank($allServices)) {
                    foreach ($allServices as $key => $service) {
                        if (isset($allServices[$key]) && $service) {
                            $this->setUspsServiceBoxType($key);
                        }
                    }
                }
            }
        }
    }


    public function setUspsServiceBoxType($type)
    {
        if ($type == 'First_Class_Mail' || $type == 'Retail_Ground' || $type == 'First_Class_Package_International_Service') {
            $this->uspsActiveServices[] = 'customBoxes';
        }

        if ($type == 'Priority_Mail_Express' || $type == 'Priority_Mail_International_Express') {
            $this->uspsActiveServices[] = 'UMEB';
        }

        if ($type == 'Priority_Mail' || $type == 'Priority_Mail_International') {
            $this->uspsActiveServices[] = 'UPMB';
        }

        if ($type == 'Priority_Mail_Flat_Rate' || $type == 'Priority_Mail_International_Flat_Rate_Box') {
            $this->uspsActiveServices[] = 'UFLAT';
        }
    }


    public function setPackagingRequest()
    {
        foreach ($this->originWithItems as $locId => $itemsDetail) {
            if ($itemsDetail['is_shipment_parcel'] == 1) {
                if ($this->otherSmallProviders) {
                    $requestParams = $this->get3dBinRequest($itemsDetail, $locId);
                    if (!blank($requestParams)) {
                        $this->packagingRequest[$locId . '-normal_packaging'] = $requestParams;
                    }
                }
                /*
                 * THis is for fedex small if in case of one rate request
                 * */
                if ($this->oneRatePackagingEligible) {
                    $requestParams = $this->get3dBinRequest($itemsDetail, $locId, $this->fedexBoxes, Constant::FEDEX_SMALL_NAME);
                    if (!blank($requestParams)) {
                        $this->packagingRequest[$locId . '-fedex_one_rate'] = $requestParams;
                    }
                }
                /*
                 * This is for usps small packaging request
                 * */
                if ($this->uspsPackagingEligible) {
                    $this->setUspsPackagingRequest($itemsDetail, $locId);
                }

                /*
                 * This is for canada post small packaging request
                 * */
                if ($this->canadaPostPackagingEligible) {
                    $requestParams = $this->get3dBinRequest($itemsDetail, $locId, $this->canadaPostBoxes, null, true);

                    if (!blank($requestParams)) {
                        $this->packagingRequest[$locId . '-canada_post'] = $requestParams;
                    }
                }
            }
        }
    }


    public function setUspsPackagingRequest($itemsDetail, $locId)
    {
        foreach ($this->uspsBoxes as $boxCode => $box) {
            if (in_array($boxCode, $this->uspsActiveServices)) {
                $requestParams = $this->get3dBinRequest($itemsDetail, $locId, $box, Constant::USPS_SMALL_NAME);
                if (!blank($requestParams)) {
                    $this->packagingRequest[$locId . '-' . $boxCode] = $requestParams;
                }
            }
        }
    }


    /**
     * @param $itemsDetail
     * @param $locId
     * @param array $specifiedBoxes
     * @param null $provider
     * @return array
     */
    public function get3dBinRequest($itemsDetail, $locId, $specifiedBoxes = [], $provider = null, $canadaPostRequest = false)
    {
        $request = [];
        $endPoint = Endpoints::binPackagingUrl();
        $request['username'] = Constant::SBS_USERNAME;
        $request['api_key'] = Constant::SBS_PASSWORD;
        $request['params'] = $canadaPostRequest ? $this->getCanadaPostCommonParameters() : $this->getCommonParmeters();
        $request['bins'] = $this->getBins($specifiedBoxes);
        if ($provider == null) {
            $items = $this->getItems($itemsDetail['items'], $locId, $canadaPostRequest);
        } else {
            $items = $this->getProviderItems($itemsDetail['items'], $locId, $provider);
        }
        if (empty($items)) {
            return [];
        }
        $request['items'] = $items;
        return ['endpoint' => $endPoint,
            'request' => 'query=' . jsonEncode($request), 'headers' => []];
    }


    /**
     * @return string[]
     */
    public function getCommonParmeters()
    {
        return [
            'optimization_mode' => $this->optimizationMode,
            'images_background_color' => '255,255,255',
            'images_bin_border_color' => '59,59,59',
            'images_bin_fill_color' => '230,230,230',
            'images_item_border_color' => '214,79,79',
            'images_item_fill_color' => '177,14,14',
            'images_item_back_border_color' => '215,103,103',
            'images_sbs_last_item_fill_color' => '99,93,93',
            'images_sbs_last_item_border_color' => '145,133,133',
            'images_width' => '100',
            'images_height' => '100',
            'images_source' => 'file',
            'images_sbs' => '1',
            'stats' => '1',
            'item_coordinates' => '1',
            'images_complete' => '1',
            'images_separated' => '1'
        ];
    }

    /**
     * It returns an array of parameters that are common to all Canada Post optimization requests
     *
     * @return An array of key/value pairs.
     */
    public function getCanadaPostCommonParameters()
    {
        return [
            'optimization_mode' => 'bins_number',
            'images_background_color' => '255,255,255',
            'images_bin_border_color' => '59,59,59',
            'images_bin_fill_color' => '230,230,230',
            'images_item_border_color' => '214,79,79',
            'images_item_fill_color' => '177,14,14',
            'images_item_back_border_color' => '215,103,103',
            'images_sbs_last_item_fill_color' => '99,93,93',
            'images_sbs_last_item_border_color' => '145,133,133',
            'images_width' => '100',
            'images_height' => '100',
            'images_source' => 'file',
            'images_sbs' => '1',
            'stats' => '1',
            'item_coordinates' => '1',
            'images_complete' => '1',
            'images_separated' => '1'
        ];
    }

    /**
     * @param array $specifiedBoxes
     * @return array
     */
    public function getBins($specifiedBoxes = [])
    {
        if (!blank($specifiedBoxes)) {
            return $this->getSpecificBoxes($specifiedBoxes);
        }
        $bins = [];
        foreach ($this->storeBoxes as $box) {
            $boxId = $box['id'];
            $bins[$boxId]['nickname'] = $box['name'] ?? '';
            $bins[$boxId]['w'] = $box['width'] ?? '';
            $bins[$boxId]['h'] = $box['height'] ?? '';
            $bins[$boxId]['d'] = $box['length'] ?? '';
            $bins[$boxId]['id'] = $boxId;
            $maxWeight = !empty($box['max_weight']) ? (!empty($box['box_weight']) ? $box['max_weight'] - $box['box_weight'] : $box['max_weight']) : '';
            $bins[$boxId]['max_wg'] = $maxWeight;
            $bins[$boxId]['box_fee'] = $box['fee'] ?? '';
            // $bins[$boxId]['box_weight'] = $box['box_weight'] ?? '';
        }
        return $bins;
    }


    /**
     * @param $specifiedBins
     * @return array
     */
    public function getSpecificBoxes($specifiedBins)
    {
        $bins = [];
        foreach ($specifiedBins as $box) {
            $boxId = $box['id'];
            $bins[$boxId]['nickname'] = $box['name'] ?? '';
            $bins[$boxId]['w'] = $box['width'] ?? '';
            $bins[$boxId]['h'] = $box['height'] ?? '';
            $bins[$boxId]['d'] = $box['length'] ?? '';
            $bins[$boxId]['id'] = $boxId;
            $maxWeight = !empty($box['max_weight']) ? (!empty($box['box_weight']) ? $box['max_weight'] - $box['box_weight'] : $box['max_weight']) : '';
            $bins[$boxId]['max_wg'] = $maxWeight;
            $bins[$boxId]['box_fee'] = $box['fee'] ?? '';
            // $bins[$boxId]['box_weight'] = $box['box_weight'] ?? '';
        }
        return $bins;
    }


    /**
     * @param $itemsDetail
     * @param $locId
     * @param null $provider
     * @return array
     */
    public function getItems($itemsDetail, $locId, $canadaPostRequest = false)
    {
        $items = [];

        /*
         * Ticket#1679630086
         * Added this conditon to check if item ship as 3
         * Then we need to check if we have to go through packaging or not*/
        $itemAloneForSbs = false;
        foreach ($itemsDetail as $item) {
            if ($item['item_ship_as'] == 3) {
                $itemAloneForSbs = true;
                break;
            }
        }

        Log::info('Item alone for sbs ' . $itemAloneForSbs . ":  Items count " . count($itemsDetail));


        if ($itemAloneForSbs && count($itemsDetail) < 2) {
            $this->setOwnPackagedItem($item, $locId, '', $canadaPostRequest);
        } else {
            foreach ($itemsDetail as $item) {

                if (($item['length'] == null || $item['length'] == 0) ||
                    ($item['width'] == null || $item['width'] == 0) ||
                    ($item['height'] == null || $item['height'] == 0)
                ) {
                    $this->setOwnPackagedItem($item, $locId, 'weight_based', $canadaPostRequest);
                } else {
                    /*
                     * If item ship as ==0
                     * Means ON product settings customer havent selected item
                     * as ship own package or ship as multi pacakage
                     * Added a new change for ticket#
                     * */
                    if ($item['item_ship_as'] == 0 || $item['item_ship_as'] == 3) {
                        $productSettingsId = $item['id'];
                        $items[$productSettingsId] = $this->getItemDetailForPackaging($item);
                        /*
                    * If item ship as ==1
                    * Means ON product settings customer have selected item as own package
                        */
                    } elseif ($item['item_ship_as'] == 1) {
                        $this->setOwnPackagedItem($item, $locId, '', $canadaPostRequest);
                        /*
                   * If item ship as ==2
                   * Means ON product settings customer have selected item as multi package
                       */
                    } elseif ($item['item_ship_as'] == 2) {
                        $this->setMultiPackagedItem($item, $locId, $canadaPostRequest);
                    }

                }
            }
        }


        return $items;
    }

    public function getProviderItems($itemsDetail, $locId, $provider = null)
    {
        // TODO: Need to skip packaging if weight based
        $items = [];
        switch ($provider) {
            case "FedexSmall":
                $items = $this->getOneRateItems($itemsDetail);
                break;
            case "Usps":
                $items = $this->getUspsItems($itemsDetail);
                break;
        }
        return $items;
    }


    /**
     * @param $itemsDetail
     * @return array
     */
    public function getOneRateItems($itemsDetail)
    {
        $items = [];
        $itemsCount = count($itemsDetail);
        foreach ($itemsDetail as $item) {
            /*Not ELigible FOr ONe Rate*/
            if ($item['item_ship_as'] == 1 || $item['item_ship_as'] == 2 || ($itemsCount == 1 && $item['item_ship_as'] == 3)) {
                return [];
            }

            $productSettingsId = $item['id'];
            $items[$productSettingsId] = $this->getItemDetailForPackaging($item);


        }
        return $items;
    }


    public function getUspsItems($itemsDetail)
    {
        $items = [];
        $itemsCount = count($itemsDetail);
        foreach ($itemsDetail as $item) {

            /*Not ELigible FOr USPS Packaging*/
            /*Date- 01 Dec 2023
            Ticket- 2124218228
            Added condition because of item excluding This item ships as its own package if it is the only item in the cart
*/
            if ($item['item_ship_as'] == 1 || $item['item_ship_as'] == 2 || ($itemsCount == 1 && $item['item_ship_as'] == 3)) {
                return [];
            }
            /*
             * If item ship as ==0
             * Means ON product settings customer havent selected item
             * as ship own package or ship as multi pacakage*/

            $productSettingsId = $item['id'];
            $items[$productSettingsId] = $this->getItemDetailForPackaging($item);


        }

        return $items;
    }


    /**
     * @param $item
     * @return array
     */
    public function getItemDetailForPackaging($item)
    {
        $sbsItem['id'] = $item['id'] ?? '';
        $sbsItem['wg'] = $item['weight'] ?? '';
        $sbsItem['h'] = $item['height'] ?? '';
        $sbsItem['d'] = $item['length'] ?? '';
        $sbsItem['w'] = $item['width'] ?? '';
        $sbsItem['q'] = $item['quantity'] ?? '';
        $sbsItem['vr'] = $item['allow_vertically'] ?? 0;
        return $sbsItem;

    }


    /**
     * @param $item
     * @param $locId
     * * @param $type
     */
    public function setOwnPackagedItem($item, $locId, $type = null, $canadaPostRequest = false)
    {
        for ($i = 0; $i < $item['quantity']; $i++) {
            $boxDetail['length'] = $item['length'] ?? '';
            $boxDetail['width'] = $item['width'] ?? '';
            $boxDetail['height'] = $item['height'] ?? '';

            $boxDetail['weight'] = $item['weight'] ?? '';
            $boxDetail['id'] = $type == null ? 'own_package' : 'weight_based';

            $itemDetail = $boxDetail;
            $itemDetail['id'] = $item['id'] ?? '';
            $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
            /*
             * Date: Jul 31
             * Bug: Adding multiple items in finalboxes array in case of canada post enabled
             * Ticket# 1792031587
             * Now we have added a parameter of canada post and when it is enabled we are only passing items in that array*/

            if ($canadaPostRequest) {
                $this->finalBoxesForWs[$locId]['canada_post']['boxes'][] = $detail;
                $this->finalBoxesForWs[$locId]['canada_post']['unpacked'][] = $detail;
            } else {
                $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
                $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
            }
        }
    }


    public function setMultiPackagedItem($item, $locId, $canadaPostRequest = false)
    {
        $productBoxes = BoxSizes::getBoxesOfProductWithId($item['id']);
        if (blank($productBoxes)) {
            $this->finalBoxesForWs[$locId]['error'] = Constant::SEVERE_BOXING_ERROR;
            $this->finalBoxesForWs[$locId]['message'] = 'No box defined for multi package product';
            return null;
        }
        $itemDetail['length'] = $item['length'] ?? '';
        $itemDetail['width'] = $item['width'] ?? '';
        $itemDetail['height'] = $item['height'] ?? '';
        $itemDetail['weight'] = $item['weight'] ?? '';
        $itemDetail['id'] = $item['id'];
        for ($i = 0; $i < $item['quantity']; $i++) {
            foreach ($productBoxes as $box) {
                $boxQuantity = $box['quantity'] ?? 1;
                for ($z = 0; $z < $boxQuantity; $z++) {
                    $boxDetail = ['length' => $box['length'] ?? '', 'width' => $box['width'] ?? '', 'height' => $box['height'] ?? '', 'weight' => $box['max_weight'] ?? 0, 'id' => $box['id'] ?? ''];
                    $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
                    /*
                     * Added this condition for canada post multi packaged product
                     * As canada post has different packaging than other carriers
                     * Canada post only give rates on one package
                     * So it's index is also different and customer reported an issue of rates coming on multi packaged product item
                     * Ticket#1684077896
                     * */
                    if ($canadaPostRequest) {
                        $this->finalBoxesForWs[$locId]['canada_post']['boxes'][] = $detail;
                        $this->finalBoxesForWs[$locId]['canada_post']['unpacked'][] = $detail;
                    } else {
                        $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
                        $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
                    }
                }

            }
        }
    }


    public function getAndSet3dBinResponse()
    {
        if (empty($this->packagingRequest)) {
            return null;
        }
        $startTime = microtime(true);
        $curlResponse = $this->boxingMultiCurl($this->packagingRequest);
        $endTime = microtime(true);
        $execution_time = $endTime - $startTime;
        Log::info("cURL request took {$execution_time} seconds");

        $this->formatResponse($curlResponse);

    }


    public function formatResponse($curlResponse)
    {
        foreach ($curlResponse as $locIdWithType => $response) {
            $locIdWithType = explode('-', $locIdWithType);
            $locId = $locIdWithType[0];
            $type = $locIdWithType[1];
            // Adding Entry of transactions to addon_transactions table
            $this->saveTransactionOfSbs($response);
            $response = jsonDecode($response, true);
            $this->setPackagingResponse($response['response'] ?? [], $locId, $type);
        }


    }


    public function setPackagingResponse($response, $locId, $type = null)
    {
        //if ($type == "normal_packaging") {
        if (isset($response['bins_packed']) && !blank($response['bins_packed'])) {
            $this->setPackedItems3dBinResponse($response['bins_packed'], $locId, $type);
        }
        if (isset($response['not_packed_items']) && !blank($response['not_packed_items'])) {
            $this->setUnPackedItems3dBinResponse($response['not_packed_items'], $locId, $type);
        }
        // }

    }

    /*    public function setProvidersSpecificPackaging($response, $locId, $type)
        {
            if (isset($response['bins_packed']) && !blank($response['bins_packed'])) {
                $this->setPackedItems3dBinResponse($response['bins_packed'], $locId, $type);
            }
            if (isset($response['not_packed_items']) && !blank($response['not_packed_items'])) {
                $this->setUnPackedItems3dBinResponse($response['not_packed_items'], $locId, $type);
            }
        }*/


    public function setPackedItems3dBinResponse($bins, $locId, $type = null)
    {
        $bins = $this->addBoxWeightInPackedBinsWeight($bins);
        if ($type == Constant::NORMAL_PACKAGING || blank($type)) {
            $this->finalBoxesForWs[$locId]['boxes'] = !empty($this->finalBoxesForWs[$locId]['boxes']) ? array_merge($this->finalBoxesForWs[$locId]['boxes'], $bins) : $bins;
            $this->finalBoxesForWs[$locId]['packed'] = !empty($this->finalBoxesForWs[$locId]['packed']) ? array_merge($this->finalBoxesForWs[$locId]['packed'], $bins) : $bins;
        } else {
            $this->finalBoxesForWs[$locId][$type]['boxes'] = !empty($this->finalBoxesForWs[$locId][$type]['boxes']) ? array_merge($this->finalBoxesForWs[$locId][$type]['boxes'], $bins) : $bins;
            $this->finalBoxesForWs[$locId][$type]['packed'] = !empty($this->finalBoxesForWs[$locId][$type]['packed']) ? array_merge($this->finalBoxesForWs[$locId][$type]['packed'], $bins) : $bins;
        }

    }

    public function addBoxWeightInPackedBinsWeight($bins)
    {
        $formattedBins = [];
        $collectionOfBoxes = collect($this->storeBoxes);
        foreach ($bins as $bin) {
            $binData = $collectionOfBoxes->where('id', $bin['bin_data']['id'])->first();
            $bin['bin_data']['comulative_weight'] = !empty($binData['box_weight']) ? $bin['bin_data']['weight'] + $binData['box_weight'] : $bin['bin_data']['weight'];
            $formattedBins[] = $bin;
        }
        return $formattedBins;
    }


    public
    function setUnPackedItems3dBinResponse($unPackedItems, $locId, $type = null)
    {
        foreach ($unPackedItems as $item) {
            for ($i = 0; $i < $item['q']; $i++) {
                $boxDetail['length'] = $item['d'] ?? '';
                $boxDetail['width'] = $item['w'] ?? '';
                $boxDetail['height'] = $item['h'] ?? '';
                $boxDetail['weight'] = $item['wg'] ?? '';
                $boxDetail['id'] = 'own_package';

                $itemDetail = $boxDetail;
                $itemDetail['id'] = $item['id'] ?? '';
                $itemDetail['q'] = 1;

                $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
                if ($type == Constant::NORMAL_PACKAGING || blank($type)) {
                    $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
                    $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
                } else {
                    $this->finalBoxesForWs[$locId][$type]['boxes'][] = $detail;
                    $this->finalBoxesForWs[$locId][$type]['unpacked'][] = $detail;
                }
            }

        }
    }


    public
    function demo3dBInResp()
    {
        $resp['w52'] = '{"response":{"id":"1628935677_c132b82d90d6eccf0e8c7df1b8a177ed","total_cost":0,"total_utilization":2.3324,"bins_packed":[{"bin_data":{"w":7,"h":7,"d":7,"id":1,"used_space":2.3324,"weight":5,"gross_weight":5,"used_weight":25,"stack_height":2,"order_id":"unknown"},"image_complete":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3081-5175069.png","images_generation_time":0.00252,"packing_time":0.00327,"items":[{"id":22,"w":2,"h":2,"d":2,"wg":5,"image_separated":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3063-4099527.png","image_sbs":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3073-7699429.png","coordinates":{"x1":0,"y1":0,"z1":0,"x2":2,"y2":2,"z2":2}}]}],"errors":[],"status":1,"not_packed_items":[],"response_time":0.02973}}';
        return $resp;
    }


    public
    function arrayFormatOf3dBinResponse($boxDetail = [], $itemDetail = [])
    {
        $arr = array(
            "bin_data" => array(
                "w" => $boxDetail['width'] ?? '',
                "h" => $boxDetail['height'] ?? '',
                "d" => $boxDetail['length'] ?? '',
                "id" => $boxDetail['id'] ?? '',
                "used_space" => 100,
                "weight" => $boxDetail['weight'] ?? '',
                // Will use that index for Ws Request
                "comulative_weight" => $boxDetail['weight'] ?? '',
                "gross_weight" => $boxDetail['weight'] ?? '',
                "used_weight" => $boxDetail['weight'] ?? '',
                "stack_height" => 2,
                "order_id" => "unknown"
            ),
            "image_complete" => Constant::UNPACKED_BOX_URL,
            "images_generation_time" => 0.00252,
            "packing_time" => 0.00327,
            "items" => array(
                array(
                    "id" => $itemDetail['id'] ?? '',
                    "w" => $itemDetail['width'] ?? '',
                    "h" => $itemDetail['height'] ?? '',
                    "d" => $itemDetail['length'] ?? '',
                    "wg" => $itemDetail['weight'] ?? '',
                    "q" => $itemDetail['q'] ?? 1,
                    "image_separated" => Constant::UNPACKED_BOX_URL,
                    "image_sbs" => Constant::UNPACKED_BOX_URL,
                    "coordinates" => array(
                        "x1" => 0,
                        "y1" => 0,
                        "z1" => 0,
                        "x2" => 2,
                        "y2" => 2,
                        "z2" => 2
                    )
                )
            )
        );
        return $arr;
    }


    public function saveTransactionOfSbs($response)
    {
        AddonTransactions::saveTransaction($this->storeAddonId, $this->perTransactionCharge);
    }


    /**
     * @param $usagePerChage
     * @param $remainingBalance
     * @return bool
     */
    public static function canGetPackagingFrom3dBin($usagePerChage, $remainingBalance): bool
    {
        if ($remainingBalance > $usagePerChage) {
            return true;
        }
        return false;
    }


}
