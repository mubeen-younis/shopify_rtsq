<?php

namespace App\CustomClasses\PalletPackaging;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\Boxing3dBin\Boxing;
use App\CustomClasses\LtlCompileQuotes;
use App\Http\Traits\PackagingTrait;
use App\Models\AddonTransactions;
use App\Models\Billing;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use App\Models\StoreAddons;
use Illuminate\Support\Facades\Log;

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
    public $weightThresholdSettings;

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
        $this->weightThresholdSettings = $objectData['storeGlobalSettings']['weightThresholdSettings'] ?? [];

        $this->setStorePallets();
        if (blank($this->storePallets)) {
            return ['error' => Constant::SEVERE_BOXING_ERROR, 'message' => 'No Pallets are there for shop ID' . $this->shopId];
        }

        $this->setPackagingRequest();

        // Checking if the request of boxing is already in DB and with the specified time frame
        if (!blank($this->packagingRequest) && blank($this->finalBoxesForWs)) {
            $cachedFormattedResponse = $this->getCachedResponse($this->packagingRequest, $this->shopId, 2);
            if (!blank($cachedFormattedResponse)) {
                Log::info('Returned pallet packing response from cache ' . jsonEncode($cachedFormattedResponse));
                return $cachedFormattedResponse;
            }
        }


        $this->getAndSet3dBinResponse();

        // Storing cached response in DB to get later if the request matches
        if (!blank($this->packagingRequest)) {
            $this->storeCachedResponseInDB([
                'payload' => $this->packagingRequest,
                'response' => $this->finalBoxesForWs,
                'type' => 2,
                'store_id' => $this->shopId,
            ]);
        }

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
            if ($itemsDetail['is_ltl'] == 1 ||
                (new LtlCompileQuotes())->isSmallEligibleForLtl($itemsDetail, $this->weightThresholdSettings['weight_threshold_limit'] ?? null)) {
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
        $eligiblePallet = $this->getEligiblePalletUpdated($itemsDetail['items']);
        $items = $this->getItems($itemsDetail['items'], $locId, $eligiblePallet);

        if (empty($items)) {
            return [];
        }
        $request['items'] = $items;
        $request['pallet'] = $eligiblePallet;


        return ['endpoint' => $endPoint,
            'request' => 'query=' . jsonEncode($request), 'headers' => []];
    }

    /**
     * @param $itemsDetail
     * @param $locId
     * @param null $provider
     * @return array
     */
    public function getItems($itemsDetail, $locId, $palletEligible)
    {
        $items = [];
        $palletMaxWeight = $palletEligible['max_wg'] ?? 0;
        foreach ($itemsDetail as $item) {

            /*
               * If item ship as ==1
               * Means ON product settings customer have selected item as own package
             */
            if ($item['pallet_item_ship_as'] == 1) {
                $this->setOwnPackagedItem($item, $locId, 'Ship as own handling unit');
                /*
              * If item ship as ==2
              * Means ON product settings customer have selected item as multi package
                  */
            } elseif ($item['pallet_item_ship_as'] == 2) {
                $this->setMultiPackagedItem($item, $locId);
                //Added this condition if there are no boxes defined for multi handling unit product
                if (isset($this->finalBoxesForWs[$locId]['error']) && $this->finalBoxesForWs[$locId]['error'] == Constant::SEVERE_BOXING_ERROR) {
                    $this->finalBoxesForWs[$locId]['boxes'] = [];
                    $this->finalBoxesForWs[$locId]['unpacked'] = [];
                    return [];
                }

            } else if (($item['length'] == null || $item['length'] == 0) ||
                ($item['width'] == null || $item['width'] == 0) ||
                ($item['height'] == null || $item['height'] == 0)
            ) {
                $this->setOwnPackagedItem($item, $locId, 'weight_based');
            } elseif ($palletMaxWeight < $item['weight']) {
                $this->setOwnPackagedItem($item, $locId, 'Not Packed');
                //Item is ready to be requested for pallet packing
            } else {

                $productSettingsId = $item['id'];
                $items[$productSettingsId] = $this->getItemDetailForPackaging($item);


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
            //Passes freight class as well for pallet packing in own package and multi package case
            $boxDetail['freight_class'] = $item['freight_class'] ?? '';

            $boxDetail['weight'] = $item['weight'] ?? '';
            $boxDetail['id'] = $type == "weight_based" ? 'weight_based' : 'own_package';
            $boxDetail['box_type'] = $type;

            $itemDetail = $boxDetail;
            $itemDetail['id'] = $item['id'] ?? '';
            $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
            $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
            $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;
        }
    }

    public function setMultiPackagedItem($item, $locId)
    {
        $productBoxes = BoxSizes::getBoxesOfProductWithId($item['id'], true);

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
                    $boxDetail = ['length' => $box['length'] ?? '', 'freight_class' => $box['freight_class'] ?? '', 'width' => $box['width'] ?? '', 'height' => $box['height'] ?? '', 'weight' => $box['max_weight'] ?? 0, 'id' => $box['id'] ?? ''];
                    $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);

                    $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
                    $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;

                }

            }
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
        //4 means customer selected pallet to allow vertically on product settings
        $sbsItem['vr'] = isset($item['pallet_item_ship_as']) && $item['pallet_item_ship_as'] == 4;
        return $sbsItem;

    }


    /**
     * Gets ELigilble Pallet
     * @param $items
     * @return array
     */
    protected function getEligiblePalletUpdated($items)
    {
        $i = count($items);
        $foundPalletKey = -1;
        $skipKeys = [];

        while ($foundPalletKey == -1 && $i > 0) {

            $dimensionsArray = [];
            $weightArray = [];

            foreach ($items as $key => $lineItem) {

                if (isset($lineItem['pallet_item_ship_as']) &&
                    ($lineItem['pallet_item_ship_as'] == 2 || $lineItem['pallet_item_ship_as'] == 1)) {
                    continue;
                }

                if (in_array($key, $skipKeys)) {
                    continue;
                }

                $dimensionsArray[$key] = $lineItem['length'];
                $dimensionsArray[$key . '_w'] = $lineItem['width'];
                $weightArray[$key] = $lineItem['weight'] ?? 0;

                if (isset($lineItem['pallet_item_ship_as']) && $lineItem['pallet_item_ship_as'] == 4) {
                    $dimensionsArray[$key . '_h'] = $lineItem['height'];
                }
            }

            arsort($dimensionsArray);
            arsort($weightArray);

            $dimensions = array_values($dimensionsArray);
            $weights = array_values($weightArray);

            if (empty($dimensions)) {
                break;
            }

            $squareInches = 0;
            $weightCheck = FALSE;

            foreach ($this->storePallets as $key => $pallet) {
                $palletWeight = $pallet['max_weight'] - $pallet['box_weight'];
                if ((($dimensions[0] <= $pallet['width'] && $dimensions[1] <= $pallet['length']) || ($dimensions[1] <= $pallet['width'] && $dimensions[0] <= $pallet['length']))
                    && ($squareInches == 0 || $squareInches > ($pallet['width'] * $pallet['length']))) {

                    $weightCheck = TRUE;
                    if ($palletWeight >= $weights[0]) {
                        $foundPalletKey = $key;
                        $squareInches = $pallet['width'] * $pallet['length'];
                    }
                }
            }

            if ($weightCheck) {
                $skipKeys[] = key($weightArray);
            } else {
                $firstKeyArray = explode('_', key($dimensionsArray));
                $skipKeys[] = $firstKeyArray[0];
            }
            $i--;

        }

        $selectedPallet = [];
        if ($foundPalletKey != -1) {
            $selectedPallet = $this->getSelectedPallet($this->storePallets[$foundPalletKey]);
        }


        return $selectedPallet;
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
            "h" => $pallet['max_height'] - $pallet['height'], // This is Max height
            "id" => $pallet['id'],
            "max_wg" => $pallet['max_weight'] - $pallet['box_weight'],
        ];
    }


    public function getAndSet3dBinResponse()
    {
        if (empty($this->packagingRequest)) {
            return null;
        }
        Log::info('Pallet Packaging Request ' . jsonEncode($this->packagingRequest));
        $curlResponse = $this->boxingMultiCurl($this->packagingRequest);
        Log::info('Pallet Packaging Response ' . jsonEncode($curlResponse));
        $this->formatResponse($curlResponse);

    }


    public function formatResponse($curlResponse)
    {
        foreach ($curlResponse as $locIdWithType => $response) {
            $locIdWithType = explode('-', $locIdWithType);
            $locId = $locIdWithType[0];
            $type = $locIdWithType[1];
            // Adding Entry of transactions to addon_transactions table
            $this->saveTransactionOfSbs();
            $response = jsonDecode($response, true);
            $this->setPackagingResponse($response['response'] ?? [], $locId, $type);
        }


    }

    public function saveTransactionOfSbs()
    {
        AddonTransactions::saveTransaction($this->storeAddonId, $this->perTransactionCharge);
    }


    public function setPackagingResponse($response, $locId, $type = null)
    {
        if (isset($response['pallets_packed']) && !blank($response['pallets_packed'])) {
            $this->setPackedItems3dBinResponse($response['pallets_packed'], $locId);
        }
        if (isset($response['not_packed_items']) && !blank($response['not_packed_items'])) {
            $this->setUnPackedItems3dBinResponse($response['not_packed_items'], $locId);
        }

    }


    /**
     * @param $bins
     * @param $locId
     * @param $type
     * @return void
     */
    public function setPackedItems3dBinResponse($bins, $locId)
    {
        $bins = $this->addBoxWeightInPackedBinsWeight($bins);
        data_fill($bins, '*.pallet_data.box_type', 'packed');
        $this->finalBoxesForWs[$locId]['boxes'] = !empty($this->finalBoxesForWs[$locId]['boxes']) ? array_merge($this->finalBoxesForWs[$locId]['boxes'], $bins) : $bins;
        $this->finalBoxesForWs[$locId]['packed'] = !empty($this->finalBoxesForWs[$locId]['packed']) ? array_merge($this->finalBoxesForWs[$locId]['packed'], $bins) : $bins;


    }


    /**
     * @param $bins
     * @return array
     */
    public function addBoxWeightInPackedBinsWeight($bins)
    {
        $formattedBins = [];
        $collectionOfBoxes = collect($this->storePallets);
        foreach ($bins as $bin) {
            $binData = $collectionOfBoxes->where('id', $bin['pallet_data']['id'])->first();
            $bin['pallet_data']['comulative_weight'] = !empty($binData['box_weight']) ? $bin['pallet_data']['weight'] + $binData['box_weight'] : $bin['pallet_data']['weight'];
            $bin['pallet_data']['h'] = !empty($binData['height']) ? $bin['pallet_data']['h'] + $binData['height'] : $bin['pallet_data']['h'];
            $bin['pallet_data']['pallet_name'] = !empty($binData['name']) ? $binData['name'] : "";
            $formattedBins[] = $bin;
        }
        return $formattedBins;
    }


    /**
     * @param $unPackedItems
     * @param $locId
     * @return void
     */
    public function setUnPackedItems3dBinResponse($unPackedItems, $locId)
    {
        foreach ($unPackedItems as $item) {
            for ($i = 0; $i < $item['q']; $i++) {
                $boxDetail['length'] = $item['d'] ?? '';
                $boxDetail['width'] = $item['w'] ?? '';
                $boxDetail['height'] = $item['h'] ?? '';
                $boxDetail['weight'] = $item['wg'] ?? '';
                $boxDetail['id'] = 'own_package';
                $boxDetail['box_type'] = 'Not Packed';

                $itemDetail = $boxDetail;
                $itemDetail['id'] = $item['id'] ?? '';
                $itemDetail['q'] = 1;

                $detail = $this->arrayFormatOf3dBinResponse($boxDetail, $itemDetail);
                $this->finalBoxesForWs[$locId]['boxes'][] = $detail;
                $this->finalBoxesForWs[$locId]['unpacked'][] = $detail;

            }

        }
    }


    public function arrayFormatOf3dBinResponse($boxDetail = [], $itemDetail = [])
    {
        $arr = array(
            "pallet_data" => array(
                "w" => $boxDetail['width'] ?? '',
                "h" => $boxDetail['height'] ?? '',
                "d" => $boxDetail['length'] ?? '',
                "freight_class" => $boxDetail['freight_class'] ?? '',
                "id" => $boxDetail['id'] ?? '',
                "used_space" => 100,
                "weight" => $boxDetail['weight'] ?? '',
                "box_type" => $boxDetail['box_type'] ?? 'unpacked',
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

        $detail['pallet_pack_enabled'] = true;
        $detail['pallet_packaging'] = $palletPackDetails;
        return $detail;
    }
}

