<?php


namespace App\CustomClasses\Webhooks;


use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\Store;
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
        Log::info('Registering  Carrier Service : Shop : ' . $shop . ' Response : ' . $response['response']);
        $response = jsonDecode($response['response'], true);
        if (blank($response) || isset($response['errors'])) {
            Store::updateCarrierServiceStatus($shop, false);
            return responseContent(arrayOfResponse(true,'Carrier Service not registered! Please contact Real-Time Shipping Quotes App support team.'));
        }else{
            Store::updateCarrierServiceStatus($shop, true);
            return responseContent(arrayOfResponse(false,'Carrier Service registered successfully.'));
        }
    }


}
