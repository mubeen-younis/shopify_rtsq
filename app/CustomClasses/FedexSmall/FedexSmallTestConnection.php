<?php


namespace App\CustomClasses\FedexSmall;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class FedexSmallTestConnection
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
        Log::info('Fedex Small Test Response ' . jsonEncode($providerResp));

        //Here second condition to check success for OLD API and first is for new API
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "SUCCESS") ||
            (isset($providerResp['success']) && $providerResp['success'] == 1)
        ) {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));

        }
        $message = 'Invalid Credentials';
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getFedexSmallEndpoint(1);
        $data = [

            'requestKey' => md5(time()),

            'carrierName' => 'fedex',
            'carrier_mode' => 'test',
            'platform' => 'shopify',

            'dont_auth' => '1',
            'sever_name' => $params['store_url'] ?? '',

        ];

        if (isset($params['api_type']) && $params['api_type'] == 'new') {
            $data['clientId'] = $params['fedex_auth_key'] ?? '';
            $data['clientSecret'] = $params['fedex_secret_key'] ?? '';
            $data['accountNumber'] = $params['account_number'] ?? '';
            $data['requestForNewAPI'] = 1;
        } else {

            $data['fedex_user_id'] = $params['authentication_key'] ?? '';
            $data['fedex_password'] = $params['password'] ?? '';
            $data['fedex_meter_number'] = $params['meter_number'] ?? '';
            $data['fedex_account_number'] = $params['account_number'] ?? '';

        }

        Log::info('Fedex Small Test Request ' . jsonEncode($data));
        Log::info('Fedex Small Test $endPoint ' . jsonEncode($endPoint));

        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }
}
