<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Traits\OrderWidgetHelperTrait;
use App\Models\Billing;
use App\Models\InstalledProviders;
use App\Models\OrderWidgetService;
use App\Models\Provider;
use App\Models\QuoteSettings;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    use OrderWidgetHelperTrait;

    public $requestParams;
    public $hubspotController;

    public function __construct(Request $request)
    {
        $this->requestParams = $request->all();
        $this->hubspotController = new HubspotController();
    }

    public function ordersWebhook()
    {
        try {
            if ($this->requestParams['shop'] == "92b5d6-b7.myshopify.com") {
                return response(true, 200);
            }
            if ($this->requestParams['webhook_topic'] == "orders_create") {
                Log::info('Request Data Webhook:  ' . jsonEncode($this->requestParams));
                $notes = '';
                $orderWidgetDataDb = $this->getOrderWidgetDataDb();
                if (!blank($orderWidgetDataDb)) {
                    $writeQuoteDetails = $this->checkWriteQuoteDetails($orderWidgetDataDb);
                    if ($writeQuoteDetails) {
                        $shipments = $this->getOrderWidgetDetails($orderWidgetDataDb);

                        /** Case : Multi SHipment with both small and ltl in it
                         * This if block is used for identifying both shipments and get noted of them from there respective classes
                         */
                        if (blank($orderWidgetDataDb['installed_provider_id']) && isset($shipments['multi_provider_order_widget'])) {
                            $notes = $this->getMultiProviderOrderWidgetData($orderWidgetDataDb, $shipments);
                            /////////////////////////////////////
                        } else {
                            $providerClass = $this->getProviderClass($orderWidgetDataDb);
                            $extraParams = $this->getExtraParams($orderWidgetDataDb);
                            $extraParams['installed_provider_id'] = $orderWidgetDataDb['installed_provider_id'];
                            if (!blank($shipments) && !blank($providerClass)) {
                                $notes = $providerClass::getProviderOrderWidgetData($shipments, $extraParams);

                                //Added this code for showing source in single provider shipments - Means only LTL or only small
                                //$notes = self::appendSourceForSingleProvShipments($notes, $orderWidgetDataDb['installed_provider_id'], false, $shipments);
                                //////////////---------//////////////////
                            }
                        }

                        if (!blank($notes)) {
                            $this->updateNotesShopify($notes);
                        }
                    }
                }
            }

        } catch (\Exception $exception) {
            Log::info('Exception Occurred on order creating order widget' . $exception->getTraceAsString());
            return response(true, 200);
        }
        return response(true, 200);
    }

    public function appendSource()
    {

    }

    public function checkWriteQuoteDetails($orderWidgetDataDb)
    {
        $quoteSettings = QuoteSettings::getQuoteSettingsByInsId($orderWidgetDataDb['installed_provider_id']);
        if (!blank($quoteSettings)) {
            $settings = jsonDecode($quoteSettings->settings);
            if (!blank($settings)) {
                $selectedQuoteDetails = $settings->quote_details ?? false;
                // 2 = Value represents customer has selected to only write in Order details page
                if ((int)$selectedQuoteDetails == 2) {
                    Log::info('Customer selected not to write quote details but to show only on Order Details');
                    return false;
                }
            }
        }
        return true;
    }

    public function draftOrdersWebhook()
    {
        Log::info(' Draft Orders Request params: ' . jsonEncode($this->requestParams));
        Log::info('Draft Order Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function checkoutsWebhook()
    {
        return response(true, 200);
    }

    public function uninstallAppWebhook()
    {

        try {
            Log::info('Uninstall Request params: ' . jsonEncode($this->requestParams));
            Log::info('Uninstall Headers: ' . jsonEncode(getallheaders()));
            $store = Store::where('store_url', $this->requestParams['shop'])->first();
            if (!blank($store)) {
                $store->status = 0;
                $store->update();
                $this->hubspotController->deleteProduct($this->requestParams['shop'], $this->requestParams);
                Billing::deleteBillingFromStoreId($store->id);
                InstalledProviders::disableAllStoreInstProv($store->id);
            }
            return response(true, 200);
        } catch (\Exception $exception) {
            Log::info('Exception Occured on uninstall webhook ' . jsonEncode($exception->getMessage()));
            return response(true, 200);
        }

    }

    public function mandatoryGDPR()
    {
        Log::info('GDPR Webhook ' . jsonEncode($this->requestParams));
        return response(true, 200);
    }

    /**
     * @param $orderWidgetData
     * @return string
     */
    public function getProviderClass($orderWidgetData): string
    {
        $provider = InstalledProviders::getRouteIdByInstProviderId($orderWidgetData['installed_provider_id']);
        $providerClass = SettingsController::getProviderClass($provider);
        if (!class_exists($providerClass)) {
            Log::info('Class Not Found - Order Widget Request' . $providerClass);
            return false;
        }
        return $providerClass;
    }


    public function getOrderWidgetDetails($orderWidgetDataDb)
    {
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

        if (blank($orderWidgetDataIndex)) {
            Log::info('No order widget data found in the order_widget_index - column' . json_encode($orderWidgetDataDb));
            return false;
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

        return $orderWidgetDataIndex['order_widget_details'] ?? false;
    }

    public function getOrderWidgetDataDb()
    {
        $uuidCode = $this->requestParams['shipping_lines'][0]['code'] ?? null;
        $orderId = $this->requestParams['id'];
        Log::info('Order Id Webhook ' . $orderId);
        if (blank($uuidCode)) {
            Log::info('UUID Code not found from Shopify ' . $uuidCode);
            return '';
        }

        $orderWidgetDataDb = OrderWidgetService::getOrderWidgetData($uuidCode);
        Log::info('Order Widget Data DB ' . jsonEncode($orderWidgetDataDb));

        if (blank($orderWidgetDataDb)) {
            Log::info('No order widget data found from database');
            return '';
        }
        //updating order id in database
        OrderWidgetService::updateOrderId($orderWidgetDataDb['id'], $orderId);

        return $orderWidgetDataDb;
    }

    public function updateNotesShopify($notes)
    {
        Log::info('Notes made' . json_encode($notes));
        $orderId = $this->requestParams['id'];
        $shop = $this->requestParams['shop'];
        $existingNotes = $this->requestParams['note_attributes'] ?? false;
        // This is being done to avoid overwriting existing notes being previously entered by some other app or customer on store
        if (!blank($existingNotes)) {
            $plucked = collect($existingNotes)->pluck('value', 'name');
            $formattedNotes = $plucked->all();
            $formattedNotes['Note By Eniture'] = '';
            $notes = array_merge($formattedNotes, $notes);
            Log::info('Previous notes were not blank - after merging' . json_encode($notes));
        }
        $updateNotes = [
            'order' => [
                'id' => $orderId,
                'note_attributes' => $notes,
            ]
        ];
        $details = (new ShopifyFunctions())->updateOrderAdditionalNotes($shop, $orderId, $updateNotes);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest($details['endpoint'], $details['request'],
            $details['headers'], $details['method'], false);

        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);
        if (isset($shopifyResponse['errors'])) {
            Log::info('Could Not Update Order Widget - Error from Shopify' . json_encode($shopifyResponse));
        }
        Log::info('Notes updated on shopify:');
    }


    public function getExtraParams($orderWidgetDataDb)
    {
        return ['packaging_id' => $orderWidgetDataDb['packaging_id'] ?? null
        ];
    }
}
