<?php


namespace App\CustomClasses\Webhooks;


use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\Configuration;
use App\Models\Store;

class Webhooks
{
    protected $shopifyFuncs;
    protected $curlRequest;
    protected $ordersWebHookRoute;
    protected $draftOrdersWebHookRoute;
    protected $checkoutsWebHookRoute;
    protected $webHookRequests;
    protected $shop;

    public function __construct()
    {
        $this->shopifyFuncs = new ShopifyFunctions();
        $this->curlRequest = new CurlRequest();
        $this->ordersWebHookRoute = '/webhooks/orders';
        $this->draftOrdersWebHookRoute = '/webhooks/draft_orders';
        $this->checkoutsWebHookRoute = '/webhooks/checkouts';
        $this->webHookRequests = [];
    }

    public static function createWebhooks($shop)
    {
        (new self())->createAllWebhooks($shop);
    }

    public function createAllWebhooks($shop)
    {
        dd(1);
        $this->shop = $shop;
        $this->orderWebhooks();
    }

    public function orderWebhooks()
    {
        $orderWebhooks = orderWebhookTopics();
        foreach ($orderWebhooks as $topic) {
            $this->webHookRequests[$topic] = $this->shopifyFuncs->getWebhookDetails($topic, $this->shop, $this->ordersWebHookRoute);
        }
    }

    public function draftOrderWebhooks()
    {

    }

    public function checkoutWebhooks()
    {

    }

}
