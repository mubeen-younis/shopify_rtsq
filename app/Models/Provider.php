<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Provider extends Model
{
    use HasFactory;

    public static function getActiveProviders()
    {
        return self::leftJoin('provider_components', 'providers.id', 'provider_components.provider_id')
            ->select('providers.*', 'slug')
            ->where('status', 1)->orderBy('name', 'ASC')->get();
    }

    public static function getProvIDBySlug($slugRoute)
    {
        return optional(self::select('id', 'route')
            ->where('route', $slugRoute)->first())->id ?? null;
    }

    public static function getProvTypeBySlug($slugRoute)
    {
        return optional(self::select('type')
            ->where('route', $slugRoute)->first())->type ?? 2;
    }



}
