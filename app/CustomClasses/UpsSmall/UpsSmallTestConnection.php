<?php


namespace App\CustomClasses\UpsSmall;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class UpsSmallTestConnection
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
        Log::info('Ups Small Test Response ' . jsonEncode($providerResp));
        if (isset($providerResp['error']) || isset($providerResp['HighestSeverity']) ||
            (isset($providerResp['severity']) && $providerResp['severity'] == "ERROR")
            || blank($providerResp)) {
            $message = 'Invalid Credentials';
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
            'ups_domain_name' => $params['store_url'] ?? '',
            'dont_auth' => '1',
            'platform' => 'shopify',
        ];
        $data = array_merge($data, self::getAPICreds($params));

        Log::info('Ups Small Test Request : Parmas : ' . jsonEncode($params) . 'Request' . jsonEncode($data) . jsonEncode($endPoint));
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
    public static function getAPICreds($params, $quotes = false)
    {
        $apiData = [];
        if (isset($params['rate_source']) && $params['rate_source'] == 1) {
            $apiData = ['ups_username' => $params['username'] ?? '',
                'ups_password' => $params['password'] ?? '',
                'ups_license_key' => $params['api_access_key'] ?? '',
                'ups_account_number' => $params['account_number'] ?? ''];
        }

        if (isset($params['rate_source']) && $params['rate_source'] == 2) {
            $apiData = [
                'clientId' => $params['ups_client_id'] ?? '',
                'clientSecret' => $params['ups_client_secret'] ?? '',
                'ups_account_number' => $params['ups_account_number'] ?? '',
                'ApiVersion' => '2.0',
            ];
        }

        return $apiData;
    }
}
