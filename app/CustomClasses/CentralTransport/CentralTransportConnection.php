<?php


namespace App\CustomClasses\CentralTransport;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class CentralTransportConnection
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
        Log::info('CentralTransport Transport Test Request ' . jsonEncode($request));
        Log::info('CentralTransport Transport Test Response ' . jsonEncode($providerResp));
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                Constant::INVALID_CREDS_MSG;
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
        $endPoint = self::$protocol . Endpoints::getCentralTransportEndpoint();
        $data = self::getRequestParams($params);
        $requestData = http_build_query($data);
        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }


    /**
     * @param $params
     * @param $type
     * @return array
     */
    public static function getRequestParams($params)
    {
        return [
            'sever_name' => $params['store_url'] ?? '',
            'dont_auth' => '1',
            'carrierName' => 'centralTransport',
            'platform' => 'Shopify',
            'carrier_mode' => 'test',
            'accessCode' => $params['access_code'] ?? '',
            'customerNumber' => $params['customer_number'] ?? '',
        ];
    }
}
