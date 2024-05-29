<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Traits\OrderWidgetHelperTrait;
use App\Models\InstalledProviders;
use App\Models\Locations;
use App\Models\OrderWidgetService;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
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

            //Added this condition for test order details
            if (isset($request->dev_mode) && $request->dev_mode == "on") {
                $orderDetails = $this->testOrderDetails($request->code);
            }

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


    /**
     * @param $shipments
     * @param $orderWidgetDataDb
     * @return array|mixed
     */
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
                /*
                  * Ticket#
                  * Date May28,2024
                  * Added this block of code to show provider name in order widget*/
                if (!empty($notes) && is_array($notes)) {
                    //Appending app source name in order widget for order detail page
                    $notes[0] = self::appendSourceNameInOrderWidget(1, $orderWidgetDataDb['installed_provider_id'], Arr::first($notes), true);
                }
                //////////////---------//////////////////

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


    public function testOrderDetails($code)
    {
        return array(
            'order' =>
                array(
                    'id' => 4669095542955,
                    'admin_graphql_api_id' => 'gid://shopify/Order/4669095542955',
                    'app_id' => 580111,
                    'browser_ip' => '116.206.164.250',
                    'buyer_accepts_marketing' => false,
                    'cancel_reason' => NULL,
                    'cancelled_at' => NULL,
                    'cart_token' => 'b815a29a9c10b992c43fd8bcb83ab1dc',
                    'checkout_id' => 24215856349355,
                    'checkout_token' => 'ef340e2b8c9b37a13848256cb4273618',
                    'client_details' =>
                        array(
                            'accept_language' => 'en-US,en;q=0.9',
                            'browser_height' => 1100,
                            'browser_ip' => '116.206.164.250',
                            'browser_width' => 2560,
                            'session_hash' => NULL,
                            'user_agent' => 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36',
                        ),
                    'closed_at' => NULL,
                    'confirmed' => true,
                    'contact_email' => 'saif@eniture-dev.com',
                    'created_at' => '2022-11-10T18:33:21+05:00',
                    'currency' => 'USD',
                    'current_subtotal_price' => '10.00',
                    'current_subtotal_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'current_total_discounts' => '0.00',
                    'current_total_discounts_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'current_total_duties_set' => NULL,
                    'current_total_price' => '338.16',
                    'current_total_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '338.16',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '338.16',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'current_total_tax' => '0.00',
                    'current_total_tax_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'customer_locale' => 'en-US',
                    'device_id' => NULL,
                    'discount_codes' =>
                        array(),
                    'email' => 'saif@eniture-dev.com',
                    'estimated_taxes' => false,
                    'financial_status' => 'paid',
                    'fulfillment_status' => NULL,
                    'gateway' => 'bogus',
                    'landing_site' => '/cart/40816938680491:1?traffic_source=buy_now',
                    'landing_site_ref' => NULL,
                    'location_id' => NULL,
                    'name' => '#1086',
                    'note' => NULL,
                    'note_attributes' =>
                        array(
                            0 =>
                                array(
                                    'name' => 'Shipment 1 > Origin & Services',
                                    'value' => 'Warehouse - 90247_Gardena_CA, Fayetteville GA 30214, US | ABF (Estimated number of days until delivery is 6) $328.16 | Cheapest | Residential Delivery',
                                ),
                            1 =>
                                array(
                                    'name' => 'Shipment 1 > Items',
                                    'value' => '1 x Ltl Prod Wh',
                                ),
                        ),
                    'number' => 86,
                    'order_number' => 1086,
                    'order_status_url' => 'https://dev-zeeshan-1.myshopify.com/57376538795/orders/a3f6b579ac5b2fdc35cb186da57f4b7c/authenticate?key=bdaab701bbed0680e2bbb4e718eb793f',
                    'original_total_duties_set' => NULL,
                    'payment_gateway_names' =>
                        array(
                            0 => 'bogus',
                        ),
                    'phone' => NULL,
                    'presentment_currency' => 'USD',
                    'processed_at' => '2022-11-10T18:33:20+05:00',
                    'processing_method' => 'direct',
                    'reference' => NULL,
                    'referring_site' => 'https://dev-zeeshan-1.myshopify.com/products/ltl-prod-wh?_pos=1&_psq=lt&_ss=e&_v=1.0',
                    'source_identifier' => NULL,
                    'source_name' => 'web',
                    'source_url' => NULL,
                    'subtotal_price' => '10.00',
                    'subtotal_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'tags' => '',
                    'tax_lines' =>
                        array(),
                    'taxes_included' => false,
                    'test' => true,
                    'token' => 'a3f6b579ac5b2fdc35cb186da57f4b7c',
                    'total_discounts' => '0.00',
                    'total_discounts_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'total_line_items_price' => '10.00',
                    'total_line_items_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '10.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'total_outstanding' => '0.00',
                    'total_price' => '338.16',
                    'total_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '338.16',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '338.16',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'total_price_usd' => '338.16',
                    'total_shipping_price_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '328.16',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '328.16',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'total_tax' => '0.00',
                    'total_tax_set' =>
                        array(
                            'shop_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                            'presentment_money' =>
                                array(
                                    'amount' => '0.00',
                                    'currency_code' => 'USD',
                                ),
                        ),
                    'total_tip_received' => '0.00',
                    'total_weight' => 20411,
                    'updated_at' => '2022-11-10T18:33:26+05:00',
                    'user_id' => NULL,
                    'billing_address' =>
                        array(
                            'first_name' => 'Saif',
                            'address1' => '8865 White Ibis Way',
                            'phone' => NULL,
                            'city' => 'Navarre',
                            'zip' => '32566',
                            'province' => 'Florida',
                            'country' => 'United States',
                            'last_name' => 'kkk',
                            'address2' => '',
                            'company' => NULL,
                            'latitude' => 30.4089951,
                            'longitude' => -86.8520023,
                            'name' => 'Saif kkk',
                            'country_code' => 'US',
                            'province_code' => 'FL',
                        ),
                    'customer' =>
                        array(
                            'id' => 5992518156459,
                            'email' => 'saif@eniture-dev.com',
                            'accepts_marketing' => false,
                            'created_at' => '2022-05-11T11:13:39+05:00',
                            'updated_at' => '2022-11-10T18:33:22+05:00',
                            'first_name' => 'Saif',
                            'last_name' => 'kkk',
                            'orders_count' => 0,
                            'state' => 'disabled',
                            'total_spent' => '0.00',
                            'last_order_id' => NULL,
                            'note' => NULL,
                            'verified_email' => true,
                            'multipass_identifier' => NULL,
                            'tax_exempt' => false,
                            'tags' => '',
                            'last_order_name' => NULL,
                            'currency' => 'USD',
                            'phone' => NULL,
                            'accepts_marketing_updated_at' => '2022-05-11T11:13:39+05:00',
                            'marketing_opt_in_level' => NULL,
                            'sms_marketing_consent' => NULL,
                            'admin_graphql_api_id' => 'gid://shopify/Customer/5992518156459',
                            'default_address' =>
                                array(
                                    'id' => 7581398007979,
                                    'customer_id' => 5992518156459,
                                    'first_name' => 'Saif',
                                    'last_name' => 'kkk',
                                    'company' => NULL,
                                    'address1' => '8865 White Ibis Way',
                                    'address2' => '',
                                    'city' => 'Navarre',
                                    'province' => 'Florida',
                                    'country' => 'United States',
                                    'zip' => '32566',
                                    'phone' => NULL,
                                    'name' => 'Saif kkk',
                                    'province_code' => 'FL',
                                    'country_code' => 'US',
                                    'country_name' => 'United States',
                                    'default' => true,
                                ),
                        ),
                    'discount_applications' =>
                        array(),
                    'fulfillments' =>
                        array(),
                    'line_items' =>
                        array(
                            0 =>
                                array(
                                    'id' => 11603819528363,
                                    'admin_graphql_api_id' => 'gid://shopify/LineItem/11603819528363',
                                    'fulfillable_quantity' => 1,
                                    'fulfillment_service' => 'manual',
                                    'fulfillment_status' => NULL,
                                    'gift_card' => false,
                                    'grams' => 20412,
                                    'name' => 'Ltl Prod Wh',
                                    'origin_location' =>
                                        array(
                                            'id' => 2962884165803,
                                            'country_code' => 'US',
                                            'province_code' => 'GA',
                                            'name' => 'dev-zeeshan-1',
                                            'address1' => '320 W. Lanier Avenue',
                                            'address2' => '',
                                            'city' => 'Fayetteville',
                                            'zip' => '30214',
                                        ),
                                    'price' => '10.00',
                                    'price_set' =>
                                        array(
                                            'shop_money' =>
                                                array(
                                                    'amount' => '10.00',
                                                    'currency_code' => 'USD',
                                                ),
                                            'presentment_money' =>
                                                array(
                                                    'amount' => '10.00',
                                                    'currency_code' => 'USD',
                                                ),
                                        ),
                                    'product_exists' => true,
                                    'product_id' => 6996837859499,
                                    'properties' =>
                                        array(),
                                    'quantity' => 1,
                                    'requires_shipping' => true,
                                    'sku' => '',
                                    'taxable' => true,
                                    'title' => 'Ltl Prod Wh',
                                    'total_discount' => '0.00',
                                    'total_discount_set' =>
                                        array(
                                            'shop_money' =>
                                                array(
                                                    'amount' => '0.00',
                                                    'currency_code' => 'USD',
                                                ),
                                            'presentment_money' =>
                                                array(
                                                    'amount' => '0.00',
                                                    'currency_code' => 'USD',
                                                ),
                                        ),
                                    'variant_id' => 40816938680491,
                                    'variant_inventory_management' => NULL,
                                    'variant_title' => '',
                                    'vendor' => 'dev-zeeshan-1',
                                    'tax_lines' =>
                                        array(
                                            0 =>
                                                array(
                                                    'channel_liable' => false,
                                                    'price' => '0.00',
                                                    'price_set' =>
                                                        array(
                                                            'shop_money' =>
                                                                array(
                                                                    'amount' => '0.00',
                                                                    'currency_code' => 'USD',
                                                                ),
                                                            'presentment_money' =>
                                                                array(
                                                                    'amount' => '0.00',
                                                                    'currency_code' => 'USD',
                                                                ),
                                                        ),
                                                    'rate' => 0,
                                                    'title' => 'Florida State Tax',
                                                ),
                                        ),
                                    'duties' =>
                                        array(),
                                    'discount_allocations' =>
                                        array(),
                                ),
                        ),
                    'payment_details' =>
                        array(
                            'credit_card_bin' => '1',
                            'avs_result_code' => NULL,
                            'cvv_result_code' => NULL,
                            'credit_card_number' => '•••• •••• •••• 1',
                            'credit_card_company' => 'Bogus',
                        ),
                    'payment_terms' => NULL,
                    'refunds' =>
                        array(),
                    'shipping_address' =>
                        array(
                            'first_name' => 'Saif',
                            'address1' => '8865 White Ibis Way',
                            'phone' => NULL,
                            'city' => 'Navarre',
                            'zip' => '32566',
                            'province' => 'Florida',
                            'country' => 'United States',
                            'last_name' => 'kkk',
                            'address2' => '',
                            'company' => NULL,
                            'latitude' => 30.4089951,
                            'longitude' => -86.8520023,
                            'name' => 'Saif kkk',
                            'country_code' => 'US',
                            'province_code' => 'FL',
                        ),
                    'shipping_lines' =>
                        array(
                            0 =>
                                array(
                                    'id' => 3928921505963,
                                    'carrier_identifier' => '5d1eba8f1de384e91fcb746274144b5d',
                                    'code' => $code,
                                    'delivery_category' => NULL,
                                    'discounted_price' => '328.16',
                                    'discounted_price_set' =>
                                        array(
                                            'shop_money' =>
                                                array(
                                                    'amount' => '328.16',
                                                    'currency_code' => 'USD',
                                                ),
                                            'presentment_money' =>
                                                array(
                                                    'amount' => '328.16',
                                                    'currency_code' => 'USD',
                                                ),
                                        ),
                                    'phone' => NULL,
                                    'price' => '328.16',
                                    'price_set' =>
                                        array(
                                            'shop_money' =>
                                                array(
                                                    'amount' => '328.16',
                                                    'currency_code' => 'USD',
                                                ),
                                            'presentment_money' =>
                                                array(
                                                    'amount' => '328.16',
                                                    'currency_code' => 'USD',
                                                ),
                                        ),
                                    'requested_fulfillment_service_id' => NULL,
                                    'source' => 'Real Time Shipping Quotes (Loc)',
                                    'title' => 'Redhawk Dev (Estimated number of days until delivery is 6)',
                                    'tax_lines' =>
                                        array(
                                            0 =>
                                                array(
                                                    'channel_liable' => false,
                                                    'price' => '0.00',
                                                    'price_set' =>
                                                        array(
                                                            'shop_money' =>
                                                                array(
                                                                    'amount' => '0.00',
                                                                    'currency_code' => 'USD',
                                                                ),
                                                            'presentment_money' =>
                                                                array(
                                                                    'amount' => '0.00',
                                                                    'currency_code' => 'USD',
                                                                ),
                                                        ),
                                                    'rate' => 0,
                                                    'title' => 'Florida State Tax',
                                                ),
                                        ),
                                    'discount_allocations' =>
                                        array(),
                                ),
                        ),
                ),
        );
    }

}
