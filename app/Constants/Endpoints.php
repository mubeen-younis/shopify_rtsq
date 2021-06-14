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
}
