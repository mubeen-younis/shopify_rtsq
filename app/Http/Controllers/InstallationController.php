<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Webhooks\CarrierService;
use App\CustomClasses\Webhooks\Webhooks;
use App\Models\Configuration;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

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

        $code = $request->code;
        $shop = $request->shop;
        // CarrierService::registerCarrierService($shop);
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
                Webhooks::webhooks($shop);
                // Registering Service For Rates
                CarrierService::registerCarrierService($shop);
                return responseContent(['error' => false, 'message' => 'App installed Successfully'], 200);
            } else {
                return responseContent(['error' => true, 'message' => 'Something went wrong on getting access token'], 200);
            }
        } else {
            return responseContent(['error' => true, 'message' => 'Invalid Request'], 401);
        }

    }

    public function installAppFromShopify(Request $request)
    {
        $clientSecret = Configuration::getKeyValue('shopify_client_secret');
        if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
            $storeWhere = ['store_url' => $request->shop, 'status' => 1];
            if (Store::where($storeWhere)->exists()) {
                Log::info('Store exist');
                // TODO: WE have to check that is access token is expired or not
                return (arrayOfResponse(false, 'App is already installed', []));
            } else {
                Log::info('Store does not exist in DB');
                return (arrayOfResponse(true, 'Shop does not exist', []));
            }
        }/*else{
            return (arrayOfResponse(true, 'Not validated shopify request', []));

        }*/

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
            Log::info('Shopify installation validated');
            return true;
        } else {
            Log::info('Shopify installation not validated');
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
