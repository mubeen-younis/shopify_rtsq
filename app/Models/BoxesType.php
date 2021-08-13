<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BoxesType extends Model
{
    use HasFactory;

    protected $table = 'boxes_type';

    public static function boxTypes()
    {
        return optional(self::all())->toArray() ?? [];
    }
}
