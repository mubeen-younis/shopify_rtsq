<?php

namespace App\CustomClasses\FreightQuoteChr;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Support\Facades\Log;

class FreightQuoteChrTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

    /**
     * The above function is a constructor function that creates a new instance of the CurlRequest
     * class.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    /**
     * This function is called by the testConnection() function in the class that extends this class.
     *
     * @param params
     *
     * @return The return value is the result of the method call.
     */
    public static function testConnection($params)
    {
        return (new self)->getTestConResponse($params);
    }

    /**
     * It takes in a request, sends it to the endpoint, and returns a response
     *
     * @param params
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);

        Log::info('FreightQuote CHR Test Connection Request- ' . jsonEncode($request));
        Log::info('FreightQuote CHR Test Connection Endpoint- ' . $request['endpoint']);

        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);

        Log::info('FreightQuote CHR Test Connection Response- ' . jsonEncode($providerResp));
        $providerResp = jsonDecode($providerResp['response'], true);

        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = Constant::INVALID_CREDS_MSG;

            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }

        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }

    /**
     * It takes an array of parameters, builds a query string, and returns an array with the endpoint,
     * request, method, and headers
     *
     * @param params
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getFreightQuoteChrEndPoint();
        $data = array(
            'requestKey' => md5(time()),
            'unique_key' => md5(time()),
            'b2bApiVersion' => '2.0',
            'platform' => 'shopify',
            'serverName' => $params['store_url'] ?? '',
            'carrierName' => 'b2b',
            'carrier_mode' => 'test',

            // -------------Carrier Credentials------------- //
            'customer_code' => $params['customer_code'] ?? '',

            //------------------------------------------------
            'accessorial' => [],
            'commdityDetails' => self::getLineItems(),
            'dont_auth' => '1',
        );

        // convert array to build query
        $requestData = http_build_query($data);

        return [
            'endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];

    }

    /**
     * It creates an array of line items.
     *
     * @return An array of arrays.
     */
    public static function getLineItems()
    {
        $lineItem = [];

        for ($i = 0; $i < 1; $i++) {
            $lineItem[] = array(
                'lineItemHeight' => '27',
                'lineItemLength' => '58',
                'lineItemWidth' => '23',
                'lineItemClass' => '50',
                'lineItemWeight' => '300',
                'piecesOfLineItem' => '1',
                'lineItemPackageCode' => 'PLT',
            );
        }

        return $lineItem;
    }
}
