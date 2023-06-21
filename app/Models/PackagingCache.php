<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class PackagingCache extends Model
{
    use HasFactory;

    protected $table = "packaging_cache";

    protected static $requestCacheTimer = 15; // Cache time of the request

    /**
     * Saves packaging cache in DB
     * @param $params
     * @return mixed|void
     */
    public static function savePackagingData($params = [])
    {
        try {
            $packing = new self();
            $packing->payload = $params['payload'];
            $packing->response = jsonEncode($params['response']);
            $packing->type = $params['type'];
            $packing->store_id = $params['store_id'];
            $packing->save();
            return $packing->id;
        } catch (\Exception $exception) {
            Log::info('Exception on saving packaging cache ' . jsonEncode([$exception->getLine(), $exception->getMessage(), $exception->getFile()]));
        }
    }

    /**
     * Returns cached Response of a hashed request
     * @param $hashedRequest
     * @param $storeID
     * @return array|mixed
     */
    public static function getCachedResponse($hashedRequest, $storeID, $type)
    {
        try {
            $cachedRecord = optional(self::where(['payload' => $hashedRequest, 'store_id' => $storeID, 'type' => $type])->latest()->first())->toArray() ?? [];
            if (blank($cachedRecord)) {
                return [];
            }

            $recordCreatedAt = Carbon::parse($cachedRecord['created_at']);
            $timeNow = Carbon::now();
            Log::info('Time Now ' . $timeNow . ' Record created at ' . $recordCreatedAt . ' Date from DB ' . $cachedRecord['created_at']);
            if ($timeNow->diffInMinutes($recordCreatedAt) > self::$requestCacheTimer) {
                return [];
            }

            Log::info('Cached response for the request ' . time() . $cachedRecord['response']);
            return jsonDecode($cachedRecord['response'], true) ?? [];


        } catch (\Exception $exception) {
            return [];
        }


    }

    /**
     * Deletes all cache record from DB of store
     * @param $storeID
     * @return void
     */
    public static function deleteAllPackingCacheOfStore($storeID)
    {
        self::where(['store_id' => $storeID])->delete();
    }
}
