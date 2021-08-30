<?php


namespace App\CustomClasses\Saia;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Support\Facades\Log;

class SaiaTestConnection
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
        Log::info('Saia Resp ' . $providerResp['response']);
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
        $endPoint = self::$protocol . Endpoints::getSaiaEndpoint();
        $data = array(
            // -------------Carrier type and Status------------- //
            /*
             *  carrierName is mendatory to get quotes for specific Carrier.
             */
            'carrierName' => 'saia', // rl
            'carrier_mode' => 'test', // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',
            'sever_name' => $params['store_url'] ?? '',
            // access level define that user have test/production API access on UPS.com to get quotes
            // -------------Carrier Credentials------------- //
            'accountNumber' => $params['account_number'],
            'userID' => $params['username'],
            'password' => $params['password'],

            /*
             Note: This element is used to specify how rates are applied to quote.
             Outbound requires destination city, state and zip code.
             Inbound requires origin city, state and zip code.
             Third Party requires both origin and destination city state and zip codes.
             */
            'application' => 'Outbound', // Inbound, Outbound, ThirdParty
            // -------------Sender Address------------- //
            'senderCity' => '',
            'senderState' => '',
            'senderZip' => $params['account_number_postal_code'],
            'senderCountryCode' => 'US',
            // -------------Receiver Address------------- //
            'receiverCity' => 'atlanta',
            'receiverState' => 'GA',
            'receiverZip' => '30303',
            'receiverCountryCode' => 'US',
            // -------------Accessorial Details------------- //
//          'accessorial' => array(
//        /*
//          SingleShipment
//          ArrivalNotice/Appointment
//          Marking/Tagging
//          LimitedAccessLocationPU
//          LimitedAccessLocation
//          LiftgateServicePU
//          LiftgateService
//          InBond
//          InsidePickup
//          InsideDelivery
//          ExcessiveLength
//          Hazardous
//          ResidentialPickup
//          ResidentialDelivery
//          Sorting/Segregating
//          BorderCrossing
//          TradeShowPickup
//          TradeShowDelivery
//         */
////        'ResidentialDelivery', 'LiftgateService', 'Hazardous'
//    ),
            // ------------commdityDetails-------------- //
            'commdityDetails' => self::getLineItems(),
//            )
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
                'lineItemHeight' => '5.5',
                'lineItemLength' => '24.5',
                'lineItemWidth' => '24.2',
                'lineItemClass' => '50', // 50, 55, 60, 65, 70, 77, 85, 92, 100, 110, 125, 150, 175, 200, 250, 300, 400, 500
                'lineItemWeight' => '1100.30',
                'piecesOfLineItem' => '5',
            );
        }
        return $lineItems;
    }
}
