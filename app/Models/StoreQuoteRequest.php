<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class StoreQuoteRequest extends Model
{
    use HasFactory;

    protected $table = "store_quote_request";

    protected $fillable = ['quote_response', 'details_hash', 'final_response'];

    public static function saveRequestPayload($requestPayload, $storeId)
    {

        $save = new self();
        $save->request_payload = base64_encode(jsonEncode($requestPayload));
        $save->details_hash = md5(jsonEncode($requestPayload));
        $save->store_id = $storeId;
        $save->save();
        return $save->id;
    }


    public static function updateQuotesResponse($quoteId, $response, $finalResponse)
    {
        try {
            self::where('id', $quoteId)->update(['quote_response' => jsonEncode($response), 'final_response' => jsonEncode($finalResponse)]);
        } catch (\Exception $exception) {
            Log::info('Error on updating Quote Response ' . $exception->getMessage());
        }
    }


    public static function getQuotesResponse($id)
    {

        $resp = optional(self::where('id', $id)->first())->quote_response;
        if (blank($resp)) {
            return [];
        }
        return jsonDecode($resp, true);
    }
}
