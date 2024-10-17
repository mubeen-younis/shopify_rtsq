<?php

namespace App\Http\Controllers;

use App\Models\StoreWebToken;
use App\Traits\ProductAPIResponses;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class StoreWebTokenController extends Controller
{
    use ProductAPIResponses;


    protected $returnResponse;

    public function __construct()
    {
        $this->returnResponse = ['show' => false, 'token' => null];

    }

    /**
     * @param  Request  $request
     * @return ResponseFactory|Response
     */
    public function showStoreToken(Request $request)
    {

        $store = $request->store_url ?? null;

        if (empty($store)) {
            return responseContent(arrayOfResponse(true, 'No store url.', $this->returnResponse));
        }

        $store = $this->getStoreInstance($store);

        $this->returnResponse['token'] = $store->web_token ?? null;

        return responseContent(arrayOfResponse(false, '', $this->returnResponse));


    }

    public function getStoreInstance($storeURL)
    {
        return StoreWebToken::getStoreInstance($storeURL);
    }


    /**
     * @param  Request  $request
     * @return Application|ResponseFactory|Response
     */
    public function createToken(Request $request)
    {
        $store = $request->store_url ?? null;
        if (empty($store)) {
            return response(arrayOfResponse(true, 'Request not properly formatted'));
        }

        $store = $this->getStoreInstance($store);

        //delete previous tokens
        $store->tokens()->delete();

        $token = $store->createToken('api')->plainTextToken;
        $token = explode('|', $token, 2)[1];

        $tokenSubString = substr($token, -6);
        $store->web_token = $tokenSubString;
        $store->save();

        $this->returnResponse['show'] = true;
        $this->returnResponse['token'] = $token;

        return responseContent(arrayOfResponse(false, '', $this->returnResponse));

    }

}
