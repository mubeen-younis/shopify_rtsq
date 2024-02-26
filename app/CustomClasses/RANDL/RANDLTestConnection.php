<?php


namespace App\CustomClasses\RANDL;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class RANDLTestConnection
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
        Log::info('RANDL Test Request ' . jsonEncode($request));
        Log::info('RANDL Test Response ' . jsonEncode($providerResp));
        if ((isset($providerResp['error'])) || blank($providerResp)) {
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
    public static function getRequest($params, $type = "test")
    {
        Log::info('Request params ' . jsonEncode($params));
        $endPoint = self::$protocol . Endpoints::getRANDLEndpoint();
        $data = self::getRequestParams($params, $type);
        $requestData = http_build_query($data);
        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }

    /**
     * @param $params
     * @return array
     */
    public function getPalletsOfAccount($params)
    {
        $request = self::getRequest($params, "getPallets");
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $providerResp = jsonDecode($providerResp['response'], true);
        Log::info('RANDL Get pallets Request ' . jsonEncode($request));
        Log::info('RANDL Get pallets Response ' . jsonEncode($providerResp));
        if ((isset($providerResp['severity'])) && $providerResp['severity'] == "success" && !empty($providerResp['pallets'])) {
            $pallets = arrayKeyReplace('Code', 'value', $providerResp['pallets']);
            $pallets = arrayKeyReplace('Description', 'label', $pallets);
            return $pallets;
        }
        return [];
    }


    /**
     * @param $params
     * @param $type
     * @return array
     */
    public static function getRequestParams($params, $type)
    {
        return [
            //'licence_key' => 'V4ILPNNU-1EO5VA9K-3OWYO3BC-N4D3RNLT',
            'sever_name' => $params['store_url'] ?? '',
            'dont_auth' => '1',
            'carrierName' => 'rnl',
            'plateform' => 'Shopify',
            'carrier_mode' => $type,
            'APIKey' => $params['authentication_key'] ?? '',
            'UserName' => $params['username'] ?? '',
            'Password' => $params['password'] ?? '',
        ];
    }
}
