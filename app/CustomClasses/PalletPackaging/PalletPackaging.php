<?php

namespace App\CustomClasses\PalletPackaging;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\Models\Billing;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use App\Models\StoreAddons;

class PalletPackaging
{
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


    public function getItemsPackaging($objectData)
    {
        $this->originWithItems = $objectData['originWithItems'];
        $this->storeAddonId = $objectData['installedAddons']['pallet']['id'];
        $this->perTransactionCharge = $objectData['installedAddons']['pallet']['usage_charge'];
        $this->shopId = $objectData['shopId'];
        $this->setStorePallets();
        if (blank($this->storePallets)) {
            return ['error' => Constant::SEVERE_BOXING_ERROR, 'message' => 'No Pallets are there for shop ID' . $this->shopId];
        }
        $this->setPackagingRequest();
        $this->getAndSet3dBinResponse();
        return $this->finalBoxesForWs;
    }


    public function setStorePallets()
    {
        $this->storePallets = BoxSizes::getAvailablePalletsOfStore($this->shopId);
        dd(33, $this->storePallets);
    }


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
        $request = [];
        $endPoint = Endpoints::binPackagingUrl();
        $request['username'] = Constant::SBS_USERNAME;
        $request['api_key'] = Constant::SBS_PASSWORD;
        $request['params'] = $this->getCommonParmeters();
        $request['bins'] = $this->getBins($specifiedBoxes);
        $items = $this->getItems($itemsDetail['items'], $locId);
        if (empty($items)) {
            return [];
        }
        $request['items'] = $items;
        return ['endpoint' => $endPoint,
            'request' => 'query=' . jsonEncode($request), 'headers' => []];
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

