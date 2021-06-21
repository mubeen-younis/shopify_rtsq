<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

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
        $insProvId = InstalledProviders::getInsprovIdByUuId($insProvId);
        try {
            $storeWhere = ['installed_provider_id' => $insProvId];
            $quoteSettings = self::firstOrNew($storeWhere);
            $quoteSettings->installed_provider_id = $insProvId;
            if (!$quoteSettings->exists) {
                $quoteSettings->uuid = Str::orderedUuid()->toString();
            }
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
    public static function getQuoteSettings($insProvId)
    {
        $quoteSettings = self::join('installed_providers', 'installed_providers.id', 'quote_settings.installed_provider_id')
            ->where('installed_providers.uuid', $insProvId)->first();
        if (!blank($quoteSettings)) {
            return responseContent(arrayOfResponse(false, '', ['quote_settings' => jsonDecode($quoteSettings->settings)]));
        }
        return responseContent(arrayOfResponse(true, 'Quote Settings Not Found'));

    }

    public static function getQuoteSettingsByInsId($insProvId)
    {
        return $quoteSettings = self::where('installed_provider_id', $insProvId)->first();

    }
}
