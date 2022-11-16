<?php

namespace App\Http\Controllers\Fdo;

use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\Http\Controllers\Controller;
use App\Models\FdoStore;
use App\Models\Locations;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
        Log::info('FDO Connection Request' . jsonEncode($request) . 'Endpoint : ' . $endpoint . ' : Response ' . jsonEncode($response));
        if (!blank($response)) {
            if ((isset($response['is_valid']) && $response['is_valid'] == false) || (isset($response['status']) && $response['status'] == "ERROR")) {
                $message = $response['message'] ?? "Not a valid company Id";
                return responseContent(arrayOfResponse(true, $message));
            }
            if ((isset($response['is_valid']) && $response['is_valid'] == true) && ($response['is_connected'] === 0 || $response['is_connected'] == false)) {
                $this->saveFdoConnection($companyId, $storeId);
                $externalUrl = $this->buildFdoExternalUrl($companyId, $storeName);
                Log::info('FDO External Url: ' . $externalUrl);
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


    public function checkStoreIsRtsqUser(Request $request)
    {
        $shop = $request->shop ?? null;
        if (blank($shop)) {
            return fdoError('No shop in request', 200);
        }
        $isConnectable = Store::isStoreAnRtsqUser($shop);
        return response()->json(['rtsq' => $isConnectable]);
    }


    public function updateFdoStoreConnection(Request $request)
    {
        $shop = $request->shop ?? null;
        $status = $request->status ?? false;
        if (blank($shop) || !isset($request->status)) {
            return fdoError('No shop or status in request', 200);
        }
        $storeId = Store::getStoreIdFromShop($shop);
        if (blank($storeId)) {
            return fdoError('Not valid store', 200);
        }
        FdoStore::updateFdoStore($storeId, $status);
        return fdoSuccess(['success' => 'Updated successfully'], 200);
    }


    public function disconnectFdo(Request $request)
    {
        $storeId = $request->store_id;
        $storeUrl = $request->store_url;
        $endpoint = Endpoints::fdoDisconnectUrl() . "?store_name=" . $storeUrl;
        $curlResp = (new CurlRequest())->enSingleCurlRequest($endpoint, jsonEncode([]), [], 'POST', false);
        Log::info('Disconection Response ' . jsonEncode($curlResp));
        $curlResp = jsonDecode($curlResp['response'], true);
        if (!blank($curlResp)) {
            if (isset($curlResp['status']) && $curlResp['status'] == "SUCCESS") {
                FdoStore::updateFdoStore($storeId, false);
                return responseContent(arrayOfResponse(false, 'FreightDesk Online has been disconnected successfully'));
            }

        }
        return responseContent(arrayOfResponse(true, 'Server Error'));

    }


}
