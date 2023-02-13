<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\BoxSizes;
use App\Models\PackagingDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class PackagingDetailController extends Controller
{

    protected $formattedPackagingData = [];
    protected $formattedPalletPackagingData = [];


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getPackagingDetails(Request $request)
    {
        // Get the order id from the request.
        $shop = $request->store_url;
        $orderId = $request->order_id ?? null;
        if (blank($orderId)) {
            return responseContent(arrayOfResponse(true, 'Order Id not found'));
        }
        // Now we will get details of order from shopify
        $orderDetails = $this->getOrderDetailsFromShopify($orderId, $shop);
        if (isset($orderDetails['errors'])) {
            Log::info('Could Not get Order Details from Shopify against Order Id' . jsonEncode($orderDetails));
            return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify'));
        }

        $uuidCode = $orderDetails['order']['shipping_lines'][0]['code'] ?? null;
        $orderName = $orderDetails['order']['name'] ?? null;
        if (blank($uuidCode) || !Str::isUuid($uuidCode)) {
            Log::info('UUID Code from Shopify is Empty Or Not Valid : ' . $uuidCode);
            return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify because code not found'));
        }
        // getting order widget data from the database
        $packagingDataDb = PackagingDetail::getPackagingData($uuidCode);
        if (blank($packagingDataDb)) {
            return responseContent(arrayOfResponse(true, 'No packaging data found from database'));
        }

        $packagingData = jsonDecode($packagingDataDb['packaging_detail'], true);
        $palletPackagingData = jsonDecode($packagingDataDb['pallet_packaging_detail'], true);
        $orderWidgetData = jsonDecode($packagingDataDb['order_widget_data'], true);
        if (blank($packagingData) && blank($palletPackagingData)) {
            return responseContent(arrayOfResponse(true, '', ['message' => 'No packaging data']));

        }
        if ($this->errorExistInPackaging($packagingData) && $this->errorExistInPackaging($palletPackagingData)) {
            return responseContent(arrayOfResponse(true, '', ['message' => $packagingData['message'] ?? $palletPackagingData['message'] ?? '']));
        }
        $this->setFormattedPackagingData($packagingData, $orderWidgetData);
        $this->setFormattedPalletPackagingData($palletPackagingData, $orderWidgetData);
        return responseContent(arrayOfResponse(false, '', ['packaging_data' => $this->formattedPackagingData,
            'pallet_packaging_data' => $this->formattedPalletPackagingData, 'order_name' => $orderName, 'order_id' => $orderId]));

    }


    /**
     * @param $orderId
     * @param $shop
     * @return array|mixed
     */
    public function getOrderDetailsFromShopify($orderId, $shop)
    {
        $details = (new ShopifyFunctions())->getOrderById($orderId, $shop);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);
        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        return $shopifyResponse;
    }


    /**
     * @param $packagingData
     */
    public function setFormattedPalletPackagingData($packagingData, $orderWidgetData)
    {
        foreach ($packagingData as $locId => $data) {
            $serviceType = $orderWidgetData['order_widget_details'][$locId]['service']['service_type'] ?? "";
            $formattedData = $this->getFormattedPalletPackData($serviceType, $data);
            $this->formattedPalletPackagingData[] = $formattedData;
        }


    }


    /**
     * @param $serviceType
     * @param $data
     * @return array
     */
    public function getFormattedPalletPackData($serviceType, $data)
    {
        $formattedData = [];
        if (isset($data['packed']) && !blank($data['packed'])) {
            $formattedData['packed'] = $this->getPalletPackedData($data['packed']);
        }
        if (isset($data['unpacked']) && !blank($data['unpacked'])) {
            $unPackedAndWeightBasedData = $this->getUnPackedAndWeightbasedPalletData($data['unpacked']);
            if (isset($unPackedAndWeightBasedData['unpacked']) && !blank($unPackedAndWeightBasedData['unpacked'])) {
                $formattedData['unpacked'] = $unPackedAndWeightBasedData['unpacked'];
            }
            if (isset($unPackedAndWeightBasedData['weight_based']) && !blank($unPackedAndWeightBasedData['weight_based'])) {
                $formattedData['weight_based'] = $unPackedAndWeightBasedData['weight_based'];
            }
        }
        return $formattedData;
    }

    /**
     * @param $packagingData
     */
    public function setFormattedPackagingData($packagingData, $orderWidgetData)
    {
        foreach ($packagingData as $locId => $data) {
            $serviceType = $orderWidgetData['order_widget_details'][$locId]['service']['service_type'] ?? "";
            if (isset($data['error']) && $data['error'] == Constant::SEVERE_BOXING_ERROR) {
                return $formattedData['error'] = $data['message'] ? $data['message'] : Constant::BOXING_MSG;
            }
            $formattedData = $this->getPackagingDataFromServiceType($serviceType, $data);
            $this->formattedPackagingData[] = $formattedData;
        }


    }


    public function getPackagingDataFromServiceType($serviceType, $data)
    {

        $formattedData = [];

        /*Conditios are for USPS Box type packagings
           */
        if ($serviceType == "UFLAT") {
            $packedData = $data['UFLAT']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
            return $formattedData;
        }

        if ($serviceType == "UMEB") {
            $packedData = $data['UMEB']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
        } elseif ($serviceType == "customBoxes") {
            $packedData = $data['customBoxes']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
        }
        if (!blank($formattedData)) {
            return $formattedData;
        }

        if ($serviceType == "UPMB") {
            $packedData = $data['UPMB']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
        } elseif ($serviceType == "customBoxes") {
            $packedData = $data['customBoxes']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
        }
        if (!blank($formattedData)) {
            return $formattedData;
        }

        if ($serviceType == "customBoxes") {
            $packedData = $data['customBoxes']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
            return $formattedData;
        }

        /////////////////////

        /*Condition is for One Rate
           If the service selected on checkout if of one rate
           Need to display one rate packaging on packaging detail
           */

        if ($serviceType == Constant::ONE_RATE) {
            $packedData = $data['fedex_one_rate']['packed'] ?? [];
            if (!blank($packedData)) {
                $formattedData['packed'] = $this->getPackedData($packedData);
            }
        } else {
            if (isset($data['packed']) && !blank($data['packed'])) {
                $formattedData['packed'] = $this->getPackedData($data['packed']);
            }

            $canadaPostPackaging = $data['canada_post']['packed'] ?? [];
            if (!blank($canadaPostPackaging)) {
                $formattedData['packed'] = $this->getPackedData($canadaPostPackaging);
            }

            if (isset($data['unpacked']) && !blank($data['unpacked'])) {
                $unPackedAndWeightBasedData = $this->getUnPackedAndWeightbasedData($data['unpacked']);
                if (isset($unPackedAndWeightBasedData['unpacked']) && !blank($unPackedAndWeightBasedData['unpacked'])) {
                    $formattedData['unpacked'] = $unPackedAndWeightBasedData['unpacked'];
                }
                if (isset($unPackedAndWeightBasedData['weight_based']) && !blank($unPackedAndWeightBasedData['weight_based'])) {
                    $formattedData['weight_based'] = $unPackedAndWeightBasedData['weight_based'];
                }
            }
        }
        return $formattedData;

    }


    public function getPackedData($packedData)
    {
        $data = [];
        foreach ($packedData as $packed) {
            $boxName = BoxSizes::getBoxNickname($packed['bin_data']['id']);
            $packed['box_name'] = $boxName;
            foreach ($packed['items'] as $key => $item) {
                $packed['items'][$key]['image_separated'] = $this->replace3DBinUrl($item['image_separated']);
                $packed['items'][$key]['image_sbs'] = $this->replace3DBinUrl($item['image_sbs']);
            }
            $packed['image_complete'] = $this->replace3DBinUrl($packed['image_complete']);
            $data[] = $packed;
        }
        return $data;
    }

    public function replace3DBinUrl($url)
    {
        return str_replace([Constant::REPLACE_3D_URL,"https://images-us-east.api.3dbinpacking.com"], Constant::REPLACE_WITH_3D_URL, $url);
    }

    public function getUnPackedAndWeightbasedData($unPackedData): array
    {
        $data = [];
        foreach ($unPackedData as $unPacked) {
            if ($unPacked['bin_data']['id'] == "weight_based") {
                $data['weight_based'][] = $unPacked;
            } else {
                $data['unpacked'][] = $unPacked;
            }
        }
        return $data;
    }


    /**
     * Pallet Packed Data for pallet packaging
     * @param $packedData
     * @return array
     */
    public function getPalletPackedData($packedData)
    {
        $data = [];
        foreach ($packedData as $packed) {
            $boxName = BoxSizes::getBoxNickname($packed['pallet_data']['id']);
            $packed['image_complete'] = $this->replace3DBinUrl($packed['image_complete']);
            foreach ($packed['items'] as $key => $item) {
                $packed['items'][$key]['image_separated'] = $this->replace3DBinUrl($item['image_separated']);
                $packed['items'][$key]['image_sbs'] = $this->replace3DBinUrl($item['image_sbs']);
            }
            $packed['box_name'] = $boxName;
            $data[] = $packed;
        }
        return $data;
    }

    /**
     * @param $unPackedData
     * @return array
     */
    public function getUnPackedAndWeightbasedPalletData($unPackedData): array
    {
        $data = [];
        foreach ($unPackedData as $unPacked) {
            if ($unPacked['pallet_data']['id'] == "weight_based") {
                $data['weight_based'][] = $unPacked;
            } else {
                $data['unpacked'][] = $unPacked;
            }
        }
        return $data;
    }


    /**
     * @param $packaging
     * @return bool
     */
    public function errorExistInPackaging($packaging): bool
    {
        if (isset($packaging['error']) && $packaging['error'] == Constant::SEVERE_BOXING_ERROR) {
            return true;
        }
        return false;
    }
}
