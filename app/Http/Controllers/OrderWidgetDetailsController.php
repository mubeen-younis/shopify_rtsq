<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Traits\OrderWidgetHelperTrait;
use App\Models\InstalledProviders;
use App\Models\Locations;
use App\Models\OrderWidgetService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OrderWidgetDetailsController extends Controller
{
    use OrderWidgetHelperTrait;

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getDetails(Request $request)
    {
        // Get the order id from the request.
        $shop = $request->store_url;
        $orderId = $request->order_id ?? null;
        if (!blank($orderId)) {
            // Now we will get details of order from shopify
            $orderDetails = $this->getOrderDetailsFromShopify($orderId, $shop);
            if (!isset($orderDetails['errors'])) {
                $uuidCode = $orderDetails['order']['shipping_lines'][0]['code'] ?? null;
                $orderName = $orderDetails['order']['name'] ?? null;
                if (!blank($uuidCode)) {
                    // getting order widget data from the database
                    $orderWidgetDataDb = OrderWidgetService::getOrderWidgetData($uuidCode);

                    if (!blank($orderWidgetDataDb)) {
                        //updating order id in database
                        OrderWidgetService::updateOrderId($orderWidgetDataDb['id'], $orderId);
                        $shipments = $this->getOrderWidgetDetails($orderWidgetDataDb);
                        $notes = $this->formatShipmentData($shipments, $orderWidgetDataDb);

                        //return the final array.
                        return responseContent(arrayOfResponse(false, '', ['shipments' => $notes, 'order_name' => $orderName, 'order_id' => $orderId]));


                    }
                    Log::info('No order widget data found from database');
                    return responseContent(arrayOfResponse(true, 'No order widget data found from database'), 401);

                }
                Log::info('UUID Code from Shopify is Empty: ');
                return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify because code not found'), 401);

            }
            Log::info('Could Not get Order Details from Shopify against Order Id' . json_encode($orderDetails));
            return responseContent(arrayOfResponse(true, 'Could not get details of order from shopify'), 401);
        }

        return responseContent(arrayOfResponse(true, 'Order Id not found'), 401);
    }


    public function formatShipmentData($shipments, $orderWidgetDataDb)
    {
        $notes = [];
        if (blank($orderWidgetDataDb['installed_provider_id']) && isset($shipments['multi_provider_order_widget'])) {
            $notes = $this->getMultiProviderOrderDetails($orderWidgetDataDb, $shipments);
            /////////////////////////////////////
        } else {
            $providerClass = $this->getProviderClass($orderWidgetDataDb);
            $extraParams = ['packaging_id' => $orderWidgetDataDb['packaging_id'] ?? null];
            if (!blank($shipments) && !blank($providerClass)) {
                $notes = $providerClass::getProviderOrderDetails($shipments, $extraParams);
            }
        }
        return $notes;
    }


    public function getOrderDetailsFromShopify($orderId, $shop)
    {
        $details = (new ShopifyFunctions())->getOrderById($orderId, $shop);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);
        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        return $shopifyResponse;
    }

}
