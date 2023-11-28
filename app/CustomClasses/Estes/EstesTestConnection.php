<?php


namespace App\CustomClasses\Estes;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Support\Facades\Log;

class EstesTestConnection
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

    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('Estes Test Connection Resp ' . $providerResp['response']);
        $providerResp = jsonDecode($providerResp['response'], true);
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "SUCCESS")) {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }
        $message = /*$providerResp['error_desc'][0] ??*/
            Constant::INVALID_CREDS_MSG;
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }

    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getEstesEndpoint();

        $data = array(
            'CUSTNMBR' => $params['customer_number'],
            'UserName' => $params['username'],
            'Password' => $params['password'],
            'carrierName' => 'estes',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'carrier_mode' => 'test',
            'serverName' => $params['store_url'],
            'version' => '2.0',
        );


        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];
    }

    public static function getLineItems()
    {
        $lineItems = [];
        for ($i = 0; $i < 1; $i++) {
            $lineItems[] = array(
                'piecesOfLineItem' => '2', // required
                'lineItemClass' => '92', // required
                'lineItemWeight' => '1100', // required
                'lineItemWidth' => '35',
                'lineItemHeight' => '50',
                'lineItemLength' => '25',
                'lineItemDescription' => 'tes product', // oprional
                'hazardous' => '0' // optional
            );
        }
        return $lineItems;
    }
}
