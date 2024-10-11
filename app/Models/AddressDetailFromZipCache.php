<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class AddressDetailFromZipCache extends Model
{
    use HasFactory;

    protected $table = "address_detail_from_zip_cache";

    /**
     * Returns address detail from ZIP
     * @param $postalCode
     * @return mixed|null
     */
    public static function getAddressDetailFromZip($postalCode)
    {
        return optional(self::where('postal_code', $postalCode)->select('postal_code', 'city', 'state_code', 'country')->first())->toArray() ?? [];
    }

    /**
     * Saves address detail for caching
     * @param $detail
     * @param $shopID
     * @return void
     */
    public static function saveAddressDetail($detail, $shopID)
    {
        try {
            $address = new self();
            $address->postal_code = $detail['postal_code'];
            $address->city = jsonEncode($detail['city']);
            $address->state_code = $detail['state'];
            $address->country = $detail['country'];
            $address->store_id = $shopID;
            $address->save();
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on saving ZIP code Address Detail ' . jsonEncode(getExceptionLogArr($exception)));
        }
    }
}
