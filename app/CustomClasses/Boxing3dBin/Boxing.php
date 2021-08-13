<?php

namespace App\CustomClasses\Boxing3dBin;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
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

    public function __construct()
    {
        $this->originWithItems = [];
        $this->packagingRequest = [];
        $this->shopId = '';
        $this->storeBoxes = [];

    }

    public function packedItems($objectData)
    {
        $this->originWithItems = $objectData['originWithItems'];
        $this->shopId = $objectData['shopId'];
        $this->setStoreBoxes();
        if (blank($this->storeBoxes)) {
            return ['error' => 'No boxes are there ' . $this->shopId];
        }

        $this->setPackagingRequest();

        if (empty($this->packagingRequest)) {
            return ['error' => 'Packaging Request is Empty ' . $this->shopId];
        }

        $this->get3dBinResponse();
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
            $bins[$boxId]['max_wg'] = $box['max_weight'] ?? '';
            $bins[$boxId]['box_weight'] = $box['box_weight'] ?? '';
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
                $this->getOwnPackagedItem($item);
                /*
           * If item ship as ==3
           * Means ON product settings customer have selected item as own package
               */
            } elseif ($item['item_ship_as'] == 2) {
                $this->getMultiPackagedItem($item);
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


    public function getOwnPackagedItem()
    {

    }

    public function getMultiPackagedItem()
    {

    }

    public function get3dBinResponse()
    {
        $curlResponse = (new CurlRequest())->enMultiCurl($this->packagingRequest, 'POST');
        dd(123, $curlResponse, $this->packagingRequest);
    }

}
