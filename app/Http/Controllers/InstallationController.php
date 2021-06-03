<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Webhooks\Webhooks;
use App\Models\Configuration;
use App\Models\Store;
use Illuminate\Http\Request;

class InstallationController extends Controller
{
    public $curlRequest;

    /**
     * InstallationController constructor.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function installApp(Request $request)
    {
dd(222);
        $code = $request->code;
        $shop = $request->shop;
        Webhooks::createWebhooks($shop);
        dd(23);
        $clientId = Configuration::getKeyValue('shopify_client_id');
        $clientSecret = Configuration::getKeyValue('shopify_client_secret');
        $postRequest = [
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'code' => $code
        ];
        if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
            $endPoint = "https://" . $shop . "/admin/oauth/access_token";
            $curlResponse = $this->curlRequest->enSingleCurlRequest($endPoint, http_build_query($postRequest), [], 'POST', true);
            $accessToken = jsonDecode($curlResponse['response'], true);
            // If shopify returned response with Access Token
            if (isset($accessToken['access_token'])) {
                $this->addOrUpdateStore($shop, $accessToken['access_token']);
                // Create Shopify Webhooks
                Webhooks::createWebhooks($shop);
                return responseContent(['error' => false, 'message' => 'App installed Successfully'], 200);
            } else {
                return responseContent(['error' => true, 'message' => 'Something went wrong on getting access token'], 200);
            }
        } else {
            return responseContent(['error' => true, 'message' => 'Invalid Request'], 401);
        }

    }

    /**
     * @param $params
     * @param $secretKey
     * @return bool
     */
    public function validateIncomingRequest($params, $secretKey)
    {
        $hmac = $params['hmac'];  // Retrieve HMAC request parameter
        $params = array_diff_key($params, array('hmac' => '')); // Remove hmac from params
        ksort($params); // Sort params lexographically
        // Compute SHA256 digest
        $computedHmac = hash_hmac('sha256', http_build_query($params), $secretKey);
        // Use hmac data to check that the response is from Shopify or not
        if (hash_equals($hmac, $computedHmac)) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * @param $shop
     * @param $accessToken
     * @return id
     */
    public function addOrUpdateStore($shop, $accessToken)
    {
        return Store::addOrUpdateStore($shop, $accessToken);
    }

    public function testToken()
    {
        dd('ok');
    }

}
