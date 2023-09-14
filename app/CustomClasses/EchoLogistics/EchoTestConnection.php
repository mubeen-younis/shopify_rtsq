<?php


namespace App\CustomClasses\EchoLogistics;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class EchoTestConnection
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
        Log::info('Echo Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $providerResp = jsonDecode($providerResp['response'], true);
        Log::info('Echo Test Connection Response- ' . jsonEncode($providerResp));

        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                Constant::INVALID_CREDS_MSG;
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }
        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }

    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getEchoEndpoint();
        $data = array(
            'platform' => 'shopify',
            'carrierType' => 'LTL',
            'carrierName' => 'echoLogistics',
            'carrier_mode' => 'test', // use test / pro
            'apiKey' => $params['api_key'] ?? '',
            'accountNumber' => $params['account_number'] ?? '',
            'serverName' => $params['store_url'] ?? '',
            'addressLine' => '165 Fieldstone Way',
            'receiverCity' => 'Fayetteville',
            'receiverState' => 'GA',
            'receiverZip' => '30214', //(Required)Postal Code, must be 5 digits for US addresses and 6 digits for Canadian addresses. Currently, Zip+4 is not supported
            // The destination address country two character code. Must be US or CA
            'receiverCountryCode' => 'US', //(required) string
            // States five digit zip code or Canadian alphanumeric postal code
            'senderZip' => '60701', //(required) string
            'senderCity' => 'Chicago',
            'senderState' => 'IL',
            //  Must be US or CA
            'senderCountryCode' => 'US', //(required) string
            'accessorials' => array( //(not required) array<string>
//        'RESIDENTIALDELIVERY'
            ),
            'commdityDetails' =>
                self::getLineItems(),
            'dont_auth' => '1'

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
                // The item national motor freight standard freight classification code
                'lineItemClass' => '70', //(required) string
                'lineItemHeight' => '10',
                'lineItemLength' => '10',
                'lineItemWidth' => '10',

                // The item weight measured in pounds or kilograms. Must be a positive integer.
                'lineItemWeight' => '600',  //(required) int
                'piecesOfLineItem' => '1',
            );
        }
        return $lineItem;
    }
}
