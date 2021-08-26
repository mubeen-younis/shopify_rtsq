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

    public static function getBoxCode($boxId)
    {
        return optional(self::join('box_sizes', 'box_sizes.box_type_id', 'boxes_type.id')
                ->where(['box_sizes.id' => $boxId])
                ->select('boxes_type.box_code')
                ->first())->box_code ?? null;
    }
}
