<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class StoreAddons extends Model
{
    use HasFactory;

    protected $table = 'store_addons';
    protected $fillable = ['is_notified'];

    public static function addOrUpdateSbsAddon($params)
    {
        try {
            $sbsAddOn = self::join('addons', 'addons.id', 'store_addons.addon_id')
                ->where(['store_addons.store_id' => $params['store_id'],
                    'addons.code' => Constant::MULTI_BOX_PACKAGING])
                ->select('store_addons.id')
                ->first();
            if (blank($sbsAddOn)) {
                $sbsAddOn = new self();
                $sbsAddOn->uuid = Str::orderedUuid()->toString();
            } else {
                $sbsAddOn = self::where('id', $sbsAddOn->id)->first();
            }
            $sbsAddOn->notification_email_address = $params['notification_email_address'] ?? null;
            $sbsAddOn->status = $params['status'] ?? 0;
            $sbsAddOn->store_id = $params['store_id'];
            $sbsAddOn->addon_id = Addons::getSbsAddonId();
            $sbsAddOn->save();
            return arrayOfResponse(false, 'Updated Successfully', ['uuid' => $sbsAddOn->uuid]);
        } catch (\Exception $exception) {
            return arrayOfResponse(true, 'Something went wrong', ['error' => $exception->getMessage()]);
        }

    }


    /**
     * @param $storeId
     * @return bool
     */
    public static function isSbsAddonEnabled($storeId)
    {
        $sbsAddOn = optional(self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::MULTI_BOX_PACKAGING])->first())->toArray();
        if (blank($sbsAddOn)) {
            return false;
        }
        if ($sbsAddOn['status'] == 0) {
            return false;
        }
        return true;
    }


    /**
     * @param $storeId
     * @return array
     */
    public static function getSbsAddonDetails($storeId)
    {
        $sbsAddOn = optional(self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::MULTI_BOX_PACKAGING])
                ->select('store_addons.id','store_addons.notification_email_address','store_addons.status','store_addons.store_id','store_addons.is_notified','addons.name','addons.code','addons.description','addons.usage_charge','addons.usage_charge_desc')  
                ->first())
                ->toArray();
        if (blank($sbsAddOn)) {
            return [];
        }
        return $sbsAddOn;

    }

    /**
     * @param $storeId
     * @return bool
     */
    public static function updateCappedAmountNotification($storeId, $notified)
    {
        self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::MULTI_BOX_PACKAGING])->update(['is_notified' => $notified]);
    }
}

