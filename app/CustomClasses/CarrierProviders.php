<?php

namespace App\CustomClasses;


use App\Models\QuoteSettings;

class CarrierProviders
{
    public static function saveQuoteSettings($params)
    {
        dd($params);
        $quoteSettings=$params;
        QuoteSettings::addOrUpdateQuoteSettings($params['installed_provider_id'],$quoteSettings);
    }

}
