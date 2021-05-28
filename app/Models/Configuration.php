<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Configuration extends Model
{
    use HasFactory;

    public static function getKeyValue($key)
    {
        $value = self::where('key', $key)->first();
        if ($value != null) {
            return $value->value;
        } else {
            return '';
        }
    }
}
