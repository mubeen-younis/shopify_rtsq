<?php


namespace App\CustomClasses\ODFL;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class ODFLTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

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
     * @return ResponseFactory|Response
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);

        Log::info('ODFL Test Connection Resp ' . $providerResp['response']);

        $providerResp = jsonDecode($providerResp['response'], true);

        if (isset($providerResp['soapenvBody']['ns2getLTLRateEstimateResponse']['return']['errorMessages'])) {
            $message = Constant::INVALID_CREDS_MSG;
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
        $endPoint = self::$protocol . Endpoints::getODFLEndpoint();
        $data = array(
            'serverName' => $params['store_url'] ?? '',
            'carrierName' => 'odfl4me',
            'carrier_mode' => 'test', // use test / pro
            'platform' => 'shopify',
            'dont_auth' => '1',
            'odflCustomerAccount' => $params['account_number'],
            'odflUserName' => $params['username'],
            'odflPassword' => $params['password'],
            // -------------Sender Address------------- //
            'senderCity' => 'Henderson',
            'senderState' => 'NV',
            'senderZip' => $params['odfl_post_code'],
            'senderCountryCode' => 'USA',
            // -------------Receiver Address------------- //
            'receiverCity' => 'Chicago',
            'receiverZip' => '30214',
            'receiverState' => 'IL',
            'receiverCountryCode' => 'USA',
            'accessorial' => array(),
            // ------------commdityDetails-------------- //
            'commdityDetails' => self::getLineItems()
        );

        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];
    }

    /**
     * @return array
     */
    public static function getLineItems()
    {
        $lineItems[0]['handlingUnitDetails'][] = array(
            'piecesOfLineItem' => '2', // required
            'lineItemClass' => '92', // required
            'lineItemWeight' => '1100', // required
            'lineItemWidth' => '35',
            'lineItemHeight' => '50',
            'lineItemLength' => '25',
            'lineItemPalletFlag' => '0', // 1 if checkbox is selected, 0 if checkbox is not selected
            'lineItemPackageCode' => 'PALLET',
        );

        return $lineItems;
    }
}
