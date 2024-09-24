<?php


namespace App\CustomClasses\Fedex;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Models\InstalledProviders;
use Illuminate\Support\Facades\Log;
use function Symfony\Component\Translation\t;

class FedexTestConnection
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
        $providerResp = jsonDecode($providerResp['response'], true);
        Log::info('Fedex Test Response ' . jsonEncode($providerResp));
        if ((isset($providerResp['severity']) && $providerResp['severity'] == "ERROR") || blank($providerResp)) {
            $message = /*$providerResp['Message'] ??*/
                Constant::INVALID_CREDS_MSG;
            return responseContent(arrayOfResponse(true, $message, ['type' => 1]));
        }
        return responseContent(arrayOfResponse(false, Constant::TEST_CONN_SUCCESS_MSG, ['type' => 1]));
    }

    /**
     * @param $params
     * @return array
     */
    public static function getRequest($params)
    {
        $endPoint = self::$protocol . Endpoints::getFedexEndpoint();
        $billingCountry = $params['billing_address']['country'] ?? null;
        $billingCountry = strtoupper($billingCountry) == "US" ? "USA" : (strtoupper($billingCountry) == "CA" ? "CAN" : $billingCountry);
        $physicalCountry = $locationInfo['physical_address']['country'] ?? null;
        $physicalCountry = strtoupper($physicalCountry) == "US" ? "USA" : (strtoupper($physicalCountry) == "CA" ? "CAN" : $physicalCountry);
        $data = array(
            'requestKey' => md5(time()),
            'carrierName' => 'fedex',
            'carrier_mode' => 'test',
            'dont_auth' => '1',
            'platform' => 'shopify',
            'billingLineAddress' => $params['billing_address']['address'] ?? '',
            'billingCity' => $params['billing_address']['city'] ?? '',
            'billingState' => $params['billing_address']['state'] ?? '',
            'billingZip' => $params['billing_address']['zip_code'] ?? '',
            'billingCountry' => $params['billing_address']['country'] ?? '',
            'receiverLineAddress' => '1202 Chalet Ln',
            'receiverCity' => 'HOUSTON',
            'receiverState' => 'TX',
            'receiverZip' => '77009',
            'receiverCountry' => 'US',
            'shippingChargesBy' => 'SENDER',
            'shippingChargesAccount' => $params['shipper_account_number'] ?? '',
            'third_party_account' => $params['third_party_account_number'] ?? '',
            'freightAccountType' => 'SENDER',
            'physicalAddress' => $params['physical_address']['address'] ?? '',
            'physicalCity' => $params['physical_address']['city'] ?? '',
            'physicalStateOrProvinceCode' => $params['physical_address']['state'] ?? '',
            'physicalPostalCode' => $params['physical_address']['zip_code'] ?? '',
            'physicalCountry' => $params['physical_address']['country'] ?? '',
            'accountType' => 'shipper', // thirdParty / shipper
            'shipmentDate' => now()->format('m-d-Y'),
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
            'serverName' => $params['store_url'] ?? '',
        );

        if (isset($params['api_type']) && $params['api_type'] == 'new') {
            $data['clientId'] = $params['fedex_auth_key'] ?? '';
            $data['clientSecret'] = $params['fedex_secret_key'] ?? '';
            $data['requestForNewAPI'] = 1;
        } else {

            $data['key'] = $params['authentication_key'] ?? '';
            $data['password'] = $params['password'] ?? '';
            $data['AccountNumber'] = $params['billing_account_number'] ?? '';
            $data['MeterNumber'] = $params['meter_number'] ?? '';
        }

        Log::info('Fedex Test Request ' . jsonEncode($data));
// convert array to build query
        $requestData = http_build_query($data);

        return ['endpoint' => $endPoint,
            'request' => $requestData,
            'method' => 'POST',
            'headers' => []
        ];


    }
}
