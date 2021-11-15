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
        Log::info('Trinet Express Test Response ' . jsonEncode($providerResp));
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
        $endPoint = self::$protocol . Endpoints::getTrinetEndpoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'username' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            'accountNo' => $params['account_number'] ?? '',
            'carrierType' => 'small',
            'requestKey' => md5(time()),
            'requestVersion' => '2.0',
            'receiverCity' => 'Delray Beach',
            'receiverState' => 'FL',
            'receiverZip' => '33445', //(Required)Postal Code, must be 5 digits
            // The destination address country two character code. Must be US or CA
            'receiverCountryCode' => 'US', //(required) string
            // bit for residential delivery
            'residentialDelivery' => '1',
            // The destination accessorial services. Can be any of
            //'accessorials' => array(),
            'commdityDetails' => self::getLineItems(),
            'originAddress' => array(
                // for test connection only add senderCity, state without index, one dimentional array
                '10001' => array(
                    // 'senderName' => 'Good Incorporation',
                    'senderAddressLine' => '15500 E 590 ROAD',
                    'senderCity' => 'New York',
                    'senderState' => 'NY',
                    'senderZip' => '10001',
                    'senderCountryCode' => 'US',
                ),
                '60701' => array(
                    'senderAddressLine' => '15500 E 590 ROAD',
                    'senderCity' => 'Chicago',
                    'senderState' => 'IL',
                    'senderZip' => '60701',
                    'senderCountryCode' => 'US',
                ),
                '55' => array(
                    'senderAddressLine' => '15500 E 590 ROAD',
                    'senderCity' => 'Carrollton',
                    'senderState' => 'TX',
                    'senderZip' => '75006',
                    'senderCountryCode' => 'US',
                ),
            ),
            // -------------API INFO------------- //
            'carrierName' => 'trinetExpress',
            'carrierMode' => 'test',
            'platform' => 'shopify',
            'dont_auth' => '1',
            'sever_name' => 'dev-ats-1.myshopify.com', //'https://wwesmallpackages.eniture.com/',
        ];

        Log::info('Trinet Express Test Request ' . jsonEncode($data));
        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];
    }

    public static function getLineItems()
    {
        $lineItem = array(
            '10001' => array(
                '0' => array(
                    'lineItemHeight' => '12',
                    'lineItemLength' => '15',
                    'lineItemWidth' => '12',
                    // The item weight measured in pounds or kilograms. Must be a positive integer.
                    'lineItemWeight' => '6', //(required) int
                    'piecesOfLineItem' => '2',
                    'shipAsOwnPackage' => '0',
                ),
                '1' => array(
                    // The item national motor freight standard freight classification code
                    'lineItemHeight' => '18',
                    'lineItemLength' => '22',
                    'lineItemWidth' => '18',
                    // The item weight measured in pounds or kilograms. Must be a positive integer.
                    'lineItemWeight' => '4', //(required) int
                    'piecesOfLineItem' => '1',
                    'shipAsOwnPackage' => '0',
                ),
            ),
            '55' => array(
                '0' => array(
                    'lineItemHeight' => '2',
                    'lineItemLength' => '2',
                    'lineItemWidth' => '2',
                    // The item weight measured in pounds or kilograms. Must be a positive integer.
                    'lineItemWeight' => '0', //(required) int
                    'piecesOfLineItem' => '5',
                    'shipAsOwnPackage' => '0',
                ),
            ),
        );

        return $lineItem;
    }
}
