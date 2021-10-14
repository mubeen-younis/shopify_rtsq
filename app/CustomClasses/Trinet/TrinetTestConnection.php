<?php

namespace App\CustomClasses\Trinet;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use function Symfony\Component\Translation\t;
use Illuminate\Support\Facades\Log;

class TrinetTestConnection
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
        $endPoint = self::$protocol . Endpoints::getFedexSmallEndpoint(1);
        $data = [
            // -------------Carrier Credentials------------- //
            /* '         key' => $params['authentication_key'] ?? '',
            'password' => $params['password'] ?? '',
            'AccountNumber' => $params['account_number'] ?? '',
            'MeterNumber' => $params['meter_number'] ?? '',*/

            'fedex_user_id' => $params['authentication_key'] ?? '',
            'fedex_password' => $params['password'] ?? '',
            'fedex_account_number' => $params['account_number'] ?? '',
            'fedex_meter_number' => $params['meter_number'] ?? '',
            'requestKey' => md5(time()),
//            'licence_key' => 'TDVB9ONC-M7QJRPRQ-5EDIH32D-DE73Y57I',
            //            'sever_name' => 'https://wwesmallpackages.eniture.com/', // $_SERVER['SERVER_NAME'];
            // -------------Receiver Address------------- //
            //            'receiverPersonName' => 'Receiver Name',
            //            'receiverCompanyName' => 'Receiver Company',
            //            'receiverPhoneNumber' => '1234567820',
            //            'receiverStreetLines' => array('receiver Address Line 1'),
            //            'receiverCity' => 'San Francisco',
            //            'receiverState' => 'CA',
            //            'receiverZip' => '94107',
            //            'receiverCountry' => 'US',
            //            'Residential' => 'on',
            // -------------Sender Address------------- //
            //            'senderPersonName' => 'Sender Name',
            //            'senderCompanyName' => 'sender Company',
            //            'senderPhoneNumber' => '1234567820',
            //            'senderStreetLines' => array('sender Address Line 1'),
            //            'senderCity' => 'Salt Lake City',
            //            'senderState' => 'UT',
            //            'senderZip' => '84103',
            //            'senderCountry' => 'US',
            // -------------API INFO------------- //
            'carrierName' => 'fedex',
            'carrier_mode' => 'test',
            'platform' => 'shopify',
//            'AccountNumber' => '510087402',
            //            'MeterNumber' => '118713416',
            //            'password' => 'LPJ3BoRqNfDqfhZ5x2NfLIb1n',
            //            'key' => 'TzKhvuHFEI0n6kzQ',
            'dont_auth' => '1',
            'sever_name' => 'dev-ats-1.myshopify.com', //'https://wwesmallpackages.eniture.com/', // $_SERVER['SERVER_NAME'];
            //            'pkg_type' => 00,
            ////            'pkg_type' => Array(
            ////                //00 > Customer Packaging
            ////                //01 > UPS Letter
            ////                //03 > UPS Tube
            ////                //04 > UPS PAKE
            ////                //S > UPS Express Box - Small
            ////                //M > UPS Express Box - Medium
            ////                //L > UPS Express Box - Large
            ////
            ////                '0' => 00,
            ////            ),
            //            'weight' => Array(
            //                '0' => 5.0
            //            ),
            //            'height' => Array(
            //                '0' => 5.5
            //            ),
            //            'width' => Array(
            //                '0' => 5.5
            //            ),
            //            'length' => Array(
            //                '0' => 5.5
            //            ),
            //            'count' => Array(
            //                '0' => 1
            //            ),
            //            'insured_val' => Array(
            //                '0' => 1.00
            //            ),
        ];
        Log::info('Fedex Small Test Request ' . jsonEncode($data));
// convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];

    }
}
