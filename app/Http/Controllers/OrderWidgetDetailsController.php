<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OrderWidgetDetailsController extends Controller
{
    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getDetails(Request $request)
    {
        // Get the order id from the request.
        $shop = $request->store_url;
        $orderId = $request->order_id??null;
        if(blank($orderId)){
            return responseContent(arrayOfResponse(true, 'Order Id not found'), 401);
        }

        // Now we will get details of order from shopify
        $orderDetails = (new self)->getOrderDetailsFromShopify($orderId,$shop);
        if (isset($orderDetails['errors'])) {
            Log::info('Could Not get Order Details from Shopify against Order Id' . json_encode($orderDetails));
            return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify'), 401);
        }
        $uuidCode = $orderDetails['order']['shipping_lines'][0]['code']??null;
        $orderName = $orderDetails['order']['name']??null;
        if(blank($uuidCode)){
            Log::info('UUID Code from Shopify is Empty: ');
            return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify because code not found'), 401);
        }

        // getting order widget data from the database
        $orderWidgetData = OrderWidgetService::getOrderWidgetData($uuidCode);

        if(blank($orderWidgetData)){
            Log::info('No order widget data found from database');
            return responseContent(arrayOfResponse(true, 'No order widget data found from database'), 401);
        }

        //updating order id in database

        OrderWidgetService::updateOrderId($orderWidgetData['id'],$orderId);

        $orderWidgetDataIndex = $orderWidgetData['order_widget_data']?? null;

        if(blank($orderWidgetDataIndex)) {
            Log::info('No order widget data found in the order_widget_index - column'.json_encode($orderWidgetData));
            return responseContent(arrayOfResponse(true, 'No order widget data found in order_widget_index - column from database'), 401);

        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

        $shipments = $orderWidgetDataIndex['order_widget_details'] ?? null;

        $installedProviderId = $orderWidgetData['installed_provider_id'];
        $provider = InstalledProviders::getRouteIdByInstProviderId($installedProviderId);
        $providerClass = SettingsController::getProviderClass($provider);
        if (!class_exists($providerClass)) {
            Log::info('Class Not Found - Order Widget Request' . $providerClass);
            return response(true, 200);
        }

        $notes = $providerClass::getProviderOrderWidgetData($shipments);

        //return the final array.
        return response()->json(['shipments' => $notes, 'order_name' => $orderName, 'order_id' => $orderId]);
    }

    public function getOrderDetailsFromShopify($orderId,$shop){
        $details = (new ShopifyFunctions())->getOrderById($orderId,$shop);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);

        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        return $shopifyResponse;
    }

}
