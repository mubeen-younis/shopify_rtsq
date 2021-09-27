<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreQuoteRequest extends Model
{
    use HasFactory;

    protected $table = "store_quote_request";

    public static function saveRequestPayload($requestPayload, $storeId)
    {

        $save = new self();
        $save->request_payload = base64_encode(jsonEncode($requestPayload));
        $save->store_id = $storeId;
        $save->save();
        return $save->id;
    }
}
