<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuoteSettings extends Model
{
    use HasFactory;

    protected $table = 'quote_settings';
    protected $fillable = ['installed_provider_id'];

    /**
     * @param $insProvId
     * @param $quoteSett
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function addOrUpdateQuoteSettings($insProvId, $quoteSett)
    {
        //$quoteSett = ["abc"];
        try {
            $storeWhere = ['installed_provider_id' => $insProvId];
            $quoteSettings = self::firstOrNew($storeWhere);
            $quoteSettings->installed_provider_id = $insProvId;
            $quoteSettings->settings = !empty($quoteSett) ? jsonEncode($quoteSett) : json_encode([]);
            $quoteSettings->updated_at = now();
            $quoteSettings->save();
            return responseContent(arrayOfResponse(false, 'Quote settings saved successfully'));
        } catch (\Exception $exception) {
            return responseContent(arrayOfResponse(true, $exception->getMessage()));

        }

    }

    /**
     * @param $insProvId
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function getQuoteSettings(int $insProvId)
    {
        $quoteSettings = self::where('installed_provider_id', $insProvId)->first();
        if (!blank($quoteSettings)) {
            return responseContent(arrayOfResponse(false, '', ['quote_settings' => jsonDecode($quoteSettings->settings)]));
        }
        return responseContent(arrayOfResponse(true, 'Quote Settings Not Found'));

    }
}
