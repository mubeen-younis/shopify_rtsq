<?php

namespace App\Constants;

use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\URL;

class Endpoints
{
    protected static $wsQaEndpoint = 'https://eniture-qa.com/ws/index.php';
    protected static $wsDevEndpoint = 'eniture-dev3.com/ws/index.php';

    public static function getFedexEndpoint()
    {
        return 'eniture-dev3.com/ws/index.php';
    }

    public static function getCdnLogEndpoint()
    {
        if (App::environment('local')) {
            return self::$wsDevEndpoint;
        } elseif (App::environment('staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'eniture.com/ws/index.php';
        }
    }

    public static function getTmsLogEndpoint()
    {
        if (App::environment('local')) {
            return self::$wsDevEndpoint;
        } elseif (App::environment('staging')) {
            return self::$wsQaEndpoint;
        } else {
            return 'ws088tms.eniture.com';
        }
    }

    public static function smartyEndpoint()
    {
        return 'https://api.smartystreets.com/street-address';
    }

    public static function distanceMatrixUrl()
    {
        return 'https://maps.googleapis.com/maps/api/distancematrix/json?units=imperial&';
    }

    public static function locationFromZip()
    {
        return 'https://maps.googleapis.com/maps/api/geocode/json';
    }


    public static function carrierServiceUrl()
    {
        return removeHttp(URL::to('/api/get_quote'));
    }

    public static function chargeRedirectUrl()
    {
        if (App::environment('local')) {
            return 'monolithic-app-ui.eniture-dev3.com/approveCharge';
        } elseif (App::environment('staging')) {
            return 'rtsq.eniture-qa.com/approveCharge';
        } else {
            return 'rtsq.eniture.com/approveCharge';
        }
    }

}
