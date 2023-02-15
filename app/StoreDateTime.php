<?php

namespace App;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Support\Facades\Log;

class StoreDateTime
{

    public static function getStoreDateTime($shop)
    {
        /**
         * Get the details of the shop from Shopify.
         */
        try {
            $shopDetails = (new ShopifyFunctions())->getShopDetails($shop);
            $shopDetails = (new CurlRequest())->enSingleCurlRequest($shopDetails['endpoint'],
                $shopDetails['request'], $shopDetails['headers'], $shopDetails['method'], false);
            $shopDetails = jsonDecode($shopDetails['response'], true);
            /**
             * System's date (Our server's date)
             */
            $systemTime = date('Y-m-d H:i:s');

            $datetime = new \DateTime($systemTime);

            /**
             * Shop timezone and time
             */
            $shopTimezone = $shopDetails['shop']['iana_timezone'];
            $shopTime = new \DateTimeZone($shopTimezone);

            /**
             * Set our system timezone to shop's timezone.
             */
            $datetime->setTimezone($shopTime);

            // Convert time to date format

            return $datetime->format('Y-m-d H:i:s');


        } catch (\Exception $exception) {
            Log::info('Exception on getting date and time of shop ' . jsonEncode($exception->getMessage()));
            return null;

        }

    }
}
