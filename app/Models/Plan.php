<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    public static function getPlanIdFromLevel($level)
    {
        $plan = self::where('level', $level)->first();
        return optional($plan)->id;

    }
}
