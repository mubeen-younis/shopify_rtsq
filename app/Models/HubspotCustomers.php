<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class HubspotCustomers extends Model
{
    use HasFactory;

    protected $table = "hubspot_customers";
    protected $fillable = ['shop', 'domain', 'shop_raw_info','timestamp','hubspot_id'];
    public static function getData($shop)
    {
        $customers = HubspotCustomers::where(['shop' => $shop])->first();
        if (!blank($customers)) {
            return $customers->toArray();
        }
        return [];
    }
    public static function addOrUpdateCustomer($shop, $shopData,$hubspotId)
    {
        $storeWhere = ["shop" => $shop];
        $customer = HubspotCustomers::firstOrNew($storeWhere);
        $customer->shop = $shop;
        $customer->domain = $shopData['domain'];
        $customer->hubspot_id = $hubspotId;
        $customer->shop_raw_info = json_encode($shopData);
        $customer->updated_at = now();
        $customer->save();
        Log::info('Customer data Updated in DB' . jsonEncode($customer));
        Log::info('Customer data updated in db successfully');
        return $customer->id;
    }
}
