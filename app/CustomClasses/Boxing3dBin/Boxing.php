<?php

namespace App\CustomClasses\Boxing3dBin;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\AddonTransactions;
use App\Models\BoxSizes;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class Boxing
{
    public $originWithItems;
    public $packagingRequest;
    public $shopId;
    public $storeBoxes;
    public $finalBoxesForWs;
    public $storeAddonId;
    public $perTransactionCharge;

    public function __construct()
    {
        $this->originWithItems = [];
        $this->packagingRequest = [];
        $this->shopId = '';
        $this->storeBoxes = [];
        $this->finalBoxesForWs = [];
        $this->perTransactionCharge = '';

    }

    public function getItemsPackaging($objectData)
    {
        $this->originWithItems = $objectData['originWithItems'];
        $this->storeAddonId = $objectData['installedAddons']['sbs']['id'];
        $this->perTransactionCharge = $objectData['installedAddons']['sbs']['usage_charge'];
        $this->shopId = $objectData['shopId'];
        $this->setStoreBoxes();
        if (blank($this->storeBoxes)) {
            return ['error' => Constant::SEVERE_BOXING_ERROR, 'message' => 'No boxes are there for shop ID' . $this->shopId];
        }

        $this->setPackagingRequest();

        /* if (empty($this->packagingRequest)) {
             return ['error' => 'Packaging Request is Empty ' . $this->shopId];
         }*/

        $this->getAndSet3dBinResponse();

        return $this->finalBoxesForWs;
    }


    public function setStoreBoxes()
    {
        $this->storeBoxes = BoxSizes::getAvailableBoxesOfStore($this->shopId);
    }


    public function setPackagingRequest()
    {
        foreach ($this->originWithItems as $locId => $itemsDetail) {
            if ($itemsDetail['is_shipment_parcel'] == 1) {
                $requestParams = $this->get3dBinRequest($itemsDetail, $locId);
                if (!blank($requestParams)) {
                    $this->packagingRequest[$locId] = $requestParams;
                }
            }
        }
    }


    public function get3dBinRequest($itemsDetail, $locId)
    {
        $request = [];
        $endPoint = Endpoints::binPackagingUrl();
        $request['username'] = 'paul.birkhead@eniture.com';
        $request['api_key'] = 'f0b88cbd8a7c62db802e160ca9ef6efb';
        $request['params'] = $this->getCommonParmeters();
        $request['bins'] = $this->getBins();
        $items = $this->getItems($itemsDetail['items'], $locId);
        if (empty($items)) {
            return [];
        }
        $request['items'] = $items;
        return ['endpoint' => $endPoint,
            'request' => 'query=' . jsonEncode($request), 'headers' => []];
    }


    public function getCommonParmeters()
    {
        return [
            'optimization_mode' => 'bins_utilization',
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


    public function getBins()
    {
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
            // $bins[$boxId]['box_weight'] = $box['box_weight'] ?? '';
        }
        return $bins;
    }


    public function getItems($itemsDetail, $locId)
    {
        $items = [];
        foreach ($itemsDetail as $item) {
            /*
             * If item ship as ==0
             * Means ON product settings customer havent selected item
             * as ship own package or ship as multi pacakage*/
            if ($item['item_ship_as'] == 0) {
                $productSettingsId = $item['id'];
                $items[$productSettingsId] = $this->getItemDetailForPackaging($item);
                /*
            * If item ship as ==1
            * Means ON product settings customer have selected item as own package
                */
            } elseif ($item['item_ship_as'] == 1) {
                $this->setOwnPackagedItem($item, $locId);
                /*
           * If item ship as ==3
           * Means ON product settings customer have selected item as own package
               */
            } elseif ($item['item_ship_as'] == 2) {
                $this->setMultiPackagedItem($item, $locId);
            }

        }
        return $items;
    }


    public function getItemDetailForPackaging($item)
    {
        $sbsItem['id'] = $item['id'] ?? '';
        $sbsItem['wg'] = $item['weight'] ?? '';
        $sbsItem['h'] = $item['height'] ?? '';
        $sbsItem['d'] = $item['length'] ?? '';
        $sbsItem['w'] = $item['width'] ?? '';
        $sbsItem['q'] = $item['quantity'] ?? '';
        //TODO : Will Set
        $sbsItem['vr'] = 0;
        return $sbsItem;

    }


    public function setOwnPackagedItem($item, $locId)
    {
        $boxDetail['length'] = $item['length'] ?? '';
        $boxDetail['width'] = $item['width'] ?? '';
        $boxDetail['height'] = $item['height'] ?? '';
        $boxDetail['weight'] = $item['weight'] ?? '';
        $boxDetail['id'] = 'own_package';

        $itemDetail = $boxDetail;
        $itemDetail['id'] = $item['id'] ?? '';
        $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
        $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
        $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;


    }


    public function setMultiPackagedItem($item, $locId)
    {
        $productBoxes = BoxSizes::getBoxesOfProduct($item['id']);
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
        foreach ($productBoxes as $box) {
            // TODO : Need to see the index for Multi Packaged weight
            $boxDetail = ['length' => $box['length'] ?? '', 'width' => $box['width'] ?? '', 'height' => $box['height'] ?? '', 'weight' => 0, 'id' => $box['id'] ?? ''];
            $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
            $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
            $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
        }
    }


    public function getAndSet3dBinResponse()
    {
        if (empty($this->packagingRequest)) {
            return null;
        }
        $curlResponse = (new CurlRequest())->enMultiCurl($this->packagingRequest, 'POST');
        //$curlResponse = $this->demo3dBInResp();
        $this->formatResponse($curlResponse);

    }


    public function formatResponse($curlResponse)
    {
        foreach ($curlResponse as $locId => $response) {
            // Adding Entry of transactions to addon_transactions table
            $this->saveTransactionOfSbs($response);
            $response = jsonDecode($response, true);
            $this->setPackagingResponse($response['response'] ?? [], $locId);
        }

    }


    public function setPackagingResponse($response, $locId)
    {
        if (isset($response['bins_packed']) && !blank($response['bins_packed'])) {
            $this->setPackedItems3dBinResponse($response['bins_packed'], $locId);
        }
        if (isset($response['not_packed_items']) && !blank($response['not_packed_items'])) {
            $this->setUnPackedItems3dBinResponse($response['not_packed_items'], $locId);
        }
    }


    public function setPackedItems3dBinResponse($bins, $locId)
    {
        $bins = $this->addBoxWeightInPackedBinsWeight($bins);
        $this->finalBoxesForWs[$locId]['boxes'] = !empty($this->finalBoxesForWs[$locId]['boxes']) ? array_merge($this->finalBoxesForWs[$locId]['boxes'], $bins) : $bins;
        $this->finalBoxesForWs[$locId]['packed'][] = $bins;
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


    public function setUnPackedItems3dBinResponse($unPackedItems, $locId)
    {
        foreach ($unPackedItems as $item) {

            $boxDetail['length'] = $item['d'] ?? '';
            $boxDetail['width'] = $item['w'] ?? '';
            $boxDetail['height'] = $item['h'] ?? '';
            $boxDetail['weight'] = $item['wg'] ?? '';
            $boxDetail['id'] = 'own_package';

            $itemDetail = $boxDetail;
            $itemDetail['id'] = $item['id'] ?? '';
            $itemDetail['q'] = $item['q'] ?? '';
            $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
            $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
            $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
        }
    }


    public function demo3dBInResp()
    {
        $resp['w52'] = '{"response":{"id":"1628935677_c132b82d90d6eccf0e8c7df1b8a177ed","total_cost":0,"total_utilization":2.3324,"bins_packed":[{"bin_data":{"w":7,"h":7,"d":7,"id":1,"used_space":2.3324,"weight":5,"gross_weight":5,"used_weight":25,"stack_height":2,"order_id":"unknown"},"image_complete":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3081-5175069.png","images_generation_time":0.00252,"packing_time":0.00327,"items":[{"id":22,"w":2,"h":2,"d":2,"wg":5,"image_separated":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3063-4099527.png","image_sbs":"https:\/\/eu.api.3dbinpacking.com\/images\/d549b90ece00d180c5b69a51b6354842\/20210814\/edb5f27df7aa3236772eecb41b6cb8b4\/1628935677-3073-7699429.png","coordinates":{"x1":0,"y1":0,"z1":0,"x2":2,"y2":2,"z2":2}}]}],"errors":[],"status":1,"not_packed_items":[],"response_time":0.02973}}';
        return $resp;
    }


    public function arrayFormatOf3dBinResponse($boxDetail = [], $itemDetail = [])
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
