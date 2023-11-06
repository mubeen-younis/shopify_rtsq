<?php


namespace App\CustomClasses\FedexCHR;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class FedexCHRTestConnection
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
        Log::info('Fedex CHR Test Response ' . jsonEncode($providerResp));
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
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
        $endPoint = self::$protocol . Endpoints::getFedexViaChrEndpoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'requestKey' => md5(time()),


            'licence_key' => 'V4ILPNNU-1EO5VA9K-3OWYO3BC-N418NUNI', // eniture.com
            'server_name' => $params['store_url'] ?? '', // $_SERVER['SERVER_NAME'];

            // -------------------------Carrier Credentials--------------
            'apiKey' => $params['access_code'] ?? '',
            'customerCode' => $params['customer_number'] ?? '',
            //-----------------------------------------------------------
            /*
             *  carrierName is mandatory to get quotes for specific Carrier.
             */

            'carrierName' => 'CHR-FedEx',
            'platform' => 'shopify',
            // use test / pro or listServices for the services list
            'carrier_mode' => 'test', //

            'dont_auth' => '1',
        ];

        Log::info('Fedex CHR Test Request : Parmas : ' . jsonEncode($params) . 'Request' . jsonEncode($data) . jsonEncode($endPoint));

        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];

    }


}
