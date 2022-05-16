<?php


namespace App\CustomClasses\Webhooks;


use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Support\Facades\Log;


class CarrierService
{
    /**
     * @param $shop
     */
    public static function registerCarrierService($shop)
    {
        $details = (new ShopifyFunctions())->registerCarrierServiceDetails($shop);
        $response = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], 'POST', false);
        Log::info('Registering  Carrier Service : Shop : ' . $shop . ' Response : ' . jsonEncode($response));
    }


}
