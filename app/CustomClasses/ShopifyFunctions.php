<?php


namespace App\CustomClasses;


use App\Constants\Constant;
use App\Constants\Endpoints;
use App\Models\DevelopmentStore;
use App\Models\Store;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ShopifyFunctions
{
    public $apiVersion;
    public $protocol;
    protected $appUrl;

    /**
     * ShopifyFunctions constructor.
     */
    public function __construct()
    {
        $this->apiVersion = '/admin/api/2023-10';
        $this->protocol = 'https://';
        $this->appUrl = URL::to('/api');
    }


    /**
     * @param $planDetails
     * @param $shop
     * @return array
     */
    public function recurringChargeDetails($planDetails, $shop, $storeTrialDays = 0)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges.json';
        $requestParams['recurring_application_charge'] = [
            'name' => $planDetails->name,
            'price' => $planDetails->price,
            'terms' => Constant::SBS_TERMS,
            'capped_amount' => $planDetails->capped_amount ?? Constant::DEF_CAPPED_AMOUNT,
            'return_url' => $this->protocol . Endpoints::chargeRedirectUrl() . '?shop=' . $shop . '&level=' . $planDetails->level,
            'trial_days' => $storeTrialDays
        ];
        // Checking if it is in test stores table
        $developmentStores = DevelopmentStore::getDevStores();
        if (!blank($developmentStores) && in_array($shop, $developmentStores)) {
            $requestParams['recurring_application_charge']['test'] = true;
        }
        return $this->getRequestArray($endPoint, jsonEncode($requestParams), 'POST', $shop);
    }


    /**
     * @param $shop
     * @param $shopifyChargeId
     * @return array
     */
    public function getShopRecurringChargeDetail($shop, $shopifyChargeId)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges/' . $shopifyChargeId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }


    /**
     * @param $chargeId
     * @param $shop
     * @param $amount
     * @param $description
     * @return array
     */
    public function getUsageBaseChargeDetails($chargeId, $shop, $amount, $description)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges/' . $chargeId . '/usage_charges.json';
        $requestParams['usage_charge'] = [
            'description' => $description,
            'price' => $amount
        ];
        return $this->getRequestArray($endPoint, jsonEncode($requestParams), 'POST', $shop);
    }


    /**
     * @param $shop
     * @param $cappedAmount
     * @param $shopifyChargeId
     * @return array
     */
    public function getUpdateCappedAmountDetails($shop, $cappedAmount, $shopifyChargeId)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges/' . $shopifyChargeId . '/customize.json?recurring_application_charge[capped_amount]=' . $cappedAmount;
        return $this->getRequestArray($endPoint, [], 'PUT', $shop);
    }


    /**
     * @param $chargeId
     * @param $shop
     * @return array
     */
    public function chargeStatusDetails($chargeId, $shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges/' . $chargeId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);

    }


    /**
     * @param $shop
     * @return array
     */
    public function getAllRecurringChargeDetails($shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/recurring_application_charges.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);

    }


    /**
     * @param $topic
     * @param $shop
     * @param $hookAction
     * @return array
     */
    public function getWebhookDetails($topic, $shop, $hookAction)
    {//createOrdersWebhook('orders/create', $appId);
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/webhooks.json';
        $topicParam = '&webhook_topic=' . str_replace('/', '_', $topic);
        $hookUrl = $this->appUrl . $hookAction . "?shop=" . $shop . $topicParam;
//            $topic = 'orders/create';
        $requestParams['webhook'] = [
            "topic" => $topic,
            "address" => $hookUrl,
            "format" => "json",
        ];

        return $this->getRequestArray($endPoint, jsonEncode($requestParams), 'POST', $shop);
    }


    /**
     * @param $shop
     * @return array
     */
    public function registerCarrierServiceDetails($shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/carrier_services.json';
        $requestParams['carrier_service'] = [
            'name' => App::environment('local') ? 'Real Time Shipping Quotes (Loc)' : Constant::APP_NAME,
            'callback_url' => $this->protocol . Endpoints::carrierServiceUrl() . '?shop=' . $shop,
            'service_discovery' => true
        ];
        return $this->getRequestArray($endPoint, jsonEncode($requestParams), 'POST', $shop);
    }


    /**
     * @param $shop
     * @param $productId
     * @return array
     */
    public function getProductDetails($shop, $productId)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/products/' . $productId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }


    /**
     * @param $shop
     * @param $orderId
     * @param $data
     * @return array
     */
    public function updateOrderAdditionalNotes($shop, $orderId, $data)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/orders/' . $orderId . '.json';
        return $this->getRequestArray($endPoint, jsonEncode($data), 'PUT', $shop);
    }


    /**
     * @param $orderId
     * @param $shop
     * @return array
     */
    public function getOrderById($orderId, $shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/orders/' . $orderId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }


    /**
     * @param $shop
     * @return array
     */
    public function getShopDetails($shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/shop.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }

    /**
     * @param $shop
     * @return array
     */
    public function getStoreLocations($shop)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/locations.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }

    /**
     * @param $shop
     * @return array
     */
    public function getStoreLocationByID($shop, $locationId)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/locations/' . $locationId . '.json';
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
    }


    /**
     * @param $shop
     * @param $queryString
     * @return array
     */
    public function getStoreProducts($shop, $queryString)
    {
        $endPoint = $this->protocol . $shop . $this->apiVersion . '/products.json?' . $queryString;
        return $this->getRequestArray($endPoint, [], 'GET', $shop);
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


    /**
     * @param $endPoint
     * @param $request
     * @param $method
     * @param $shop
     * @return array
     */
    public function getRequestArray($endPoint, $request, $method, $shop)
    {
        return ['endpoint' => $endPoint,
            'request' => $request,
            'method' => $method,
            'headers' => $this->getHeaders($this->getAccessToken($shop))
        ];
    }
}
