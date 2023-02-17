<?php

namespace App\CustomClasses\TrinetGQL;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use function Symfony\Component\Translation\t;
use Illuminate\Support\Facades\Log;

class TrinetGQLTestConnection
{
    protected $curlRequest;
    protected static $protocol = "https://";

    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
    }

    /**
     * This function is called by the user to test the connection to the database.
     * 
     * @param params 
     * 
     * @return The return value is an object of the class.
     */
    public static function testConnection($params)
    {
        return (new self)->getTestConResponse($params);
    }

    
    /**
     * It takes in a request, sends it to an endpoint, and returns a response
     * 
     * @param params 
     */
    public function getTestConResponse($params)
    {
        $request = self::getRequest($params);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $providerResp = jsonDecode($providerResp['response'], true);
        Log::info('TrinetGQL Express Test Response ' . jsonEncode($providerResp));
        
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = 'Invalid Credentials';
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }
        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }

    /**
     * It takes an array of parameters, builds a query string, and returns an array with the endpoint, request, method, and
     * headers
     * 
     * @param params 
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getTrinetEndpoint();
        $data = [
            // -------------Carrier Credentials------------- //
            'username' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            'contactId' => $params['contact_id'] ?? '',
            'apiVersion' => '2.0',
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
            ),
            // -------------API INFO------------- //
            'carrierName' => 'trinetExpress',
            'carrierMode' => 'test',
            'platform' => 'shopify',
            'dont_auth' => '1',

            'serverName' => $params['store_url'] ?? '',
        ];

        Log::info('Trinet Express GQL Test Request ' . jsonEncode($data));
        // convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => [],
        ];
    }

    /**
     * create an array of arrays that will be used to create a shipment. 
     * @return An array of arrays.
     */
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
