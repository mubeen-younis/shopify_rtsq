<?php


namespace App\CustomClasses\Webhooks;


use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\Store;
use App\Models\StoreWebhooks;
use Illuminate\Support\Facades\Log;

class Webhooks
{
    protected $shopifyFuncs;
    protected $curlRequest;
    protected $ordersWebHookRoute;
    protected $draftOrdersWebHookRoute;
    protected $checkoutsWebHookRoute;
    protected $ordersWebHookTopics;
    protected $draftOrdersWebHookTopics;
    protected $checkoutsWebHookTopics;
    protected $webHookRequests;
    protected $shop;

    public function __construct()
    {
        $this->shopifyFuncs = new ShopifyFunctions();
        $this->curlRequest = new CurlRequest();
        // WebHook Routes
        $this->ordersWebHookRoute = '/webhooks/orders';
        $this->draftOrdersWebHookRoute = '/webhooks/draft_orders';
        $this->checkoutsWebHookRoute = '/webhooks/checkouts';
        $this->appUninstallWebHookRoute = '/webhooks/app/uninstall';
        /////////////
        // WebHook Topics
        $this->ordersWebHookTopics = ['orders/create'];
        $this->draftOrdersWebHookTopics = ['draft_orders/create', 'draft_orders/update'];
        $this->checkoutsWebHookTopics = ['checkouts/create', 'checkouts/update', 'checkouts/delete'];
        $this->appUninstallWebhookTopic = 'app/uninstalled';
        ////
        $this->webHookRequests = [];
    }


    /**
     * @param $shop
     */
    public static function webhooks($shop)
    {
        (new self())->createWebhooks($shop);
    }


    /**
     * @param $shop
     */
    public function createWebhooks($shop)
    {
        $this->shop = $shop;
        $this->orderWebhooks();
        $this->draftOrderWebhooks();
        //$this->checkoutWebhooks();
        $this->appUninstallWebhook();
        $response = $this->curlRequest->enMultiCurl($this->webHookRequests, 'POST');
        Log::info('Webhook Requests ' . jsonEncode($this->webHookRequests) . ' Webhook Register Response ' . jsonEncode($response));
        StoreWebhooks::saveWebHooksResponse(Store::getStoreIdFromShop($shop), $response);
    }


    /**
     * For Order Webhooks
     * @return void
     */
    public function orderWebhooks()
    {
        foreach ($this->ordersWebHookTopics as $topic) {
            $this->webHookRequests[$topic] = $this->shopifyFuncs->getWebhookDetails($topic, $this->shop, $this->ordersWebHookRoute);
        }
    }


    /**
     * For Draft Order Webhooks
     * @return void
     */
    public function draftOrderWebhooks()
    {
        foreach ($this->draftOrdersWebHookTopics as $topic) {
            $this->webHookRequests[$topic] = $this->shopifyFuncs->getWebhookDetails($topic, $this->shop, $this->draftOrdersWebHookRoute);
        }
    }


    /**
     * For Checkout Webhooks
     * @return void
     */
    public function checkoutWebhooks()
    {
        foreach ($this->checkoutsWebHookTopics as $topic) {
            $this->webHookRequests[$topic] = $this->shopifyFuncs->getWebhookDetails($topic, $this->shop, $this->checkoutsWebHookRoute);
        }
    }


    /**
     * App uninstall webhook
     * @return void
     */
    public function appUninstallWebhook()
    {
        $this->webHookRequests[$this->appUninstallWebhookTopic] = $this->shopifyFuncs->getWebhookDetails($this->appUninstallWebhookTopic,
            $this->shop, $this->appUninstallWebHookRoute);
    }


}
