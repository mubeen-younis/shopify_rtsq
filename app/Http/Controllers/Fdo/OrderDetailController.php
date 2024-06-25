<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Http\Controllers\SettingsController;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\ProductSettings;
use App\Models\QuoteSettings;
use App\Models\StoreQuoteRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class OrderDetailController extends Controller
{

    protected $orderWidgetData;
    protected $checkoutServiceDetails;
    protected $quotesResponse;
    protected $packagingId;


    public function __construct()
    {
        $this->orderWidgetData = [];
        $this->checkoutServiceDetails = [];
        $this->quotesResponse = [];
        $this->packagingId = null;
    }


    /**
     * @param Request $request
     * @param $orderId
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getOrderDetail(Request $request, $orderId)
    {
        if (blank($orderId)) {
            return fdoError('Required parameters are missing', 403);
        }
        $orderWidgetDataDb = OrderWidgetService::getOrderWidgetDataForFdo($orderId);
        if (blank($orderWidgetDataDb)) {
            return fdoError('Order data not found', 404);
        }

        $orderWidgetDetails = $this->formatOrderData($orderWidgetDataDb);
        return fdoSuccess($orderWidgetDetails);
    }


    /**
     * @param $orderWidgetDataDb
     * @return array
     */
    public function formatOrderData($orderWidgetDataDb)
    {
        $this->packagingId = $orderWidgetDataDb['packaging_id'] ?? null;
        $installedProviderId = $orderWidgetDataDb['installed_provider_id'] ?? null;
        $quoteRequestId = $orderWidgetDataDb['store_quote_request_id'] ?? null;
        $this->setQuotesResponse($quoteRequestId);
        $this->setOrderWidgetDetails($orderWidgetDataDb);

        if (blank($installedProviderId) && isset($this->orderWidgetData['multi_provider_order_widget'])) {
            $shipmentsData = $this->getMultiProviderOrderWidgetData();
            /////////////////////////////////////
        } else {
            $providerDetails = $this->getProviderDetails($installedProviderId);
            $orderWidgetData = $this->orderWidgetData;
            $shipmentsData = $this->formatShipmentsData($providerDetails, $orderWidgetData);
        }
        return $shipmentsData;
    }


    /**
     * @param $orderWidgetDataDb
     * @return array
     */
    public function setOrderWidgetDetails($orderWidgetDataDb)
    {
        $this->checkoutServiceDetails = [];
        $this->orderWidgetData = [];
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

        if (blank($orderWidgetDataIndex)) {
            return [];
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);
        $this->checkoutServiceDetails = Arr::except($orderWidgetDataIndex, ['order_widget_details']);
        $this->orderWidgetData = $orderWidgetDataIndex['order_widget_details'] ?? [];

    }

    /**
     * @param $id
     */
    public function setQuotesResponse($id)
    {
        $this->quotesResponse = StoreQuoteRequest::getQuotesResponse($id);
    }


    /**
     * Returns formatted shipments data
     * @param $providerDetails
     * @return array
     */
    public function formatShipmentsData($providerDetails, $shipmentsData)
    {
        $formattedData = [];
        $quoteSettings = $this->getQuoteSettings($providerDetails);
        foreach ($shipmentsData as $locId => $shipment) {
            $data['ship_details'] = $this->getShipDetails($locId, $providerDetails, $shipment);
            $data['ship_details']['items'] = $this->getItemDetails($providerDetails, $shipment);
            $data['carrier_type'] = $providerDetails['type'] == 1 ? 'small' : 'ltl';

            // Type 2 is for ltl carriers
            if ($providerDetails['type'] == 2) {
                $data['handling_unit_weight'] = $quoteSettings['weight_of_handling_unit'] ?? null;
                $data['max_weight_per_handling_unit'] = $quoteSettings['max_weight_per_handling_unit'] ?? null;
                $data['handling_unit_details'] = $this->getHandlingUnitDetails($locId, $providerDetails, $shipment);

            }

            $formattedData[$locId] = $data;

        }
        return $formattedData;
    }

    /**
     * Returns quote settings of installed provider
     * @param $providerDetails
     * @return array|mixed
     */
    public function getQuoteSettings($providerDetails)
    {
        if (blank($providerDetails)) {
            return [];
        }
        $quoteSettings = QuoteSettings::getQuoteSettingsByInsId($providerDetails['installed_provider_id']);
        if (blank($quoteSettings)) {
            return [];
        }
        return jsonDecode($quoteSettings->settings, true);
    }


    /**
     * @param $locId
     * @param $providerDetails
     * @param $shipment
     * @return array
     */
    public function getShipDetails($locId, $providerDetails, $shipment)
    {
        $shipDetails = [];
        $shipDetails['ship_price'] = $shipment['service']['total_price'] ?? null;
        $shipDetails['ship_type'] = preg_replace('/[0-9]+/', '', trim($locId)) == 'd' ? 'Dropship' : 'Warehouse';
        $shipDetails['app_id'] = $providerDetails['id'] ?? null;
        $shipDetails['app_name'] = $providerDetails['name'] ?? null;
        $shipDetails['carrier_name'] = $providerDetails['name'] ?? null;
        $shipDetails['address'] = $this->getOriginDetails($shipment['origin'], $locId);
        $shipDetails['accessorials'] = $this->getAccesorials($shipment['origin'], $shipment['service']['accessorials']);
        $shipDetails['service_name'] = $this->checkoutServiceDetails['service_name'] ?? null;
        $shipDetails['quote_id'] = "";
        $shipDetails['account_number'] = null;
        $shipDetails['hold_at_terminal_info'] = [];
        $shipDetails['product_level_markup'] = null;
        $shipDetails['loc_code'] = $locId;
        if ($providerDetails['type'] == 1) {
            $shipDetails['packing_detail'] = FdoPackaging::getPackagingDetail($locId, $this->packagingId);
        }

        if ($providerDetails['type'] == 2) {
            $shipDetails['packing_detail'] = FdoPackaging::getPalletPackagingDetail($locId, $this->packagingId);
        }

        return $shipDetails;
    }


    /**
     * @param $origin
     * @return mixed
     */
    public function getOriginDetails($origin, $locId = "")
    {
        $origin['postal_code'] = $origin['zip_code'];
        unset($origin['zip_code']);
        $locationDetail = ProvidersHelperTrait::getOriginFromLocId($locId);

        //Adds street address and nickname for FDO
        if (!blank($locationDetail)) {
            $origin['street_address'] = $locationDetail['street_address'] ?? "";
            $origin['nickname'] = $locationDetail['nickname'] ?? "";
        }

        return $origin;
    }


    /**
     * @param $accessorials
     * @return mixed
     */
    public function getAccesorials($originDetails, $accessorials)
    {
        $accs = [];
        $accs['residential'] = in_array('R', $accessorials);
        $accs['liftgate'] = in_array('L', $accessorials);
        $accs['hazmat'] = isset($originDetails['is_hazardous']) && $originDetails['is_hazardous'] == 0 ? false : true;
        return jsonEncode($accs);
    }


    /**
     * @param $providerDetails
     * @param $shipment
     * @return mixed
     */
    public function getItemDetails($providerDetails, $shipment)
    {
        $formattedItems = [];
        foreach ($shipment['items'] as $item) {
            $item['product_widht'] = $item['width'] ?? "";
            $item['product_height'] = $item['height'];
            $item['product_length'] = $item['length'];
            $item['product_weight'] = $item['weight'];
            $item['ship_as_own_package'] = $item['item_ship_as'];
            $item['allow_v_rotate'] = $item['allow_vertically'];
            $filtered = Arr::except($item, ['weight', 'height', 'length', 'weight', 'item_ship_as', 'allow_vertically']);
            $filtered['price'] = $item['price'] ?? 0;
            $formattedItems[] = $filtered;
        }
        return $formattedItems;

    }


    /**
     * @param $locId
     * @param $providerDetails
     * @param $shipment
     * @return array|mixed
     */
    public function getHandlingUnitDetails($locId, $providerDetails, $shipment)
    {

        $providerIndex = $providerDetails['route'] . '-' . $providerDetails['installed_provider_id'];
        $providerWsResponse = $this->quotesResponse[$providerIndex][$locId] ?? [];
        if (blank($providerWsResponse)) {
            return [];
        }
        $providerWsResponse = jsonDecode($providerWsResponse, true);
        if (isset($providerWsResponse['debug'])) {
            return $providerWsResponse['debug'];
        } elseif (isset($providerWsResponse['DEBUG'])) {
            return $providerWsResponse['DEBUG'];
        } elseif (isset($providerWsResponse['fdo_handling_unit'])) {
            return $providerWsResponse['fdo_handling_unit'];
        }
        return [];
    }


    public function getMultiProviderOrderWidgetData()
    {
        $shipmentsData = [];
        $multiProviderData = $this->orderWidgetData['multi_provider_order_widget'] ?? [];
        if (blank($multiProviderData)) {
            return [];
        }
        foreach ($multiProviderData as $instProvId => $provShipments) {
            $providerDetails = $this->getProviderDetails($instProvId);
            $shipmentsData = array_merge($shipmentsData, $this->formatShipmentsData($providerDetails, $provShipments));
        }
        return $shipmentsData;
    }


    /**
     * @param $installedProviderId
     * @return array
     */
    public function getProviderDetails($installedProviderId)
    {
        $providerDetail = InstalledProviders::getProviderDetailsForFdo($installedProviderId);
        return $providerDetail;
    }
}
