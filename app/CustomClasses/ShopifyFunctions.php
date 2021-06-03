<?php


namespace App\CustomClasses;


use App\Models\Configuration;
use App\Models\Store;
use Illuminate\Support\Facades\URL;

class ShopifyFunctions
{
    public $apiVersion;
    public $protocol;

    /**
     * ShopifyFunctions constructor.
     */
    public function __construct()
    {
        $this->apiVersion = '/admin/api/2021-04';
        $this->protocol = 'https://';
    }

    /**
     * @param $planDetails
     * @param $shop
     * @return array
     */
    public function recurringChargeDetails($planDetails, $shop)
    {
        $endPoint = 'https://' . $shop . $this->apiVersion . '/recurring_application_charges.json';
        $requestParams['recurring_application_charge'] = [
            'name' => $planDetails->name,
            'price' => $planDetails->price,
            'return_url' => $this->protocol . Configuration::getKeyValue('charge_redirect_url') . '?shop=' . $shop . '&level=' . $planDetails->level,
            'trial_days' => 0,
            'test' => true
        ];
        return $this->getRequestArray($endPoint, jsonEncode($requestParams), 'POST', $shop);
        /*    return ['endpoint' => $endPoint,
                'request' => jsonEncode($requestParams),
                'method' => 'POST',
                'headers' => $this->getHeaders($this->getAccessToken($shop))
            ];*/
    }

    /**
     * @param $chargeId
     * @param $shop
     * @return array
     */
    public function chargeStatusDetails($chargeId, $shop)
    {
        $endPoint = 'https://' . $shop . $this->apiVersion . '/recurring_application_charges/' . $chargeId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);

    }

    public function getWebhookDetails($topic, $shop, $hookAction)
    {//createOrdersWebhook('orders/create', $appId);
        $endPoint = 'https://' . $shop . $this->apiVersion . '/webhooks.json';
        $hookUrl = URL::to('/');//$this->postData['url'];
        dd(2, $hookUrl, $endPoint);
        $hookAction = 'update_shipping_details'; //$this->postData['hook_action'];
//            $topic = 'orders/create';
        if ($topic != '') {
            $topicParam = '&topic_slug=' . str_replace('/', '_', $topic);
            $webhook_array['webhook'] = array(
                "topic" => $topic,
                "address" => $hookUrl . "/" . $hookAction . "?shop=" . $shop . $topicParam,
                "format" => "json",
            );
            $createWebhook = $this->createWebhook($webhook_array);
        } else {
            $createWebhook = 'topic missing';
        }
        return $createWebhook;
    }


    /**
     * @param $shop
     * @return access_token
     */
    public function getAccessToken($shop)
    {
        return Store::getAccessToken($shop);
    }

    /**
     * @param $accessToken
     * @return string[]
     */
    public function getHeaders($accessToken)
    {
        return ['Content-Type: Application/json',
            'X-Shopify-Access-Token:' . $accessToken];
    }

    public function getRequestArray($endPoint, $request, $method, $shop)
    {
        return ['endpoint' => $endPoint,
            'request' => $request,
            'method' => $method,
            'headers' => $this->getHeaders($this->getAccessToken($shop))
        ];
    }
}
