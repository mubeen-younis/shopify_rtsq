<?php

namespace App\CustomClasses\Cache;

use App\Models\StoreQuoteRequest;
use Carbon\Carbon;

class RequestCache
{

    /**
     * Sends Cached Response
     * @param $requestPayload
     * @param $storeId
     * @return array|mixed
     */
    public static function cachedResponse($requestPayload, $storeId)
    {
        $hashedRequest = md5(jsonEncode($requestPayload));
        $interval = Carbon::now()->subMinutes(15)->toDateTimeString();
        $cachedResponse = StoreQuoteRequest::where(['details_hash' => $hashedRequest,
            'store_id' => $storeId])
            ->where('updated_at', '>=', $interval)
            ->latest()
            ->first();
        if (blank($cachedResponse)) {
            return [];
        }
        $finalResponse = jsonDecode($cachedResponse->final_response) ?? [];
        return $finalResponse;
    }
}
