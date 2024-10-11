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
        if (!empty($request->store_url) || !empty($request->shop)) {
            $storeUrl = !empty($request->store_url) ? $request->store_url : (!empty($request->shop) ? $request->shop : '');
            $storeId = Store::getStoreIdFromShop($storeUrl);
            if (!blank($storeId)) {
                $request['store_id'] = $storeId;
                $request['store_url'] = $storeUrl;
                return $next($request);
            } else {
                return responseContent(arrayOfResponse(true, 'Store Not Found'), 401);
            }
        } else {
            return responseContent(arrayOfResponse(true, 'Please Make Sure there is store url in request'), 401);
        }
    }
}
