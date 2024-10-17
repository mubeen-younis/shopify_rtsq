<?php

namespace App\Http\Middleware;

use App\Models\StoreWebToken;
use App\Traits\ProductAPIResponses;
use Closure;
use Illuminate\Http\Request;

class AuthShopHeader
{
    use ProductAPIResponses;

    /**
     * Handle an incoming request.
     *
     * @param \Illuminate\Http\Request $request
     * @param \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse) $next
     * @return \Illuminate\Http\JsonResponse
     */
    public function handle(Request $request, Closure $next)
    {
        $shop = $request->header('X-Shopify-Shop');

        // Return error if X-Shopify-Shop is missing in the header.
        if (empty($shop)) {
            return $this->error('X-Shopify-Shop : Authentication header is missing', 203);
        }

        $store = StoreWebToken::isExist($shop);

        // Return error if there is no shop available in the database.
        if (blank($store)) {
            return $this->error('[API] Invalid shop URL (unrecognized shop url)', 401);
        }

        if (!(auth()->user()->id === $store->id && auth()->user()->name === $store->name)) {
            return $this->error('Unauthenticated', 401);
        }


        if (!blank($shop)) {
            $request->merge(['shop' => $shop]);
        }
        return $next($request);
    }
}
