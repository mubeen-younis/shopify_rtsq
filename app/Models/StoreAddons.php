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
            if (isset($params['pallet']) && $params['pallet']) {
                $sbsAddOn = self::join('addons', 'addons.id', 'store_addons.addon_id')
                    ->where(['store_addons.store_id' => $params['store_id'],
                        'addons.code' => Constant::PALLET_PACKAGING])
                    ->select('store_addons.id')
                    ->first();
                $addonId = Addons::getPalletAddonId();
            } else {
                $sbsAddOn = self::join('addons', 'addons.id', 'store_addons.addon_id')
                    ->where(['store_addons.store_id' => $params['store_id'],
                        'addons.code' => Constant::MULTI_BOX_PACKAGING])
                    ->select('store_addons.id')
                    ->first();
                $addonId = Addons::getSbsAddonId();
            }

            $additionalSettings['opt_mode'] = $params['opt_mode'] ?? Constant::DEF_PKGING_MODE;
            $additionalSettings['sbs_disabled_mode'] = $params['sbs_disabled_mode'] ?? Constant::DEF_PKGING_MODE_SBS_DISABLED;

            if (blank($sbsAddOn)) {
                $sbsAddOn = new self();
                $sbsAddOn->uuid = Str::orderedUuid()->toString();
            } else {
                $sbsAddOn = self::where('id', $sbsAddOn->id)->first();
            }
            $sbsAddOn->notification_email_address = $params['notification_email_address'] ?? null;
            $sbsAddOn->status = $params['status'] ?? 0;
            $sbsAddOn->store_id = $params['store_id'];
            $sbsAddOn->addon_id = $addonId;
            $sbsAddOn->additional_settings = jsonEncode($additionalSettings);
            $sbsAddOn->save();
            return arrayOfResponse(false, 'Addon updated successfully', ['uuid' => $sbsAddOn->uuid]);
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
     * Checks Pallet Addon enabled against store
     * @param $storeId
     * @return bool
     */
    public static function isPalletAddonEnabled($storeId)
    {
        $sbsAddOn = optional(self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::PALLET_PACKAGING])->first())->toArray();
        if (blank($sbsAddOn)) {
            return false;
        }
        if ($sbsAddOn['status'] == 0) {
            return false;
        }
        return true;
    }


    /**
     * Returns sbs addon details
     * @param $storeId
     * @return array
     */
    public static function getSbsAddonDetails($storeId)
    {
        $sbsAddOn = optional(self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::MULTI_BOX_PACKAGING])
            ->select('store_addons.id', 'store_addons.notification_email_address', 'store_addons.status', 'store_addons.store_id',
                'store_addons.is_notified', 'addons.name', 'addons.code', 'addons.description', 'addons.usage_charge', 'addons.usage_charge_desc',
                'additional_settings')
            ->first())
            ->toArray();

        if (blank($sbsAddOn)) {
            return [];
        }

        if (!blank($sbsAddOn) && !empty($sbsAddOn['additional_settings'])) {
            $sbsAddOn = array_merge($sbsAddOn, jsonDecode($sbsAddOn['additional_settings'], true));
        }


        return $sbsAddOn;

    }

    /**
     * @param $storeId
     * @return array
     */
    public static function getPalletAddonDetails($storeId)
    {
        $sbsAddOn = optional(self::join('addons', 'addons.id', 'store_addons.addon_id')
            ->where(['store_addons.store_id' => $storeId,
                'addons.code' => Constant::PALLET_PACKAGING])
            ->select('store_addons.id', 'store_addons.notification_email_address', 'store_addons.status', 'store_addons.store_id', 'store_addons.is_notified', 'addons.name', 'addons.code', 'addons.description', 'addons.usage_charge', 'addons.usage_charge_desc')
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

