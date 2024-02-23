<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\CustomClasses\Webhooks\CarrierService;
use App\CustomClasses\Webhooks\Webhooks;
use App\Models\HubspotCustomers;
use App\Models\Store;
use App\Http\Controllers\HubspotController;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Redirector;
use Illuminate\Support\Facades\Log;

class InstallationController extends Controller
{
    public $curlRequest;
    public $shopifyFuncs;
    public $hubspotController;

    /**
     * InstallationController constructor.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
    }

    public function installApp(Request $request)
    {
        $code = $request->code;
        $shop = $request->shop;
        if (!isset($code) || !isset($shop)) {
            return responseContent(['error' => true, 'message' => 'Invalid request'], 401);
        }

        $clientId = config('app.SHOPIFY_CLIENT_ID');
        $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');
        $postRequest = [
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'code' => $code
        ];

        $redirectionURL = 'https://' . $shop . '/admin/apps/' . $clientId;


        if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
            $endPoint = "https://" . $shop . "/admin/oauth/access_token";
            $curlResponse = $this->curlRequest->enSingleCurlRequest($endPoint, http_build_query($postRequest), [], 'POST', true);
            $accessToken = jsonDecode($curlResponse['response'], true);
            //If shopify returned response with Access Token
            if (isset($accessToken['access_token'])) {
                $this->addOrUpdateStore($shop, $accessToken['access_token']);
                // Create Shopify Webhooks
                Webhooks::webhooks($shop);
                // Registering Service For Rates
                CarrierService::registerCarrierService($shop);
                //$this->hubspotController->updateProduct($shop);
                Log::info('app installed successfully');
                return redirect($redirectionURL);
            } else {
                /*Added this because of oauth multi redirecting by shopify*/
                if (Store::isAppInstalled($shop)) {
                    Log::info('app already installed');
                    return redirect($redirectionURL);
                }
                Log::info('token invalid ');
                return responseContent(['error' => true, 'message' => 'Something went wrong on getting access token'], 200);
            }
        } else {
            return responseContent(['error' => true, 'message' => 'Invalid request'], 401);
        }

    }
    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    /* public function installApp(Request $request)
     {

         $code = $request->code;
         $shop = $request->shop;
         $clientId = config('app.SHOPIFY_CLIENT_ID');
         $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');
         $postRequest = [
             'client_id' => $clientId,
             'client_secret' => $clientSecret,
             'code' => $code
         ];

         if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
             $endPoint = "https://" . $shop . "/admin/oauth/access_token";
             $curlResponse = $this->curlRequest->enSingleCurlRequest($endPoint, http_build_query($postRequest), [], 'POST', true);
             $accessToken = jsonDecode($curlResponse['response'], true);
             //If shopify returned response with Access Token
             if (isset($accessToken['access_token'])) {
                 $this->addOrUpdateStore($shop, $accessToken['access_token']);
                 // Create Shopify Webhooks
                 Webhooks::webhooks($shop);
                 // Registering Service For Rates
                 CarrierService::registerCarrierService($shop);
                 //$this->hubspotController->updateProduct($shop);
                 Log::info('app installed successfully');
                 return responseContent(['error' => false, 'message' => 'App installed successfully'], 200);
             } else {
                 Log::info('token invalid ');
                 return responseContent(['error' => true, 'message' => 'Something went wrong on getting access token'], 200);
             }
         } else {
             return responseContent(['error' => true, 'message' => 'Invalid request'], 401);
         }

     }*/


    public function installAppFromShopify(Request $request)
    {
        $shop = $request->shop;
        $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');
        Log::info('Installation request from shopify ' . json_encode($request->all()));
        if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
            Log::info('Installation request from shopify approved');
            $storeWhere = ['store_url' => $shop, 'status' => 1];
            if (Store::where($storeWhere)->exists()) {
                Log::info('Store exist');
                $checkTokenIsValid = self::checkTokenIsValid($shop);
                if ($checkTokenIsValid) {
                    return (arrayOfResponse(false, 'App is already installed', []));
                }
                return (arrayOfResponse(true, 'Shop exist but token is not valid', []));
            } else {
                Log::info('Store does not exist in DB');
                return (arrayOfResponse(true, 'Shop does not exist', []));
            }
        } else {
            Log::info('Installation request from shopify declined');
            return (arrayOfResponse(true, 'Not validated shopify request', []));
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

    public static function checkTokenIsValid($shop)
    {
        $details = (new ShopifyFunctions())->getShopDetails($shop);
        $response = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], 'GET', false);
        $response = jsonDecode($response['response'], true);
        if (isset($response['shop'])) {
            return true;
        }
        return false;
    }


    /**
     * Validates request from shopify
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function validateRequest(Request $request)
    {
        if (isset($request->dev_mode) && $request->dev_mode == "on") {
            return responseContent(arrayOfResponse(false, 'Valid Request For Dev Mode'));
        }

        $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');
        if ($this->validateIncomingRequest($request->all(), $clientSecret)) {
            Log::info('Valid Request   ' . jsonEncode($request->all()));
            return responseContent(arrayOfResponse(false, 'Valid Request'));
        } else {
            Log::info(' Not Valid Request   ' . jsonEncode($request->all()));
            return responseContent(arrayOfResponse(true, 'Not Valid Request'));
        }
    }

    public function isEnitureAppInstalled(Request $request)
    {
        try {

            $storeUrl = $request->store_url;
            $enitureUrl = Endpoints::getEnitureAppCheckUrl();
            $response = (new CurlRequest())->enSingleCurlRequest($enitureUrl, ['shop' => $storeUrl],
                [], 'POST', false);
            Log::info('Is Enitures App installed on Store ' . $storeUrl . '  Response' . jsonEncode($response));
            $response = jsonDecode($response['response'], true);
            if (blank($response)) {
                return responseContent(arrayOfResponse(true, 'No response in request'));
            }
            if (isset($response['is_installed']) && $response['is_installed'] == 1) {
                return responseContent(arrayOfResponse(false, 'Eniture App installed'));
            }
            return responseContent(arrayOfResponse(true, 'Eniture App not installed'));

        } catch (\Exception $exception) {
            Log::info(' Exception on getting eniture app check   ' . jsonEncode($exception->getTraceAsString()));
            return responseContent(arrayOfResponse(true, 'Something went wrong'));

        }
    }

    public function isCarrierServiceRegistered(Request $request)
    {
        $shop = $request->store_url;
        $response = Store::isCarrierServiceRegistered($shop);
        return responseContent(arrayOfResponse($response, ''));
    }

    public function registerCarrierService(Request $request)
    {
        $shop = $request->store_url;
        return CarrierService::registerCarrierService($shop);

    }

    /**
     * @param Request $request
     * @return Application|RedirectResponse|Redirector|string
     */
    public function redirectIfNotInstalled(Request $request)
    {
        $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');

        if (!isset($request->dev_mode)) {
            if (!$this->validateIncomingRequest($request->all(), $clientSecret)) {
                return responseContent(arrayOfResponse(true, 'Not a valid request'));
            }
        }

        $shop = $request->shop;
        $query = [
            'client_id' => config('app.SHOPIFY_CLIENT_ID'),
            'scope' => config('app.SHOPIFY_SCOPES'),
            'redirect_uri' => config('app.SHOPIFY_REDIRECT_URI'),
        ];

        $authorizeURL = "https://{$shop}/admin/oauth/authorize?" . http_build_query($query);


        return redirect($authorizeURL);
    }

}
