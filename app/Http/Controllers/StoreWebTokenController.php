<?php

namespace App\Http\Controllers;

use App\Models\StoreWebToken;
use App\Traits\ProductAPIResponses;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;

class StoreWebTokenController extends Controller
{
    use ProductAPIResponses;

    //

    public function createToken(Request $request)
    {
        $store = $request->store_url ?? null;
        $tokenName = $request->token_name ?? null;
        if (empty($store) || empty($tokenName)) {
            return response(arrayOfResponse(true, 'Request not properly formatted'));
        }

        $store = StoreWebToken::getStoreInstance($store);

        $token = $store->createToken($tokenName)->plainTextToken;
        $token = explode('|', $token, 2)[1];


        $response = [
            'store' => $store,
            'token' => $token
        ];

        return responseContent(arrayOfResponse(true, '', $response));

    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function showStoreTokens(Request $request)
    {
        $store = $request->store_url ?? null;
        if (empty($store)) {
            return responseContent(arrayOfResponse(true, 'No store url.'));
        }

        $store = $this->getStoreInstance($store);

        if (empty(optional($store)->tokens)) {
            return responseContent(arrayOfResponse(false, '', ['tokens' => []]));

        }

        $tokens = $store->tokens->map(function ($token) {
            return $token->toArray() + [
                    'last_used_ago' => optional($token->last_used_at)->diffForHumans(),
                ];
        });
        return responseContent(arrayOfResponse(false, '', ['tokens' => $tokens]));


    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function deleteToken(Request $request)
    {
        $store = $request->store_url ?? null;
        $tokenID = $request->token_id ?? null;

        if (blank($store) || blank($tokenID)) {
            return responseContent(arrayOfResponse(true, 'Request not well formed.'));
        }

        $store = $this->getStoreInstance($store);
        // Revoke a specific token...
        $response = $store->tokens()->where('id', $tokenID)->delete();

        if ($response) {
            return responseContent(arrayOfResponse(false, 'Token deleted successfully'));
        }

        return responseContent(arrayOfResponse(true, 'Token not found.',));

    }


    public function getStoreInstance($storeURL)
    {
        return StoreWebToken::firstWhere([
                'name' => $storeURL,
            ]
        );
    }


    public function storeExistInRequest($request): bool
    {
        return !empty($request->store_url);
    }

    public function login(Request $request)
    {
        dd(4111311);

        //Check email
        $user = User::where('email', $request->email)->first();


        if (!$user || !Hash::check($request->password, $user->password)) {
            return response([
                'message' => ['These credentials do not match our records.']
            ], 401);
        }


        $token = $user->createToken('myapptoken')->plainTextToken;

        $response = [
            'user' => $user,
            'token' => $token
        ];

        return response($response, 201);
    }
}
