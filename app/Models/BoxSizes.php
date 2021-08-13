<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class BoxSizes extends Model
{
    use HasFactory;

    protected $table = 'box_sizes';

    public static function getStoreBoxSizes($storeId)
    {
        return optional(self::where('store_id', $storeId)->where('product_id', null)->get())->toArray() ?? [];
    }

    public static function getAvailableBoxesOfStore($storeId)
    {
        return optional(self::where(['store_id' => $storeId,
                'product_id' => null, 'available' => 1])->get())->toArray() ?? [];
    }

    public static function getBoxesFromProductSettingsId($prodSettingsId)
    {
        return optional(self::where('product_id', $prodSettingsId)->get())->toArray() ?? [];
    }

    public static function addOrUpdateBox($params)
    {
        try {
            if (isset($params['box_uuid']) && !blank($params['box_uuid'])) {
                $box = self::where('uuid', $params['box_uuid'])->first();
                if (blank($box)) {
                    return responseContent(['error' => true, 'message' => 'Box not found']);
                }
                $message = 'Updated successfully';
                $save = 0;
            } else {
                $box = new self();
                $box->uuid = Str::orderedUuid()->toString();
                $message = 'Added successfully';
                $save = 1;
            }
            $box->name = $params['name'];
            $box->length = $params['length'];
            $box->width = $params['width'] ?? null;
            $box->height = $params['height'] ?? null;
            $box->max_weight = $params['max_weight'] ?? null;
            $box->box_weight = $params['box_weight'] ?? null;
            $box->fee = $params['fee'] ?? null;
            $box->available = $params['available'] ?? 0;
            $box->box_type_id = $params['box_type_id'] ?? null;
            $box->product_id = $params['product_id'] ?? null;
            $box->store_id = $params['store_id'] ?? null;
            $box->save();
            return arrayOfResponse(false, $message, ['save' => $save, 'installed_provider_uuid' => $box->uuid]);
        } catch (\Exception $exception) {
            return arrayOfResponse(true, 'Something went wrong');
        }

    }
}
