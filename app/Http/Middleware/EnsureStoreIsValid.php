<?php

namespace App\Http\Middleware;

use App\Models\Store;
use Closure;
use Illuminate\Http\Request;

class EnsureStoreIsValid
{
    /**
     * Handle an incoming request.
     *
     * @param \Illuminate\Http\Request $request
     * @param \Closure $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        if (!empty($request->store_url)) {
            $storeId = Store::getStoreIdFromShop($request->store_url);
            if (!blank($storeId)) {
                $request['store_id'] = $storeId;
                return $next($request);
            } else {
                return response()->json(['error' => true,
                    'data' => [],
                    'message' => 'Store NOt Found'
                ], 401);
            }
        } else {
            return response()->json(['error' => true,
                'data' => [],
                'message' => 'Please Make Sure there is store url in request'
            ], 401);
        }
    }
}
