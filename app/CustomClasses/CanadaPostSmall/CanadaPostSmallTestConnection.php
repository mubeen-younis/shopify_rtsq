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

    public static function testConnection($params)
    {
        Log::info('test connection');
        return (new self)->getTestConResponse($params);

    }

    /**
     * @param $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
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
     * @param $params
     * @return array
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

            // ------------commdityDetails-------------- //
            'commdityDetails' => array(
                0 => array(
                    'lineItemHeight' => '2',
                    'lineItemWidth' => '5',
                    'lineItemLength' => '4',
                    'lineItemWeight' => '10',
                    'piecesOfLineItem' => '1',
                    'lineItemPrice' => '500',
                    'ship_item_alone' => '0',
                ),
            ),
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
