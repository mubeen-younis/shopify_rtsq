<?php

namespace App\CustomClasses\QuickTransfer;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class QuickTransferTestConnection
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

        Log::info('QuickTransfer Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('QuickTransfer Test Connection Response- ' . jsonEncode($providerResp));

        $providerResp = jsonDecode($providerResp['response']);
        //TODO:Need to check response
        if (isset($providerResp->q->QUOTEID)) {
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
        $endPoint = self::$protocol . Endpoints::getQuickTransferEndpoint();

        $data = array(
            'requestKey' => md5(time()),
            'unique_key' => md5(time()),
            'platform' => 'shopify',
            'carrierName' => 'quickTransfer',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'authKey' => $params['quick_transfer_auth_key'] ?? '',
            'customerRefNumber' => $params['customer_reference_number'] ?? '0',
            'serverName' => $params['store_url'] ?? '',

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
