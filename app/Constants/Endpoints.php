<?php

namespace App\Constants;

use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\URL;

class Endpoints
{
    public static function getFedexEndpoint()
    {
        return 'eniture-dev3.com/ws/index.php';
    }

    public static function getCdnLogEndpoint()
    {
        if (App::environment('local')) {
            return 'eniture-dev3.com/ws/index.php';
        } elseif (App::environment('staging')) {
            return 'eniture-qa.com/ws/index.php';
        } else {
            return 'eniture-qa.com/ws/index.php';
        }
    }

    public static function getTmsLogEndpoint()
    {
        return 'eniture-dev3.com/ws/index.php';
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

    public static function dev3WsEndPoint()
    {
        return 'eniture-dev3.com/ws/index.php';
    }
}
