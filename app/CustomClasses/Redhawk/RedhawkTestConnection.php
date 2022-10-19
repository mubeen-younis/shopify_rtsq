<?php


namespace App\CustomClasses\Redhawk;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class RedhawkTestConnection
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
        Log::info('Redhawk Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('Redhawk Test Connection Response- ' . jsonEncode($providerResp));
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
        $endPoint = self::$protocol . Endpoints::getRedhawkEndpoint();
        $data = array(
            'platform' => 'shopify',
            'server_name' => $params['store_url'] ?? '',
            'carrierName' => 'redhawk',
            'carrier_mode' => 'test',
            'customerId' => $params['customer_id'] ?? '',
            'username' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            'addressLine' => '',
            'receiverCity' => 'Forest Hill',
            'receiverState' => 'TX',
            'receiverZip' => '76140',
            'receiverCountryCode' => 'US',
            'senderCity' => 'Denver',
            'senderState' => 'PA',
            'senderZip' => '17517',
            'senderCountryCode' => 'US',
            'accessorial' =>
                array(
                    'delv_liftgate' => 'Liftgate Delivery',
                ),
            'commdityDetails' =>
                self::getLineItems(),
            'hazmatMaterial' => 'Y', // Y / N ,
            'dont_auth' => '1',
            'residentialDelivery' => 'Y',  // Y or N
            'modifyShipmentDateTime' => '1',
            'OrderCutoffTime' => '13:00',
            'shipmentOffsetDays' => '4',
//  'storeDateTime' => '2020-03-20 15:43:04', // '2019-10-18 14:00:00',
            'storeDateTime' => date('Y-m-d h:i:s'), // '2019-10-18 14:00:00',
            'shipmentWeekDays' => array('1', '2', '3', '4', '5'),
            'requestKey' => 'f20d32fa0cb09a207d570188',
            'handlingUnitWeight' => '40',
            'maxWeightPerHandlingUnit' => '50',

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
