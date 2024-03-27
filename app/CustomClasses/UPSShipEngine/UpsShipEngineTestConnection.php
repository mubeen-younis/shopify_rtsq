<?php


namespace App\CustomClasses\UPSShipEngine;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class UpsShipEngineTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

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
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);

        $providerResp = jsonDecode($providerResp['response'], true);
        Log::info('Ups ShipEngine Test Response ' . jsonEncode($providerResp));
        
        if (isset($providerResp['severity']) && $providerResp['severity'] == "SUCCESS") {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }

        $message = $providerResp['Message'] ?? 'Invalid Credentials';
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getUpsSmallViaShipEngineEndpoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'requestKey' => md5(time()),
            'server_name' => $params['store_url'] ?? '',
            'platform' => 'shopify',
        ];
        $data = array_merge($data, self::getAPICreds($params));

        Log::info('Ups ShipEngine Test Request : Parmas : ' . jsonEncode($params) . 'Request' . jsonEncode($data) . jsonEncode($endPoint));
//
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];

    }

    /**
     * Added function for new ups api credentials
     * @param $params
     * @return array|string[]
     */
    public static function getAPICreds($params)
    {
        $apiData = [
            'carrierName' => 'shipEngine',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
        ];

        if (!empty($params['shipengine_api_key'])) {
            $apiData['apiKey'] = $params['shipengine_api_key'];
            $apiData['myCarriersInShipengine'] = '1';
        }
        if (!empty($params['carrier_id'])) {
            $apiData['shipEngineCarrierIds'][] = $params['carrier_id'];
            $apiData['myCarriersInShipengine'] = '1';
        }


        return $apiData;
    }
}
