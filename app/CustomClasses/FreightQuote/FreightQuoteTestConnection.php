<?php


namespace App\CustomClasses\FreightQuote;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class FreightQuoteTestConnection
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
        Log::info('FreightQuote Test Connection Request- ' . jsonEncode($request));
        Log::info('FreightQuote Test Connection Endpoint- ' . $request['endpoint']);
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('FreightQuote Test Connection Response- ' . jsonEncode($providerResp));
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
        $endPoint = self::$protocol . Endpoints::getFreightQuoteEndpoint();
        $data = array(
            'platform' => 'shopify',
            'server_name' => $params['store_url'] ?? '',
            'carrierName' => 'b2b',
            'carrier_mode' => 'test',
            'name' => $params['username'] ?? '',
            'password' => $params['password'] ?? '',
            //------------------------------------------------
            'receiverCity' => 'Fayetteville',
            'receiverState' => 'GA',
            'receiverZip' => '30215',
            'receiverCountryCode' => 'US',
            'senderCity' => 'Chicago',
            'senderState' => 'IL',
            'senderZip' => '60701',
            'senderCountryCode' => 'US',
            'accessorial' => [],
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
