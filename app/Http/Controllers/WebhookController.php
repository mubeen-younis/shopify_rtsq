<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\Provider;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public $requestParams;

    public function __construct(Request $request)
    {
        $this->requestParams = $request->all();
    }

    public function ordersWebhook()
    {
        Log::info('Orders Request params: ' . jsonEncode($this->requestParams));
        Log::info('Orders Headers: ' . jsonEncode(getallheaders()));

        $orderWidgetDataDb = $this->getOrderWidgetDataDb();
        if(!blank($orderWidgetDataDb)){
            $shipments = $this->getOrderWidgetDetails($orderWidgetDataDb);
            $providerClass = $this->getProviderClass($orderWidgetDataDb);
            if(!blank($shipments) && !blank($providerClass)){
                $notes = $providerClass::getProviderOrderWidgetData($shipments);
                $this->updateNotesShopify($notes);
                dump($notes);
            }
        }

        return response(true, 200);
    }

    public function draftOrdersWebhook()
    {
        Log::info(' Draft Orders Request params: ' . jsonEncode($this->requestParams));
        Log::info('Draft Order Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function checkoutsWebhook()
    {
        Log::info('Checkouts Request params: ' . jsonEncode($this->requestParams));
        Log::info('Checkouts Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function uninstallAppWebhook()
    {
        Log::info('Uninstall Request params: ' . jsonEncode($this->requestParams));
        Log::info('Uninstall Headers: ' . jsonEncode(getallheaders()));
        Store::where('store_url', $this->requestParams['shop'])->update(['status' => 0]);
        return response(true, 200);
    }

    /**
     * @param $orderWidgetData
     * @return string
     */
    public function getProviderClass($orderWidgetData): string
    {
        $provider = InstalledProviders::getRouteIdByInstProviderId($orderWidgetData['installed_provider_id']);
        $providerClass = SettingsController::getProviderClass($provider);
        if (!class_exists($providerClass)) {
            Log::info('Class Not Found - Order Widget Request' . $providerClass);
            return false;
        }
        return $providerClass;
    }


    public function getOrderWidgetDetails($orderWidgetDataDb){
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data']?? null;

        if(blank($orderWidgetDataIndex)) {
            Log::info('No order widget data found in the order_widget_index - column'.json_encode($orderWidgetDataDb));
            return false;
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

        return  $orderWidgetDataIndex['order_widget_details'] ?? false;
    }

    public function getOrderWidgetDataDb(){
        $uuidCode = $this->requestParams['shipping_lines'][0]['code']??null;
        $orderId = $this->requestParams['id'];

        if(blank($uuidCode)){
            Log::info('UUID Code not found from Shopify');
            return false;
        }

        $orderWidgetDataDb = OrderWidgetService::getOrderWidgetData($uuidCode);

        if(blank($orderWidgetDataDb)){
            Log::info('No order widget data found from database');
            return false;
        }
        //updating order id in database
        OrderWidgetService::updateOrderId($orderWidgetDataDb['id'],$orderId);

        return $orderWidgetDataDb;
    }

    public function updateNotesShopify($notes){
        Log::info('Notes made'.json_encode($notes));
        $orderId = $this->requestParams['id'];
        $shop = $this->requestParams['shop'];
        $updateNotes = [
            'order' => [
                'id' => $orderId,
                'note_attributes' => $notes,
            ]
        ];
        $details = (new ShopifyFunctions())->updateOrderAdditionalNotes($shop,$orderId,$updateNotes);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);

        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        if (isset($shopifyResponse['errors'])) {
            Log::info('Could Not Update Order Widget - Error from Shopify' . json_encode($shopifyResponse));
        }
    }
}
