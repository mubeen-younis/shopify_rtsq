<?php


namespace App\CustomClasses\Daylight;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Support\Facades\Log;

class DaylightTestConnection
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
        Log::info('Daylight Test Connection Resp ' . $providerResp['response']);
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
        $endPoint = self::$protocol . Endpoints::getDaylightEndpoint();
        $data = array(
            // -------------Carrier type and Status------------- //
            /*
             * Use License key and Server name if you want Authenication for eniture Subcription.
             */
            // 'licenseKey' => '69CO86FX-0DGHY5V4-HMC5PTNC-O5L06LD5',
            'serverName' => $params['store_url'] ?? '', // $_SERVER['SERVER_NAME'];

            /*
             *  carrierName is mendatory to get quotes for specific Carrier.
             */
            'carrierName' => 'daylight',
            'carrier_mode' => 'test', // use test / pro
            'platform' => 'shopify',
            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            // -------------Credentials------------- //
            // Do not Use ---- RIAD Tiles are not with us -------------------------------------
//    'userName' => 'tiles',
//    'password' => 'shipping1',
//    'accountNumber' => '20971922',
            // ---------------------------------------------------------------------------------

            /*    'userName' => 'TWOTREEINTL',
                'password' => 'AE3990',
                'accountNumber' => '11967909',*/
            'accountNumber' => $params['account_number'],
            'userName' => $params['username'],
            'password' => $params['password'],

            // -------------Sender Address------------- //
            //Note:  Only within US
            'originCity' => 'New York', // Optional :
            'originState' => 'NY', // Optional
            'originPostalCode' => '10001', //Optional
//    'originCountry' => 'US', // Optional
            // -------------Receiver Address------------- //
//    'addressLine' => '165 Fieldstone Way', // Optional
            'receiverCity' => 'Phoenix', // Optional
            'receiverState' => 'AZ', // Optional State  Use a state of MX if the City and Zipcode are for Mexico.
            'receiverZip' => '85055', // Optional
//    'receiverCountryCode' => 'US', // Optional
//    'receiverCity' => 'Honolulu', // Optional
//    'receiverState' => 'HI', // Optional State  Use a state of MX if the City and Zipcode are for Mexico.
//    'receiverZip' => '96808', // Optional
//    'receiverCountryCode' => 'US', // Optional

            'accessorial' => array(
                /*
                 * Residential Delivery
                 * Lift Gate Delivery
                 */
                'Residential Delivery',
//        'Lift Gate Delivery'
            ),
            'autoResidentials' => '0',
//    'liftGateWithAutoResidentials' => '1',
//    'liftGateAsAnOption' => '1',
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
