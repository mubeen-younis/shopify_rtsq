<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class OrderWidgetService extends Model
{
    use HasFactory;

    protected $table = 'order_widget_services';
    protected $fillable = ['order_id'];

    public static function getOrderWidgetData($uuidCode)
    {
        /*
         * Ticket# 1804798734
         * Date 10-08-23
         * Added this condition because if customer ups registered shipping code was matching "03"
         * Now we are checking that is a valid uuid then proceed next else return empty
         * */
        if (!Str::isUuid($uuidCode)) {
            return [];
        }
        return optional(self::where('uuid', $uuidCode)->first())->toArray();
    }

    public static function getOrderWidgetDataForFdo($orderId)
    {
        return optional(self::where('order_id', $orderId)->first())->toArray();
    }

    public static function updateOrderId($id, $orderId)
    {
        self::where('id', $id)->update(['order_id' => $orderId]);
        return responseContent(['error' => false, 'message' => 'Status Updated']);
    }


    /**
     * Save Order Widget Services
     * @param $services
     * @param $storeId
     * @param $requestId
     * @param $packagingId
     * @return void
     */
    public static function saveOrderWidgetServices($services, $storeId, $requestId, $packagingId = null)
    {
        $toInsertData = [];
        foreach ($services as $service) {
            $toInsertData[] = ['uuid' => $service['service_code'],
                'total_price' => $service['total_price'],
                'currency' => $service['currency'],
                'order_widget_data' => jsonEncode($service),
                'store_quote_request_id' => $requestId,
                'packaging_id' => $packagingId,
                'store_id' => $storeId,
                'installed_provider_id' => $service['provider_id'] ?? null,
                'created_at' => now(),
                'updated_at' => now()
            ];
        }
        self::insert($toInsertData);
    }
}
