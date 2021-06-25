<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DevelopmentStore extends Model
{
    use HasFactory;

    protected $table = 'development_stores';

    public static function getDevStores()
    {
        return optional(self::where('status', 1)->pluck('store_url'))->toArray();
    }
}
