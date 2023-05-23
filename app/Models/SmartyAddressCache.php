<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class SmartyAddressCache extends Model
{
    use HasFactory;

    protected $table = "smarty_address_cache";


    /**
     * Returns arranged address type
     * @param $arrangedAddress
     * @return mixed|null
     */
    public static function getArrangedAddressType($arrangedAddress)
    {
        return optional(self::where('arranged_address', $arrangedAddress)->first())->type ?? null;
    }


    /**
     * Saves arranged address type
     * @param $arrangedAddress
     * @param $type
     * @return void
     */
    public static function saveArrangedAddressType($arrangedAddress, $type)
    {
        try {
            $address = new self();
            $address->arranged_address = $arrangedAddress;
            $address->type = $type;
            $address->save();
        } catch (\Exception $exception) {
            Log::info('Exception on saving arranged address ' . jsonEncode(['line' => $exception->getLine(), 'message' => $exception->getMessage()]));
        }

    }
}
