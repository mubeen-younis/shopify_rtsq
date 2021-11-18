<?php


namespace App\CustomClasses\TmsLogistics;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class TmsLogTestConnection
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
        Log::info('TMS Test Connection Request- ' . jsonEncode($request));
        Log::info('TMS Test Connection Endpoint- ' . $request['endpoint']);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('TMS Test Connection Response- ' . jsonEncode($providerResp));
        $providerResp = jsonDecode($providerResp['response'], true);
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                Constant::INVALID_CREDS_MSG;
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }
        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }

    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getTmsLogEndpoint();
        $data = [
            'platform' => 'shopify',
            'dont_auth' => '1',
            'carrierName' => 'logisticallyTMS',
            'carrier_mode' => 'test', // test, pro, getCarriers
            // ------------------------- Logistically TMS Api required parameters ----------------
            'apiKey' => $params['apiKey'] ?? '',
//    'apiKey' => 'h0j4l8a7tptk321zo', // wrong
            // customer carriers with ids will collect from get carriers API call
            'carrierIds' => [
//        '9' => 'Old Dominion', // not configured
                '20' => 'YRC', // configured
                '1' => 'FedEx Freight Priority', // not configured
//        '3772' => 'XPO Logistics', // not configured
                '24' => 'TForce Freight', // configured
//        '152302' => 'SAFE TRUCKING LLC', // no carrier found
//        '152560' => 'PRIMELINE LOGISTICS INC', // no carrier found
                '153996' => 'SAFEX TRANSPORT' // no carrier found
            ],

            //------------------------------------------------

            'receiverCity' => 'Fayetteville',
            'receiverState' => 'GA',
            'receiverZip' => '30215',
            'receiverCountryCode' => 'US', // USA or CAN or MEX

            'senderCity' => 'Schertz',
            'senderState' => 'TX',
            'senderZip' => '78154',
            'senderCountryCode' => 'US', // USA or CAN or MEX

//    'senderCity' => 'Chicago',
//    'senderState' => 'IL',
//    'senderZip' => '60701',
//    'senderCountryCode' => 'USA', // USA or CAN or MEX

//    'shipmentTerm' => 'third_party', //prepaid, third_party, dropship (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)
            'shipmentTerm' => 'third_party', //prepaid, third_party (h0j4l8a7tnu9b3ptk321zo, this account is setup against thirdparty)

            'accessorial' => [
//      'delivery_appointment',  // Delivery Appointment
                'delivery_liftgate_service',  // Delivery Liftgate
//      'delivery_notification',  // Delivery Notification
//      'delivery_inside',  // Inside Delivery
                'delivery_residential',  // Residential Delivery
            ],
            'commdityDetails' =>
                array(
                    0 =>
                        array(
                            'lineItemHeight' => '12',
                            'lineItemLength' => '12',
                            'lineItemWidth' => '12',
                            'lineItemClass' => '110',
                            'lineItemWeight' => '294',
                            'piecesOfLineItem' => '1',
                        ),
                    1 =>
                        array(
                            'lineItemHeight' => '12',
                            'lineItemLength' => '12',
                            'lineItemWidth' => '12',
                            'lineItemClass' => '50',
                            'lineItemWeight' => '294',
                            'piecesOfLineItem' => '1',
                        ),
                ),
//  'residentialDelivery' => 'Y',  // Y or N
            'requestKey' => md5(time()),
            'serverName' => $params['store_url'] ?? '',
//  'handlingUnitWeight' => '40',
//  'maxWeightPerHandlingUnit' => '50',
        ];

// convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }
}
