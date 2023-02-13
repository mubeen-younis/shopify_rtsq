<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use function Symfony\Component\Translation\t;
use Illuminate\Support\Facades\Log;

class CanadaPostSmallTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    /**
     * A test function to check if the connection is working.
     *
     * @param params
     */
    public static function testConnection($params)
    {
        return (new self)->getTestConResponse($params);

    }

    /**
     * Used to test the connection with the Canada Post API.
     *
     * @param params The parameters that are passed to the function.
     *
     * @return The response is being returned in the form of an array.
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $providerResp = jsonDecode($providerResp['response'], true);

        Log::info('Canada Post Small Test Connection Response ' . jsonEncode($providerResp));

        if (isset($providerResp['error']) || (isset($providerResp['severity']) && $providerResp['severity'] == 'ERROR') || blank($providerResp)) {
            $message = 'Invalid Credentials';
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }

        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' =>
            1]));
    }

    /**
     * It returns the endpoint, request, method and headers for the request.
     *
     * @param params The parameters that are passed to the function.
     *
     * @return The response is a JSON object containing the following:
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getCanadaPostEndPoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'requestKey' => md5(time()),
            'serverName' => $params['store_url'] ?? '',

            'username' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            'customerNumber' => $params['customer_number'] ?? '',
            'contractId' => $params['contract_id'] ?? '',
            'accessLevel' => $params['access_level'] == 1 ? 'test' : 'pro',

            'carrierName' => 'canadaPost',
            'carrier_mode' => 'test', // use test / pro
            'platform' => 'shopify',
            'dont_auth' => '1',
        ];

        Log::info('Canada Post Small Test Request : Parmas : ' . jsonEncode($params) . 'Request' . jsonEncode($data));

        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];
    }

}
