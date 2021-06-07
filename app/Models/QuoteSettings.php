<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuoteSettings extends Model
{
    use HasFactory;

    protected $table = 'quote_settings';

    public static function addOrUpdateQuoteSettings($insProvId, $quoteSettings)
    {
        $storeWhere = ['installed_provider_id' => $insProvId];
        $quoteSettings = self::firstOrNew($storeWhere);
        $quoteSettings->installed_provider_id = $insProvId;
        $quoteSettings->webhooks = jsonEncode($quoteSettings);
        $quoteSettings->updated_at = now();
        $quoteSettings->save();
        return $quoteSettings->id;
    }
}
