<?php

namespace App\Constants;

use App\Models\Configuration;

class Endpoints
{
    public static function getFedexEndpoint()
    {
        return Configuration::getKeyValue('fedex_ws_endpoint');
    }

    public static function getCdnLogEndpoint()
    {
        return Configuration::getKeyValue('cdn_ws_endpoint');
    }

    public static function smartyEndpoint()
    {
        //return Configuration::getKeyValue('smarty_endpoint');
        return 'https://api.smartystreets.com/street-address';
    }
}
