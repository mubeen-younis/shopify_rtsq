<?php

namespace App\Http\Middleware;

use App\Constants\Constant;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class EnsureWebhookIsValid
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
// Added For Testing
        if ($request->api_test = 1) {
            return $next($request);
        }
        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        //$hmacHeader = $_SERVER['HTTP_X_SHOPIFY_HMAC_SHA256'];
        $data = file_get_contents('php://input');
        $secretKey = config('app.SHOPIFY_CLIENT_SECRET');
        $calculatedHmac = base64_encode(hash_hmac('sha256', $data, $secretKey, true));

        if (hash_equals($hmacHeader, $calculatedHmac)) {
            Log::info('Request Passed');
            return $next($request);
        } else {
            Log::info('Not Equal Data: ' . jsonEncode($data));
            Log::info('Not Equal Hmac: ' . $hmacHeader);
        }
    }
}
