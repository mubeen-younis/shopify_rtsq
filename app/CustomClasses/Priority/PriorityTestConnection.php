<?php

namespace App\CustomClasses\Priority;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Support\Facades\Log;

class PriorityTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    public static function testConnection($params)
    {
        return (new self)->getTestConResponse($params);

    }

    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);

        Log::info('Priority 1 Resp ' . $providerResp['response']);

        $providerResp = jsonDecode($providerResp['response'], true);
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "SUCCESS")) {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }

        $message = $providerResp['Message'] ?? Constant::INVALID_CREDS_MSG;

        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }

    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getPriorityEndPoint();
        $data = array(
            // -------------Carrier type and Status------------- //
            /*
             *  carrierName is mendatory to get quotes for specific Carrier.
             */
            'carrierName' => 'priority1', // rl
            'carrier_mode' => 'test', // use test / pro

            /*
            comment "dont_auth" if you want Authentication.
            Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',
            'serverName' => $params['store_url'] ?? '',
            'requestKey' => md5(time()),

            // -------------Carrier Credentials------------- //

            'apiKey' => $params['api_key'],
        );

        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];
    }

}
