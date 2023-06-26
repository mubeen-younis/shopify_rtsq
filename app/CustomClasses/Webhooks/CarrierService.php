<?php


namespace App\CustomClasses\Webhooks;


use App\Constants\Constant;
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
            /*
             * This line of code is added becasue if the shipping service is already registered
             * Shopify still gives the error of already configured app
             * So we are matching that string if the error is of already configured
             * We are returning a success response
             * Ticket# 1678396548
             * */
            $checkConfiguredErrorArr = $response['errors']['base'] ?? [];
            if (!blank($checkConfiguredErrorArr) && is_array($checkConfiguredErrorArr) && in_array(Constant::REG_SER_ERR_MSG, $checkConfiguredErrorArr)) {
                Store::updateCarrierServiceStatus($shop, true);
                return responseContent(arrayOfResponse(false, 'Carrier Service registered successfully.'));
            }
            /////////-------///////////
            Store::updateCarrierServiceStatus($shop, false);
            return responseContent(arrayOfResponse(true, 'Carrier Service not registered! Please contact Real-Time Shipping Quotes App support team.'));
        } else {
            Store::updateCarrierServiceStatus($shop, true);
            return responseContent(arrayOfResponse(false, 'Carrier Service registered successfully.'));
        }
    }


}
