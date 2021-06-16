<?php

namespace App\Http\Controllers;

use App\CustomClasses\CarrierProviders;
use App\CustomClasses\ProductLocation;
use App\Models\InstalledProviders;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class QuoteController extends Controller
{
    public $shop;
    public $shopId;
    public $items = [];

    public $destination = [];
    public $originWithItems = [];
    public $installedAddons = [];
    public $requestPayload;
    public $installedProviders;

    public $quotesRequest = [];
    public $quotesResponse = [];
    public $finalRatesResponse = [];


    public function getQuote(Request $request)
    {
        Log::info('Quote Request Payload' . jsonEncode($request->all()));
        $this->requestPayload = $request->all();
        $this->shop = $this->requestPayload['shop'];

        Log::info('Shop ' . $this->shop);
        $this->shopId = Store::getStoreIdFromShop($this->shop);
        // If No Store Found
        if (blank($this->shopId)) {
            Log::info('No Shop Found');
            return [];
        }
        // Getting Destination from payload
        $this->destination = $this->requestPayload['rate']['destination'] ?? [];
        Log::info('Destination ' . jsonEncode($this->destination));

        $this->items = $this->requestPayload['rate']['items'] ?? [];
        Log::info('Destination ' . jsonEncode($this->items));


        // TODO: Will be dynamic when we add addons
        $this->installedAddons = [];
        Log::info('Installed Addons ' . jsonEncode($this->installedAddons));

        // TODO: Will be dynamic when product settings done
        $this->originWithItems = ProductLocation::groupProductsLocation(getObjectData($this, []));
        Log::info('Origin With Items ' . jsonEncode($this->originWithItems));

        // Getting Installed Providers and there Quote Settings and Connection Settings
        $this->installedProviders = optional(InstalledProviders::getStoreInstalledProvidersById($this->shopId))->toArray();
        Log::info('Installed Providers Quote Settings and Connection Settings', $this->installedProviders);

        // If No Provider Found
        if (blank($this->installedProviders)) {
            Log::info('No installed Providers Found');
            return [];
        }
        // Making all installed carriers request array
        $this->makeProvidersRequest();
        // Passing final request array and getting quotes from Web Services
        $this->getQuotesFromWs();
        // Applying Quote Settings and getting responses
        $this->getFinalRatesResponse();


        return response()->json($this->finalRatesResponse);
    }

    public function makeProvidersRequest()
    {
        foreach ($this->installedProviders as $provider) {
            $providerName = $provider['route'];
            $installedProvId = $provider['installed_provider_id'];
            $providerClass = SettingsController::getProviderClass($providerName);
            if (!class_exists($providerClass)) {
                Log::info('Class Not Found Providers Request' . $providerClass);
                continue;
            }
            // fedex priority
            // fedex priority
            //Fedex-1[32550]
            //Fedex-1[32555]
            //Fedex-2[32550]
            //Fedex-2[32555]
            $this->quotesRequest[$providerName . '-' . $installedProvId] = $providerClass::getProviderQuoteRequest($provider, getObjectData($this, [])
            );
        }

    }


    public function getQuotesFromWs()
    {
        $this->quotesResponse = CarrierProviders::getQuotesFromWs($this->quotesRequest);
    }

    public function getFinalRatesResponse()
    {
        $ratesResponse = [];
        foreach ($this->quotesResponse as $providerWithId => $response) {
            $providerWithId = explode('-', $providerWithId);
            // $providerWithId[0]= Provider Name
            // $providerWithId[1]= Provider Id
            $providerName = $providerWithId[0];
            $providerId = $providerWithId[1];
            $providerClass = SettingsController::getProviderClass($providerName);
            if (!class_exists($providerClass)) {
                Log::info('Class Not Found Providers Response ' . $providerClass);
                continue;
            }
            $ratesResponse = array_merge($ratesResponse, $providerClass::getProviderRatesResponse($response, $providerId, getObjectData($this, [])
            ));

        }
        $this->finalRatesResponse['rates'] = $ratesResponse;
    }

    public function testRatesResponse()
    {
        $fedex1[0]['service_name'] = 'Fedex_p';
        $fedex1[0]['service_code'] = 'ON';
        $fedex1[0]['total_price'] = 900;
        $fedex1[0]['description'] = 'Test abc';
        $fedex1[0]['currency'] = 'USD';
        $fedex2[1]['service_name'] = 'Fedex_p2';
        $fedex2[1]['service_code'] = 'ON';
        $fedex2[1]['total_price'] = 780;
        $fedex2[1]['description'] = 'Test abc';
        $fedex2[1]['currency'] = 'USD';
        $cc['rates'] = array_merge($fedex1, $fedex2);
        return response()->json($cc);
    }
}
