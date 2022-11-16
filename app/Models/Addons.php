<?php

namespace App\Models;

use App\Constants\Constant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Addons extends Model
{
    use HasFactory;

    protected $table = 'addons';
    public $timestamps = false;

    /**
     * @return mixed
     */
    public static function getSbsAddonId()
    {
        return self::where('code', Constant::MULTI_BOX_PACKAGING)->first()->id;
    }

    /**
     * @return mixed
     */
    public static function getPalletAddonId()
    {
        return self::where('code', Constant::PALLET_PACKAGING)->first()->id;
    }
}
