<?php

namespace App\CustomClasses;


use App\Models\QuoteSettings;

class CarrierProviders
{
    /**
     * @param array $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveQuoteSettings(array $params)
    {
        $toRemoveKeys = removeCommonKeys();
        $quoteSettings = removeKeyValues($toRemoveKeys, $params);
        return QuoteSettings::addOrUpdateQuoteSettings($params['installed_provider_id'], $quoteSettings);
    }

    /**
     * @param array $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function getQuoteSettings(array $params)
    {
        return QuoteSettings::getQuoteSettings($params['installed_provider_id']);
    }

}
