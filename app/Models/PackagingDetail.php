<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PackagingDetail extends Model
{
    use HasFactory;

    protected $table = 'packaging_details';

    public static function getPackagingData($uuidCode)
    {
        return optional(self::join('order_widget_services', 'order_widget_services.packaging_id', 'packaging_details.id')
            ->where('order_widget_services.uuid', $uuidCode)
            ->select('packaging_details.packaging_detail', 'order_widget_services.order_widget_data')
            ->first())->toArray();
    }


    public static function getPackagingDataById($id)
    {
        return optional(self::where('id', $id)
            ->select('packaging_details.packaging_detail')
            ->first())->toArray() ?? [];
    }


    public static function savePackagingDetails($itemsPacakging, $storeId, $requestPayload = [])
    {
        $packagingDetail = new self();
        $packagingDetail->packaging_detail = jsonEncode($itemsPacakging);
        $packagingDetail->request_payload = base64_encode(jsonEncode($requestPayload));
        $packagingDetail->store_id = $storeId;
        $packagingDetail->save();
        return $packagingDetail->id;
    }
}
