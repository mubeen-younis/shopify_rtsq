<?php

namespace App\Http\Middleware;

use App\Models\Configuration;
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
        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        //$hmacHeader = $_SERVER['HTTP_X_SHOPIFY_HMAC_SHA256'];
        $data = file_get_contents('php://input');
        $secretKey = Configuration::getKeyValue('shopify_client_secret');
        $calculatedHmac = base64_encode(hash_hmac('sha256', $data, $secretKey, true));
        if (hash_equals($hmacHeader, $calculatedHmac)) {
            Log::info('Equal Data: ' . jsonEncode($data));
            return $next($request);
        } else {
            Log::info('Not Equal Data: ' . jsonEncode($data));
            Log::info('Not Equal Hmac: ' . $hmacHeader);
        }
    }
}
