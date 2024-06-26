<?php

namespace App\Http\Controllers;

use App\Models\StoreWebToken;
use Illuminate\Http\Request;

class StoreWebTokenController extends Controller
{
    //

    public function register(Request $request)
    {
        $fields = $request->validate([
            'shop' => 'required|string|max:255',
            'name' => 'required|string|max:255'
        ]);

        $store = StoreWebToken::firstWhere([
                'name' => $fields['shop'],
            ]
        );
        if (empty($store)) {
            $store = StoreWebToken::create([
                    'name' => $fields['shop'],
                ]
            );
        }

        $token = $store->createToken($fields['name'])->plainTextToken;
        $token = explode('|', $token, 2)[1];

        $response = [
            'store' => $store,
            'token' => $token
        ];

        return response($response, 201);
    }
}
