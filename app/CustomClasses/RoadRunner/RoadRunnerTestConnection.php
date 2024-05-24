<?php

namespace App\CustomClasses\RoadRunner;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class RoadRunnerTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

    /**
     * The above function is a constructor function that creates a new instance of the CurlRequest
     * class.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }


    /**
     * @param $params
     * @return ResponseFactory|Response
     */
    public static function testConnection($params)
    {
        return (new self)->getTestConResponse($params);
    }


    /**
     * @param $params
     * @return ResponseFactory|Response
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);

        Log::info('RoadRunner Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('RoadRunner Test Connection Response- ' . jsonEncode($providerResp));

        $providerResp = jsonDecode($providerResp['response']);

        if (isset(optional($providerResp)->severity) && $providerResp->severity == "SUCCESS") {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }

        $message = optional($providerResp)->q->ERROR->ERRORMESSAGE ?? Constant::INVALID_CREDS_MSG;
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }


    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getRoadRunnerEndpoint();

        $data = array(
            'requestKey' => md5(time()),
            'unique_key' => md5(time()),
            'platform' => 'shopify',
            'carrierName' => 'roadrunner',
            'carrier_mode' => 'test',
            'serverName' => $params['store_url'] ?? '',

// -------------------------Carrier Credentials----------------
            'username' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',

//------------------------------------------------
            /*
                comment "dont_auth" if you want Authentication.
                Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
        );

        // convert array to build query
        $requestData = http_build_query($data);

        return [
            'endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];

    }

}
