<?php

namespace App\CustomClasses\PalletPackaging;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\Http\Traits\PackagingTrait;
use App\Models\Billing;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use App\Models\StoreAddons;

class PalletPackaging
{
    use PackagingTrait;

    public $originWithItems;
    public $packagingRequest;
    public $shopId;
    public $storePallets;
    public $finalBoxesForWs;
    public $storeAddonId;
    public $perTransactionCharge;

    public function __construct()
    {
        $this->originWithItems = [];
        $this->packagingRequest = [];
        $this->shopId = '';
        $this->storePallets = [];
        $this->finalBoxesForWs = [];
        $this->perTransactionCharge = '';
    }


    /**
     * Gets and Sets Pallet Packaging Response
     * @param $objectData
     * @return array
     */
    public function getItemsPackaging($objectData)
    {
        $this->originWithItems = $objectData['originWithItems'];
        $this->storeAddonId = $objectData['installedAddons']['pallet']['id'];
        $this->perTransactionCharge = $objectData['installedAddons']['pallet']['usage_charge'];
        $this->shopId = $objectData['shopId'];
        $this->setStorePallets();
        // TODO: We may need to change in case own package dependency removes
        if (blank($this->storePallets)) {
            return ['error' => Constant::SEVERE_BOXING_ERROR, 'message' => 'No Pallets are there for shop ID' . $this->shopId];
        }
        $this->setPackagingRequest();
        // TODO: Need to commit before
        $this->getAndSet3dBinResponse();
        return $this->finalBoxesForWs;
    }


    /**
     * Sets Store Pallets
     * @return void
     */
    protected function setStorePallets()
    {
        $this->storePallets = BoxSizes::getAvailablePalletsOfStore($this->shopId);
    }


    /**
     * Sets Pallet Packaging Request
     * @return void
     */
    public function setPackagingRequest()
    {
        foreach ($this->originWithItems as $locId => $itemsDetail) {
            if ($itemsDetail['is_ltl'] == 1) {
                $requestParams = $this->getPalletPackagingRequest($itemsDetail, $locId);
                if (!blank($requestParams)) {
                    $this->packagingRequest[$locId . '-ltl_packaging'] = $requestParams;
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
    public function getPalletPackagingRequest($itemsDetail, $locId, $specifiedBoxes = [], $provider = null)
    {
        $endPoint = Endpoints::palletPackagingUrl();
        $request['username'] = Constant::SBS_USERNAME;
        $request['api_key'] = Constant::SBS_PASSWORD;
        $request['params'] = $this->getCommonParmeters();
        $items = $this->getItems($itemsDetail['items'], $locId);
        if (empty($items)) {
            return [];
        }
        $request['items'] = $items;
        $request['bins'] = $this->getEligiblePallet($items);
        return ['endpoint' => $endPoint,
            'request' => 'query=' . jsonEncode($request), 'headers' => []];
    }

    /**
     * @param $itemsDetail
     * @param $locId
     * @param null $provider
     * @return array
     */
    public function getItems($itemsDetail, $locId, $provider = null)
    {
        $items = [];
        foreach ($itemsDetail as $item) {

            if (($item['length'] == null || $item['length'] == 0) ||
                ($item['width'] == null || $item['width'] == 0) ||
                ($item['height'] == null || $item['height'] == 0)
            ) {
                $this->setOwnPackagedItem($item, $locId, 'weight_based');
            } else {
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
                }

            }
        }
        return $items;
    }


    /**
     * @param $item
     * @param $locId
     * * @param $type
     */
    public function setOwnPackagedItem($item, $locId, $type = null)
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
            $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
            $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
        }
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
     * @param $items
     * @return array
     */
    protected function getEligiblePallet($items)
    {
        $foundPalletKey = -1;
        $longestDimension = $previousLongestDimension = 0;
        // as we will check against length, width and height
        $i = count($items) * 3;

        while ($foundPalletKey == -1 && $i > 0) {
            // First find the cart item with the longest dimension size
            // vertical rotation = 0, then longest dimension from len and wid
            // vertical rotation = 1, then longest dimension from len and wid and height
            foreach ($items as $lineItem) {

                if ($previousLongestDimension == 0) {
                    $longestDimension = ($lineItem['w'] > $longestDimension) ? $lineItem['w'] : $longestDimension;
                    $longestDimension = ($lineItem['d'] > $longestDimension) ? $lineItem['d'] : $longestDimension;

                    if (isset($lineItem['vr']) && $lineItem['vr'] == 1) {
                        $longestDimension = ($lineItem['h'] > $longestDimension) ? $lineItem['h'] : $longestDimension;
                    }
                } else {
                    $longestDimension = ($previousLongestDimension > $lineItem['w'] && $lineItem['w'] > $longestDimension) ? $lineItem['w'] : $longestDimension;
                    $longestDimension = ($previousLongestDimension > $lineItem['d'] && $lineItem['d'] > $longestDimension) ? $lineItem['d'] : $longestDimension;

                    if (isset($lineItem['vr']) && $lineItem['vr'] == 1) {
                        $longestDimension = ($previousLongestDimension > $lineItem['h'] && $lineItem['h'] > $longestDimension) ? $lineItem['h'] : $longestDimension;
                    }
                }
            }

            // From all user defined pallets, finds the one that can accommodate the longest dimension product
            // If no pallet selected, then all items will be marked as ship as own pallet
            $squareInches = 0;
            foreach ($this->storePallets as $key => $pallet) {
                if ($longestDimension != 0 && ($longestDimension <= $pallet['width'] || $longestDimension <= $pallet['length']) && ($squareInches == 0 || $squareInches > ($pallet['width'] * $pallet['length']))) {
                    $foundPalletKey = $key;
                    $squareInches = $pallet['width'] * $pallet['length'];
                }
            }
            $previousLongestDimension = $longestDimension;
            $longestDimension = 0;
            $i--;
        }

        $selectedPallet = [];
        if ($foundPalletKey != -1) {
            $selectedPallet = $this->getSelectedPallet($this->storePallets[$foundPalletKey]);
        }
        return $selectedPallet;
//        return [
//            'pallet' => $pallet,
//            'itemsAlone' => $foundPalletKey == -1 ? $items : [],
//        ];
    }


    /**
     * Returns Formatted Selected Pallet
     * @param $pallet
     * @return array
     */
    protected function getSelectedPallet($pallet = []): array
    {
        return [
            "w" => $pallet['width'],
            "d" => $pallet['length'],
            "h" => $pallet['height'],
            "id" => $pallet['id'],
            "max_wg" => $pallet['max_weight'],
        ];
    }


    /**
     * Sets pallet Packaging Flag and Details
     */
    public static function setPalletPackStatusAndDetails($shopId, $originWithItems)
    {
        $detail = ['pallet_pack_enabled' => false, 'pallet_packaging' => []];
        $palletPackDetails = StoreAddons::getPalletAddonDetails($shopId);
        if (blank($palletPackDetails)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }
        if ($palletPackDetails['status'] == 0) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $billingDetails = optional(Billing::getStoreBillingDetails($shopId))->toArray();
        if (blank($billingDetails) || !Boxing::canGetPackagingFrom3dBin($palletPackDetails['usage_charge'], $billingDetails['capped_amount_balance_remaining'])) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $activeLtlCarrier = InstalledProviders::isLtlProviderEnabled($shopId);
        if (blank($activeLtlCarrier)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }


        $orig = collect($originWithItems);
        $ltlShipmentExist = $orig->where('is_ltl', 1)->first();
        if (blank($ltlShipmentExist)) {
            $detail['pallet_pack_enabled'] = false;
            return $detail;
        }
        $detail['pallet_pack_enabled'] = true;
        $detail['pallet_packaging'] = $palletPackDetails;
        return $detail;
    }
}

