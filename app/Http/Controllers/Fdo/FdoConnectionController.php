<?php

namespace App\Http\Controllers\Fdo;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Http\Controllers\Controller;
use App\Models\FdoStore;
use App\Models\Locations;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;

class FdoConnectionController extends Controller
{
    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function connectFdo(Request $request)
    {
        $storeName = $request->store_url ?? '';
        $companyId = $request->company_id ?? '';
        $storeId = $request->store_id;
        $request = [
            'store_name' => $storeName,
            'company_id' => $companyId,
            'app_name' => 'RTSQ'
        ];
        $endpoint = Endpoints::fdoValidateCompanyUrl();
        $curlResp = (new CurlRequest())->enSingleCurlRequest($endpoint, $request, [], 'POST', false);
        $response = jsonDecode($curlResp['response'], true);
        if (!blank($response)) {
            if ($response['is_valid'] == false) {
                return responseContent(arrayOfResponse(true, 'Not a valid Company Id'));
            }
            if ($response['is_valid'] == true && $response['is_connected'] === 0) {
                return responseContent(arrayOfResponse(true, 'Company Id ' . $companyId . ' is already connected to Freightdesk Online'));
            }

            if ($response['is_valid'] == true && $response['is_connected'] == false) {
                $this->saveFdoConnection($companyId, $storeId);
                $externalUrl = $this->buildFdoExternalUrl($companyId, $storeName);
                return responseContent(arrayOfResponse(false, '', ['external_url' => $externalUrl]));
            }
        }

        return responseContent(arrayOfResponse(true, 'Server Error'));
    }


    public function saveFdoConnection($companyId, $storeId)
    {
        FdoStore::saveOrUpdateFdoConnection($companyId, $storeId, false);
    }


    public function buildFdoExternalUrl($companyId, $storeUrl)
    {
        $apiKey = config('app.SHOPIFY_CLIENT_ID');
        $request = ['company' => $companyId,
            'shopify_store_url' => $storeUrl,
            'api_key' => $apiKey,
            'shopify_rtsq' => "yes"
        ];
        $externalUrl = Endpoints::fdoShopifyConUrl() . "?" . http_build_query($request);
        return $externalUrl;
    }

    public function checkFdoConnectivity(Request $request)
    {
        $fdoConnection = FdoStore::checkFdoConnectivity($request->store_id);
        if (blank($fdoConnection)) {
            return responseContent(arrayOfResponse(true, 'Not connected to Fdo'));
        }
        if ($fdoConnection['status'] == false) {
            return responseContent(arrayOfResponse(true, 'Previously connected to Fdo'));
        }
        return responseContent(arrayOfResponse(false, '', ['fdo' => $fdoConnection]));


    }


}
