<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use function Symfony\Component\Translation\t;

class FedexTestConnection
{
    protected $curlRequest;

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
        $providerResp = jsonDecode($providerResp['response'], true);
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                "Not Valid Credentials";
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }
        return responseContent(arrayOfResponse(false, 'Test Connection Successful', ['type' => 1]));
    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = Endpoints::getFedexEndpoint();
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'fedex',
            'carrier_mode' => 'pro',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'key' => $params['authentication_key'] ?? '',
            'password' => $params['password'] ?? '',
            'AccountNumber' => $params['account_number'] ?? '',
            'MeterNumber' => $params['meter_number'] ?? '',
            'billingLineAddress' => '87 Elizabeth Avenue',
            'billingCity' => 'St. Johns',
            'billingState' => 'NF',
            'billingZip' => 'A1B1R6',
            'billingCountry' => 'CA',
            'receiverLineAddress' => '1202 Chalet Ln',
            'receiverCity' => 'HOUSTON',
            'receiverState' => 'TX',
            'receiverZip' => '77009',
            'receiverCountry' => 'US',
            'shippingChargesBy' => 'SENDER',
            'shippingChargesAccount' => '771325912',
            'third_party_account' => '',
            'freightAccountType' => 'SENDER',
            'physicalAddress' => '87 Elizabeth Avenue',
            'physicalCity' => 'St. Johns',
            'physicalStateOrProvinceCode' => 'NF',
            'physicalPostalCode' => 'A1B1R6',
            'physicalCountry' => 'CA',
            'accountType' => 'shipper',
            'shipmentDate' => '05/17/2021',
            'transactionId' => '1620844508',
            'role' => 'SHIPPER',
            'paymentType' => 'PREPAID',
            'CollectTermsType' => 'STANDARD',
            'Version' =>
                array(
                    'ServiceId' => 'crs',
                    'Major' => '18',
                    'Intermediate' => '0',
                    'Minor' => '0',
                ),
            'commdityDetails' =>
                array(
                    'handlingUnitDetails' =>
                        array(
                            'wsHandlingUnit' =>
                                array(
                                    0 =>
                                        array(
                                            'typeOfHandlingUnit' => 'YOUR_PACKAGING',
                                            'handlingUnitLengthCode' => 'IN',
                                            'handlingUnitVolumeCode' => 'CUBIC_FT',
                                            'handlingUnitWeightCode' => 'LB',
                                            'BillOfLaddingNumber' => 'BOL_12345',
                                            'PurchaseOrderNumber' => 'PO_12345',
                                            'lineItemHeight' => '5',
                                            'lineItemLength' => '24',
                                            'lineItemWidth' => '24',
                                            'lineItemClass' => '92.5',
                                            'lineItemWeight' => '100',
                                            'lineItemPiece' => '1',
                                            'lineItemDescription' => 'Heavy Stuff',
                                        ),
                                ),
                        ),
                ),
            'unique_key' => md5(time()),
            'serverName' => 'harold-snow.myshopify.com',
        );
// convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }
}
