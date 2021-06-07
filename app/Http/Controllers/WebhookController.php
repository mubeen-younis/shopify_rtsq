<?php

namespace App\Http\Controllers;

use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public $requestParams;

    public function __construct(Request $request)
    {
        $this->requestParams = $request->all();
    }

    public function ordersWebhook()
    {
        Log::info('Orders Request params: ' . jsonEncode($this->requestParams));
        Log::info('Orders Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function draftOrdersWebhook()
    {
        Log::info(' Draft Orders Request params: ' . jsonEncode($this->requestParams));
        Log::info('Draft Order Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function checkoutsWebhook()
    {
        Log::info('Checkouts Request params: ' . jsonEncode($this->requestParams));
        Log::info('Checkouts Headers: ' . jsonEncode(getallheaders()));
        return response(true, 200);
    }

    public function uninstallAppWebhook()
    {
        Log::info('Uninstall Request params: ' . jsonEncode($this->requestParams));
        Log::info('Uninstall Headers: ' . jsonEncode(getallheaders()));
        Store::where('store_url', $this->requestParams['shop'])->update(['status' => 0]);
        return response(true, 200);
    }
}
