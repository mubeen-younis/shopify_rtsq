<?php

namespace App\CustomClasses\UniShippersLtl;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class UniShippersLtlTestConnection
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

        Log::info('UniShippers LTL Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);

        Log::info('UniShippers LTL Test Connection Response- ' . jsonEncode($providerResp));
        $providerResp = jsonDecode($providerResp['response'], true);

        if (!empty($providerResp['error']) || (isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = Constant::INVALID_CREDS_MSG;

            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }

        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }


    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getUniShippersLtlEndpoint(true);
        $data = array(
            'requestKey' => md5(time()),
            'unique_key' => md5(time()),
            'platform' => 'shopify',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'carrierName' => 'WWE LTL',
            'ApiVersion' => '2.0',
            'requestFromUnishippersLTL' => '1',

            'plugin_domain_name' => $params['store_url'] ?? '',
            'clientId' => $params['client_id'] ?? '',
            'clientSecret' => $params['uniship_client_secret'] ?? '',
            'speed_freight_username' => $params['uniship_username'] ?? '',
            'speed_freight_password' => $params['uniship_password'] ?? '',
        );

        //Adding NMFC number required check in request
        $data = UniShippersLtl::addNMFCRequiredCheck($params, $data);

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
