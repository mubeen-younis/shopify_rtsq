<?php


namespace App\CustomClasses\WWEXGroupSmall;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class WWEXGroupSmallTestConnection
{
    protected static $protocol = "https://";
    protected $curlRequest;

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
        Log::info('WWEX Group Small Test Response '.jsonEncode($providerResp));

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
        $endPoint = self::$protocol.Endpoints::getWWEXGroupSmallEndpoint(true);
        $data = [
            // -------------Carrier Credentials------------- //
            'requestKey' => md5(time()),
            'server_name' => $params['store_url'] ?? '',
            'platform' => 'shopify',
        ];
        $data = array_merge($data, self::getAPICreds($params));

        Log::info('WWEX Group Small Test Request : Parmas : '.jsonEncode($params).'Request'.jsonEncode($data).jsonEncode($endPoint));
        $requestData = http_build_query($data);

        return [
            'endpoint' => $endPoint,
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
    public static function getAPICreds($params): array
    {
        return [
 
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'ApiVersion' => '2.0',
            'clientId' => $params['client_id'] ?? '',
            'clientSecret' => $params['wwex_client_secret'] ?? '',
            'platform' => 'shopify',
            'plugin_domain_name' => $params['store_url'] ?? '',

        ];
    }
}
