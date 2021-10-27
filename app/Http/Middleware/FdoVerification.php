<?php

namespace App\Http\Middleware;

use App\Models\Store;
use Closure;
use Illuminate\Http\Request;

class FdoVerification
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
        $storeUrl = $request->header('X-Shopify-Shop') ?? null;
        $accessToken = $request->header('X-Shopify-Access-Token') ?? null;
        // If blank store of access token
        if (blank($storeUrl) || blank($accessToken)) {
            return fdoError('Authentication header is missing', 401);
        }

        $storeId = Store::getStoreIdFromShop($storeUrl);
        if (!blank($storeId)) {
            $request['store_id'] = $storeId;
        } else {
            return fdoError('Store Not Found', 404);
        }
        return $next($request);
    }
}
