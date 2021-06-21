<?php

namespace App\Constants;

use Illuminate\Support\Facades\URL;

class Constants
{
    const WAREHOUSE = 1;
    const DROPSHIP = 2;
    const TEST_TYPE = 1;
    const JOB_TIMEOUT = 300;
    const APP_NAME = 'RTSQ';
    // TODO : WIll get from db
    const GOOGLE_DISTANCE_MATRIX_API_KEY = 'AIzaSyAEpMbPnNPg2I2_X_65ulD9eHCH5KG7Exc';
    const DISTANCE_MATRIX_URL = 'https://maps.googleapis.com/maps/api/distancematrix/json?units=imperial&';
    const SMARTY_AUTH_ID = '08c1de68-5ad4-51e0-2347-570cffad9270';
    const SMARTY_AUTH_TOKEN = 'mWpMet3Osmtl4raNPJY8';
}
