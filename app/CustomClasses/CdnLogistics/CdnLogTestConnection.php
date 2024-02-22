<?php


namespace App\CustomClasses\CdnLogistics;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class CdnLogTestConnection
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
     * @return ResponseFactory|Response
     */
    public function getTestConResponse($params)
    {
        try {
            $request = self::getRequest($params);
            $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
                $request['request'], $request['headers'], $request['method'], false);
            $providerResp = jsonDecode($providerResp['response'], true);
            Log::info('CDN logistics test connection response ' . jsonEncode($providerResp));

            if (!empty($providerResp['q']) && isset($providerResp['q']['quotetotal'])) {
                return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
            }

            $message = !empty($providerResp['error_desc']) && is_array($providerResp['error_desc']) ? $providerResp['error_desc'][0] : Constant::INVALID_CREDS_MSG;
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));

        } catch (\Exception|\Throwable $exception) {
            return responseContent(arrayOfResponse(true, Constant::INVALID_CREDS_MSG, ['type' => 1]));
        }

    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getCdnLogEndpoint();
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'cdnLogistics',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'userName' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            'proNumber' => $params['account_number'] ?? '',
            'senderCity' => 'Gardena',
            'senderState' => 'CA',
            'senderZip' => '90249',
            'senderCountryCode' => 'US',
            'receiverCity' => 'Albuquerque',
            'receiverState' => 'NM',
            'receiverZip' => '87107',
            'receiverCountryCode' => 'US',
            'Accessorial' =>
                array(
                    'RESDEL' => 'RESIDENTIAL DELIVERY',
                    'LIFT' => 'Lift Gate Service',
                ),
            'commdityDetails' =>
                array(
                    'handlingUnitDetails' =>
                        array(
                            0 =>
                                array(
                                    'lineItemClass' => '100',
                                    'lineItemWeight' => '80',
                                    'lineItemLength' => '',
                                    'lineItemWidth' => '',
                                    'lineItemHeight' => '',
                                    'lineItemQuantity' => '1',
                                ),
                        ),
                ),
            'unique_key' => md5(time()),
            'serverName' => $params['store_url'] ?? '',
        );


        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];
    }
}
