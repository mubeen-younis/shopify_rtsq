<?php


namespace App\CustomClasses\XPO;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class XPOTestConnection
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
        $providerResp = jsonDecode($providerResp['response']);
        Log::info('XPO Test Request ' . jsonEncode($request));
        Log::info('XPO Test Response ' . jsonEncode($providerResp));

        if (isset(optional($providerResp)->q->NetCharge) || isset($providerResp->q->severity) && $providerResp->q->severity == 'SUCCESS') {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }

        $message = Constant::INVALID_CREDS_MSG;
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));

    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getXPOEndpoint();
        $data = self::getRequestParams($params);
        $requestData = http_build_query($data);
        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }


    /**
     * @param $params
     * @param $type
     * @return array
     */
    public static function getRequestParams($params)
    {
        $data = array(

            'carrierName' => 'xpoLogistics',
            'carrier_mode' => 'test', // use test / pro

            /*
              comment "dont_auth" if you want Authentication.
              Uncomment "dont_auth" and set 1 if you don't want Authentication for license key and domain name etc.
             */
            'dont_auth' => '1',
            'platform' => 'shopify',
            'sever_name' => $params['store_url'],//'https://wwesmallpackages.eniture.com/',
            // -------------Carrier Credentials------------- //
            'UserName' => $params['username'], //'tortiz2',
            'Password' => $params['password'], //'Funtimes1',
            'CUSTNMBR' => $params['customer_account_number'],
            'physicalZipCode' => $params['billing_postal_code'],
            'requestType' => $params['test_account_number'] == 2 ? "thirdParty" : "shipper",
            'thirdPartyAccountNumber' => $params['bill_to_account_number'],

            // -------------Sender Address------------- //
            'senderCity' => 'Houston',
            'senderState' => 'TX',
            'senderZip' => '77009',
            'senderCountryCode' => 'US',
            // -------------Receiver Address------------- //
            'receiverCity' => 'Chicago',
            'receiverState' => 'IL',
            'receiverZip' => '60701',

            'Accessorial' =>
                array(
                    'DLG' => '',
                    'RSD' => '',
                ),
            'commdityDetails' =>
                array(
                    'is11FeetShipment' => '',
                    'handlingUnitDetails' =>
                        array(
                            0 =>
                                array(
                                    'lineItemClass' => 'DensityBased',
                                    'lineItemWeight' => '100',
                                    'lineItemLength' => '7',
                                    'lineItemWidth' => '9',
                                    'lineItemHeight' => '8',
                                    'lineItemDescription' => 'Pc Table',
                                    'lineItemQuantity' => '1',
                                ),
                        ),
                ),
        );

        if (!empty($params['api_key'])) {
            $data['basicAccessToken'] = $params['api_key'];
            $data['xpoApiVersion'] = '1.0';

        }

        return $data;
    }
}
