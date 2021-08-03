<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\InstalledProviders;
use App\Models\Locations;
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

                        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

                        if (!blank($orderWidgetDataIndex)) {
                            $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

                            $shipments = $orderWidgetDataIndex['order_widget_details'] ?? null;

                            $notes = $this->formatShipmentData($shipments);

                            //return the final array.
                            return responseContent(arrayOfResponse(false, '', ['shipments' => $notes, 'order_name' => $orderName, 'order_id' => $orderId]));

                        }
                        return responseContent(arrayOfResponse(true, 'No order widget data found in order_widget_index - column from database'), 401);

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

    /**
     * Format the address string
     *
     * @param $address
     *
     * @return string
     */
    public function formatAddressString($shipmentId, $origin)
    {
        $address = $origin;
        $addrString = '';

        $locationId = (int)filter_var($shipmentId, FILTER_SANITIZE_NUMBER_INT);

        $location = Locations::getDropship($locationId);

        $addrString .= preg_replace('/[0-9]+/', '', trim($shipmentId)) == 'd' ? 'Dropship' : 'Warehouse';
        // Adding a separator after shipment type - Warehouse or Dropship
        $addrString .= ' - ';
        $addrString .= $location['nickname'] ?? '';
        // Inserting comma after nickname or type of origin
        $addrString .= ', ';

        $addrString .= !empty($address['city']) ? $address['city'] . ' ' : '';
        $addrString .= isset($address['state']) ? $address['state'] . ' ' : '';
        $addrString .= !empty($address['zip_code']) ? $address['zip_code'] : '';//zipcode
        // Inserting comma before country if it is present
        $addrString .= !empty($address['country']) ? ', ' . $address['country'] : '';//zipcode

        return $addrString;
    }

    public function formatShipmentData($shipments)
    {

        if (!empty($shipments)) {
            $newShipments = collect($shipments);
            $final = $newShipments->map(function ($shipment, $key) {
                // $shipmentCount = (int)array_search($key, array_keys($shipments));
                $origin = $shipment['origin'] ?? null;
                $hazardous = [];
                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $hazardous[] = 'Hazardous Material';
                }

                $origin = $origin ? $this->formatAddressString($key, $origin) : '';
                $service = $shipment['service'];
                $serviceName = $service['service_name'] . ' ' . $this->formatPriceString($service);
                $accessorials = $this->getAccessorials($service);
                $accessorials = array_merge($accessorials, $hazardous);
                $items = $this->formatItems($shipment['items']);

                $shipment['origin'] = $origin;
                $shipment['service'] = $serviceName;
                $shipment['accessorial'] = $accessorials;
                $shipment['items'] = $items;

                return $shipment;

            });
            return array_values($final->toArray());
        }

        Log::info('No shipments found in order_widget_details');
        return [];
    }

    public function formatItems($items)
    {
        $itemsArr = [];
        foreach ($items as $key1 => $item) {
            $itemsArr[] = $item['quantity'] . ' x ' . addslashes($item['name']);
        }

        return $itemsArr;
    }

    public function getAccessorials($serviceDetail)
    {
        $accessorials = isset($serviceDetail['accessorials']) ? $serviceDetail['accessorials'] : [];

        $deliveryLabels = [
            'R' => 'Residential Delivery',
            'L' => 'Lift Gate Delivery',
            'limitedAccess' => 'Limited Access Delivery',
            'notifyBeforeDelivery' => 'Notify Before Delivery',
            'hazmat' => 'Hazardous Material',
            'special_handling' => 'Additional Handling',
            'resPickup' => 'Residential Pickup',
            'lfgPickup' => 'Lift Gate Pickup',
            'tailgate' => 'Tailgate Delivery',
            'insideDelivery' => 'Inside Delivery',
            'T' => ''
        ];

        $accessorial = [];
        foreach ($accessorials as $value) {
            if (empty($value))
                continue;
            $value = trim($value);
            // Added For Hold At Terminal
            if ($value == "T") {
                $accessorial[] = $serviceDetail['description'];
            } else {
                $accessorial[] = $deliveryLabels[trim($value)];
            }
        }
        return $accessorial;
    }

    public function formatPriceString($value)
    {
        $priceString = '';
        if (isset($value['total_price'])) {
            #changed to following
            $priceString .= $value['total_price'] == 0 ? '$00' : '$' . number_format($value['total_price'], 2);
        }
        return $priceString;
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
