<?php

namespace App\Http\Traits;

use App\Models\QuoteSettings;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
trait QuoteSettingTrait
{
    /**
     * @param array $params
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public static function saveQuoteSettings(array $params)
    {
        if (empty($params['installed_provider_id'])) {
            return responseContent(arrayOfResponse(true, 'No installed provider id'));
        }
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
