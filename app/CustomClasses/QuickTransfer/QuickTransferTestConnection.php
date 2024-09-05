<?php

namespace App\CustomClasses\QuickTransfer;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class QuickTransferTestConnection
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

        Log::info('ABFFreight Test Connection Request- ' . jsonEncode($request));
        $providerResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('ABFFreight Test Connection Response- ' . jsonEncode($providerResp));

        $providerResp = jsonDecode($providerResp['response']);
        if (isset($providerResp->q->QUOTEID)) {
            return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
        }

        $message = optional($providerResp)->q->ERROR->ERRORMESSAGE ?? Constant::INVALID_CREDS_MSG;
        return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
    }


    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getABFFreightEndpoint();

        $data = array(
            'requestKey' => md5(time()),
            'unique_key' => md5(time()),
            'platform' => 'shopify',
            'carrierName' => 'abf',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'id' => $params['id'] ?? '',
            'dimWeightBaseAccount' => $params['weight_base_account'] ?? '0',
            'serverName' => $params['store_url'] ?? '',
            'senderCity' => 'fayetteville',
            'senderState' => 'GA',
            'senderZip' => '30214',
            'senderCountryCode' => 'US',
            'receiverCity' => 'atlanta',
            'receiverState' => 'GA',
            'receiverZip' => '30303',
            'receiverCountryCode' => 'US',
            'senderConsignee' => isset($params['request_as']) && $params['request_as'] == "third_party" ? 'TPBPay' : 'ShipAff',
            'accessorial' =>
                array(
                    'Acc_HAZ' => 'Y',
                    'Acc_RDEL' => 'Y',
                    'Acc_GRD_DEL' => 'Y',
                ),
            'commdityDetails' =>
                array(
                    0 =>
                        array(
                            'lineItemHeight' => '30',
                            'lineItemLength' => '30',
                            'lineItemWidth' => '30',
                            'lineItemClass' => '77.5',
                            'lineItemWeight' => '1100.10',
                            'piecesOfLineItem' => '4',
                            'lineItemPackageCode' => 'PLT',
                            'lineItemPackageType' => 'Box',
                            'lineItemPalletFlag' => '0',
                            'lineItemNMFC' => 'ABCD',
                        ),
                    1 =>
                        array(
                            'lineItemHeight' => '30',
                            'lineItemLength' => '30',
                            'lineItemWidth' => '30',
                            'lineItemClass' => '77.5',
                            'lineItemWeight' => '1100.10',
                            'piecesOfLineItem' => '4',
                            'lineItemPackageCode' => 'PLT',
                            'lineItemPackageType' => 'Box',
                            'lineItemPalletFlag' => '0',
                            'lineItemNMFC' => 'ABCD',
                        )
                ),
            'handlingUnitWeight' => '10',
            'maxWeightPerHandlingUnit' => '1000',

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

}
