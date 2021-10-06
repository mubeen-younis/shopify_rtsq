<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Http\Controllers\SettingsController;
use App\Http\Traits\ProvidersHelperTrait;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\ProductSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OrderDetailController extends Controller
{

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
        $shipments = $this->getOrderWidgetDetails($orderWidgetDataDb);
        if (blank($installedProviderId) && isset($shipments['multi_provider_order_widget'])) {
            $notes = $this->getMultiProviderOrderWidgetData($orderWidgetDataDb, $shipments);
            /////////////////////////////////////
        } else {
            $providerDetails = $this->getProviderDetails($installedProviderId);
            $shipmentsData = $this->formatShipmentsData($providerDetails, $shipments);
        }
    }

    public function formatShipmentsData($providerDetails, $shipments)
    {
        dd(1234, $providerDetails, $shipments);
    }

    public function getOrderWidgetDetails($orderWidgetDataDb)
    {
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

        if (blank($orderWidgetDataIndex)) {
            return false;
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

        return $orderWidgetDataIndex['order_widget_details'] ?? false;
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
