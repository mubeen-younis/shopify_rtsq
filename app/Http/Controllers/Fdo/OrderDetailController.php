<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Http\Controllers\SettingsController;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\ProductSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

class OrderDetailController extends Controller
{

    protected $orderWidgetData;
    protected $checkoutServiceDetails;
    protected $quotesResponse;

    public function __construct()
    {
        $this->orderWidgetData = [];
        $this->checkoutServiceDetails = [];
        $this->quotesResponse = [];
    }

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


    public function formatOrderData($orderWidgetDataDb)
    {
        $packagingId = $orderWidgetDataDb['packaging_id'] ?? null;
        $installedProviderId = $orderWidgetDataDb['installed_provider_id'] ?? null;
        $quoteRequestId = $orderWidgetDataDb['store_quote_request_id'] ?? null;
        $this->setOrderWidgetDetails($orderWidgetDataDb);
        if (blank($installedProviderId) && isset($this->orderWidgetData['multi_provider_order_widget'])) {
            $this->orderWidgetDataData = $this->getMultiProviderOrderWidgetData($this->orderWidgetData);
            /////////////////////////////////////
        } else {
            $providerDetails = $this->getProviderDetails($installedProviderId);
            $shipmentsData = $this->formatShipmentsData($providerDetails);
        }
        return $shipmentsData;
    }

    public function formatShipmentsData($providerDetails)
    {
        $formattedData = [];
        foreach ($this->orderWidgetData as $locId => $shipment) {
            $data['ship_details'] = $this->getShipDetails($locId, $providerDetails, $shipment);
            $data['ship_details']['items'] = $this->getItemDetails($providerDetails, $shipment);
            $data['carrier_type'] = $providerDetails['type'] == 1 ? 'small' : 'ltl';
            $data['handling_unit_weight'] = null;
            $data['max_weight_per_handling_unit'] = null;
            $data['handling_unit_details'] = $this->getHandlingUnitDetails($providerDetails, $shipment);
            $formattedData[$locId] = $data;

        }
        return $formattedData;
    }


    public function getShipDetails($locId, $providerDetails, $shipment)
    {
        $shipDetails = [];
        $shipDetails['ship_price'] = $shipment['service']['total_price'] ?? null;
        $shipDetails['ship_type'] = preg_replace('/[0-9]+/', '', trim($locId)) == 'd' ? 'Dropship' : 'Warehouse';
        $shipDetails['app_id'] = $providerDetails['id'] ?? null;
        $shipDetails['app_name'] = $providerDetails['name'] ?? null;
        $shipDetails['address'] = $this->getOriginDetails($shipment['origin']);
        $shipDetails['accessorials'] = $this->getAccesorials($shipment['service']['accessorials']);
        $shipDetails['service_name'] = $this->checkoutServiceDetails['service_name'] ?? null;
        $shipDetails['quote_id'] = "";
        $shipDetails['account_number'] = null;
        $shipDetails['hold_at_terminal_info'] = [];
        $shipDetails['product_level_markup'] = null;
        $shipDetails['loc_code'] = $locId;
        return $shipDetails;
    }

    public function getOriginDetails($origin)
    {

        return $origin;
    }


    public function getAccesorials($accessorials)
    {
        return $accessorials;
    }


    public function getItemDetails($providerDetails, $shipment)
    {
        return $shipment['items'];
    }


    public function getHandlingUnitDetails($providerDetails, $shipment)
    {
        return [];
    }

    public function setOrderWidgetDetails($orderWidgetDataDb)
    {
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

        if (blank($orderWidgetDataIndex)) {
            return false;
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);
        $this->checkoutServiceDetails = Arr::except($orderWidgetDataIndex, ['order_widget_details']);
        $this->orderWidgetData = $orderWidgetDataIndex['order_widget_details'] ?? false;

    }


    public function getMultiProviderOrderWidgetData($orderWidgetDataDb, $shipmentsData)
    {
        $multiProviderData = $shipmentsData['multi_provider_order_widget'] ?? [];
        if (blank($multiProviderData)) {
            return null;
        }
        $notes = [];
        $shipmentCount = 0;
        foreach ($multiProviderData as $instProvId => $provShipments) {
            $providerClass = ProvidersHelperTrait::getProviderClassByInsProvId($instProvId);
            if (blank($providerClass)) {
                return null;
            }
            foreach ($provShipments as $locId => $shipment) {
                $shipments = [];
                $shipmentCount = $shipmentCount + 1;
                $shipments[$locId] = $shipment;
                $extraParams = ['packaging_id' => $orderWidgetDataDb['packaging_id'] ?? null,
                    'shipment_count' => $shipmentCount];
                $providerData = $providerClass::getProviderOrderWidgetData($shipments, $extraParams);
                if (!blank($providerData)) {
                    $notes = array_merge($notes, $providerData);
                }

            }
        }
        return $notes;
    }


    public function getProviderDetails($installedProviderId)
    {
        $providerDetail = InstalledProviders::getProviderDetailsForFdo($installedProviderId);
        return $providerDetail;
    }
}
