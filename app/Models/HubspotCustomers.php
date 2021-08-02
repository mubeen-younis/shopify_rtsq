<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use App\Models\Store;

class HubspotCustomers extends Model
{
    use HasFactory;

    protected $table = "hubspot_customers";
    protected $fillable = ['store_id', 'domain', 'shop_raw_info','hubspot_id','ws_request','ws_response'];
    public static function getData($shop)
    {
        $storeId = Store::getStoreIdFromShop($shop);
        $customers = HubspotCustomers::where(['store_id' => $storeId])->first();
        if (!blank($customers)) {
            return $customers->toArray();
        }
        return [];
    }
    public static function addOrUpdateCustomer($shop, $shopData,$hubspotId,$hubspotResponse,$postData)
    {
        $storeId = Store::getStoreIdFromShop($shop);
        $storeWhere = ["store_id" => $storeId];
        $customer = HubspotCustomers::firstOrNew($storeWhere);
        $customer->store_id = $storeId;
        $customer->domain = $shopData['domain'];
        $customer->hubspot_id = $hubspotId;
        $customer->shop_raw_info = json_encode($shopData);
        $customer->ws_request = json_encode($postData);
        $customer->ws_response = json_encode($hubspotResponse);
        $customer->updated_at = now();
        $customer->save();
        Log::info('Customer data Updated in DB' . jsonEncode($customer));
        Log::info('Customer data updated in db successfully');
        return $customer->id;
    }
}
