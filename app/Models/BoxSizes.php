<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class BoxSizes extends Model
{
    use HasFactory;

    protected $table = 'box_sizes';

    protected $fillable = ['available'];

    /**
     * Returns Sbs Boxes
     * @param $storeId
     * @return array
     */
    public static function getStoreBoxSizes($storeId)
    {
        return optional(self::where('store_id', $storeId)->where('product_id', null)->where('is_pallet', false)->get()->makeHidden(['id']))->toArray() ?? [];
    }

    /**
     * Returns Pallets
     * @param $storeId
     * @return array
     */
    public static function getStorePallets($storeId)
    {
        return optional(self::where('store_id', $storeId)->where('product_id', null)->where('is_pallet', true)->get()->makeHidden(['id']))->toArray() ?? [];
    }


    /**
     * @param $storeId
     * @return array
     */
    public static function getBoxesForFdo($storeId, $type)
    {
        $boxes = self::where('store_id', $storeId)
            ->where('product_id', null);
        $boxes->select(
            'box_sizes.id',
            'box_sizes.name as nickname',
            'box_sizes.length',
            'box_sizes.width',
            'box_sizes.height',
            'box_sizes.max_weight',
            'box_sizes.box_weight',
            'box_sizes.fee as box_fee ',
            'box_sizes.available'
        );
        switch ($type) {
            case "fedex":
                $boxes->join('boxes_type', 'boxes_type.id', 'box_sizes.box_type_id')
                    ->join('providers', 'providers.id', 'boxes_type.provider_id')
                    ->where('providers.route', 'FedexSmall');
                // ->addSelect('providers.route');
                break;
            case "custom":
                $boxes->where('box_sizes.box_type_id', null);
                break;
        }
        return optional($boxes->get())->toArray() ?? [];

    }


    public static function getAvailableBoxesOfStore($storeId)
    {
        return optional(self::where([
            'store_id' => $storeId,
            'product_id' => null,
            'available' => 1,
            'is_pallet' => 0
        ])->get())->toArray() ?? [];
    }

    /**
     * All available pallets of store
     * @param $storeId
     * @return array
     */
    public static function getAvailablePalletsOfStore($storeId)
    {
        return optional(self::where([
            'store_id' => $storeId,
            'product_id' => null,
            'available' => 1,
            'is_pallet' => 1
        ])->get())->toArray() ?? [];
    }


    public static function getBoxDetailByUuid($boxUuid)
    {
        return optional(self::where(['uuid' => $boxUuid])->first()->makeHidden(['id']))->toArray() ?? [];
    }

    public static function deleteBoxByUuid($boxUuid)
    {
        $detail = self::where(['uuid' => $boxUuid])->first();
        if (!blank($detail)) {
            $isPallet = $detail->is_pallet ?? false;
            $messageType = $isPallet ? 'Pallet' : 'Box';
            if ($isPallet && !empty($detail->product_id)) {
                $messageType = 'Handling Unit is';
            }
            self::where(['uuid' => $boxUuid])->delete();
            return arrayOfResponse(false, $messageType . ' deleted successfully');
        }
        return arrayOfResponse(true, 'Not found');

    }

    public static function updateBoxStatus($boxUuid, $status)
    {
        try {
            $isPallet = optional(self::where(['uuid' => $boxUuid])->first())->is_pallet ?? false;
            $messageType = $isPallet ? 'Pallet' : 'Box';
            self::where(['uuid' => $boxUuid])->update(['available' => $status]);

            return arrayOfResponse(false, $messageType . ' updated successfully');
        } catch (\Exception $exception) {
            return arrayOfResponse(true, $exception->getMessage());
        }
    }

    public static function getBoxesOfProduct($productId)
    {
        return optional(self::where(['product_id' => $productId, 'available' => 1])->get()->makeHidden(['id']))->toArray() ?? [];
    }

    public static function getBoxesOfProductWithId($productId, $isPallet = false)
    {
        return optional(self::where(['product_id' => $productId, 'available' => 1, 'is_pallet' => $isPallet])->get())->toArray() ?? [];
    }

    public static function getFedexSmallAvailableBoxes($storeId)
    {
        return self::join('boxes_type', 'boxes_type.id', 'box_sizes.box_type_id')
            ->join('providers', 'providers.id', 'boxes_type.provider_id')
            ->where([
                'store_id' => $storeId,
                'product_id' => null,
                'available' => 1,
                'providers.route' => Constant::FEDEX_SMALL_NAME
            ])
            ->select(
                'box_sizes.id',
                'box_sizes.fee',
                'box_sizes.name',
                'box_sizes.length',
                'box_sizes.width',
                'box_sizes.height',
                'box_sizes.max_weight',
                'box_sizes.box_weight',
                'box_sizes.box_type_id'
                ,
                'boxes_type.box_code'
            )->get();
    }


    public static function getUspsSmallAvailableBoxes($storeId)
    {
        return self::leftjoin('boxes_type', 'boxes_type.id', 'box_sizes.box_type_id')
            ->leftjoin('providers', 'providers.id', 'boxes_type.provider_id')
            ->where([
                'store_id' => $storeId,
                'product_id' => null,
                'available' => 1
            ])
            ->select(
                'box_sizes.id',
                'box_sizes.fee',
                'box_sizes.name as nickname',
                'box_sizes.length',
                'box_sizes.width',
                'box_sizes.height',
                'box_sizes.max_weight',
                'box_sizes.box_weight',
                'box_sizes.box_type_id'
                ,
                'boxes_type.box_code',
                'boxes_type.name as box_type'
            )->get();
    }

    /**
     * It returns a list of available boxes for Canada Post provder for a given store
     *
     * @param storeId the id of the store
     */
    public static function getCanadaPostSmallAvailableBoxes($storeId)
    {
        return self::leftjoin('boxes_type', 'boxes_type.id', 'box_sizes.box_type_id')
            ->leftjoin('providers', 'providers.id', 'boxes_type.provider_id')
            ->where([
                'store_id' => $storeId,
                'product_id' => null,
                'available' => 1,
                'box_type_id' => null
            ])
            ->select(
                'box_sizes.id',
                'box_sizes.fee',
                'box_sizes.name as nickname',
                'box_sizes.length',
                'box_sizes.width',
                'box_sizes.height',
                'box_sizes.max_weight',
                'box_sizes.box_weight',
                'box_sizes.box_type_id'
                ,
                'boxes_type.box_code',
                'boxes_type.name as box_type'
            )->get();
    }


    public static function getBoxNickname($boxId)
    {
        return optional(self::where(['id' => $boxId])->first())->name ?? null;
    }

    public static function getBoxFee($boxId)
    {
        return optional(self::where(['id' => $boxId])->first())->fee ?? 0;
    }


    public static function getBoxesFromProductSettingsId($prodSettingsId, $isPallet = false)
    {
        return optional(self::where(['product_id' => $prodSettingsId, 'is_pallet' => $isPallet])->get())->toArray() ?? [];
    }

    public static function getBoxesFromProductSettingsVariantId($variantSettingsID)
    {
        return optional(self::where('variant_id', $variantSettingsID)->get())->toArray() ?? [];
    }


    /**
     * @param $params
     * @return array|ResponseFactory|Response
     */
    public static function addOrUpdateBox($params)
    {
        try {
            $isPallet = $params['pallet'] ?? 0;
            $messageType = $isPallet ? 'Pallet' : 'Box';

            if ($isPallet && !empty($params['product_id'])) {
                $messageType = 'Handling Unit is';
            }

            if (isset($params['box_uuid']) && !blank($params['box_uuid'])) {
                $box = self::where('uuid', $params['box_uuid'])->first();
                if (blank($box)) {
                    return responseContent(['error' => true, 'message' => $messageType . ' not found']);
                }
                $message = $messageType . ' updated successfully';
                $save = 0;
            } else {
                if ($isPallet) {

                    if (
                        self::where('name', trim($params['name']))
                            ->where('store_id', $params['store_id'])
                            ->where('is_pallet', 1)
                            ->where('product_id', null)
                            ->exists()
                    ) {
                        return arrayOfResponse(true, $messageType . ' nickname already exists');
                    }
                } else {
                    if (
                        self::where('name', trim($params['name']))
                            ->where('store_id', $params['store_id'])
                            ->where('is_pallet', 0)
                            ->where('product_id', null)
                            ->exists()
                    ) {
                        return arrayOfResponse(true, $messageType . ' nickname already exists');
                    }
                }
                $box = new self();
                $box->uuid = Str::orderedUuid()->toString();
                $message = $messageType . ' added successfully';
                $save = 1;
            }
            $box->name = $params['name'];
            $box->length = $params['length'];
            $box->width = $params['width'] ?? null;
            $box->height = $params['height'] ?? null;
            $box->max_height = $params['max_height'] ?? null;
            $box->quantity = $params['quantity'] ?? null;
            $box->max_weight = $params['max_weight'] ?? null;
            $box->box_weight = $params['box_weight'] ?? null;
            $box->fee = $params['fee'] ?? null;
            $box->available = $params['available'] ?? 1;
            $box->box_type_id = $params['box_type_id'] ?? null;
            $box->is_pallet = $params['pallet'] ?? 0;
            $box->freight_class = $params['freight_class'] ?? null;
            $box->product_id = $params['product_id'] ?? null;
            $box->store_id = $params['store_id'] ?? null;
            $box->save();

            //Removing all cached response of store from DB
            PackagingCache::deleteAllPackingCacheOfStore($params['store_id'] ?? "");

            return arrayOfResponse(false, $message, ['save' => $save, 'installed_provider_uuid' => $box->uuid]);
        } catch (\Exception $exception) {
            Log::info('Exception on saving  ' . $messageType . jsonEncode($exception));
            return arrayOfResponse(true, 'Something went wrong');
        }

    }
}
