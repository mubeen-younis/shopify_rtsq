<?php

namespace App\CustomClasses;


use App\Http\Traits\ProvidersHelperTrait;
use App\Http\Traits\QuoteSettingTrait;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CarrierProviders
{
    use QuoteSettingTrait, ProvidersHelperTrait;

    /**
     * CarrierProviders constructor.
     */
    public function __construct()
    {

    }

    /**
     * Will get Quotes From WS and group response by providers
     * @param $provRequestArray
     * @return array
     */
    public static function getQuotesFromWs($provRequestArray)
    {
        $curlResp = self::providersCurl($provRequestArray);
        $groupedResp = self::groupResponseByProvider($curlResp);
        return $groupedResp;
    }




}
