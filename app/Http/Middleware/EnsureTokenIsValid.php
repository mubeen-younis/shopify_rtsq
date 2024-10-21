<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureTokenIsValid
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
// TODO : Need to change
        $frontEndDevStores = ["dev-zeeshan-1.myshopify.com", "dev-kabir-3.myshopify.com", "qa-mahnoor-1.myshopify.com", "dev-amr-pallet-2.myshopify.com"];

        if (!empty($request->store_url) && in_array($request->store_url, $frontEndDevStores)) {
            return $next($request);
        }

        if (!empty($request->header('authorization'))) {
            $clientSecret = config('app.SHOPIFY_CLIENT_SECRET');
            $token = $request->bearerToken();
            $tokenParts = explode(".", $token);
            // JWT Header
            $tokenHeader = $tokenParts[0];
            // JWT Payload
            $tokenPayload = $tokenParts[1];
            // JWT Signature
            $signature = $tokenParts[2];
            // COmbining header and payload
            $headAndPayload = $tokenHeader.'.'.$tokenPayload;
            // COmbining header and payload
            $computedHmac = hash_hmac('sha256', $headAndPayload, $clientSecret, true);
            // Second Step DOne
            $computedHmac = rtrim(strtr(base64_encode($computedHmac), '+/', '-_'), '=');
            // 3rd step done
            if (hash_equals($signature, $computedHmac)) {
                return $next($request);
            } else {
                // return $next($request);
                return response()->json([
                    'error' => true,
                    'message' => 'Token Mismatch',
                ], 401);
            }
        }
        return response()->json([
            'error' => true,
            'data' => [],
            'message' => 'No Token Found in Request',
        ], 404);
        /*$jwtArr = array_combine(['header', 'payload', 'signature'], explode('.', $token)); //convert token to associative array
    $calculatedHash = hash_hmac('sha256', $jwtArr['header'] . '.' . $jwtArr['payload'], $secretKey, true); //hmac the two first arguments
    $calculatedHash = rtrim(strtr(base64_encode($calculatedHash), '+/', '-_'), '='); //base64 url encode, trim =
    return $calculatedHash === $jwtArr['signature'];*/
    }
}
