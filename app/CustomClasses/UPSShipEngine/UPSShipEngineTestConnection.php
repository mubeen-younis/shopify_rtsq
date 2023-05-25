<?php


namespace App\CustomClasses\UPSShipEngine;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class UPSShipEngineTestConnection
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
        Log::info('Ups Small Ship Engine Test Response ' . jsonEncode($providerResp));
        if (isset($providerResp['error']) || isset($providerResp['HighestSeverity']) || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                'Invalid Credentials';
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
        $endPoint = self::$protocol . Endpoints::getUpsSmallTestEndpoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'requestKey' => md5(time()),
            'sever_name' => $params['store_url'] ?? '',
            'ups_username'        => $params['username'] ?? '',
            'ups_password'        => $params['password'] ?? '',
            'ups_license_key' 	  => $params['api_access_key'] ?? '',
            'ups_account_number'  => $params['account_number'] ?? '',
            'dont_auth' => '1',
            'platform' => 'shopify',
        ];
        Log::info('Ups Small Test Request : Parmas : '.jsonEncode($params) .'Request'. jsonEncode($data));
//
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];

    }
}
