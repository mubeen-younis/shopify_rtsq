<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Addons extends Model
{
    use HasFactory;

    protected $table = 'addons';
    public $timestamps=false;

    public static function getSbsAddonId()
    {
        return self::where('code', 'mbp')->first()->id;
    }
}
