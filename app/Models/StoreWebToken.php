<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class StoreWebToken extends Authenticatable
{
    use HasFactory;
    use HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
    ];


    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'remember_token',
    ];

    public static function getStoreInstance($storeName)
    {
        $store = self::where('name', $storeName)->first();
        if (blank($store)) {
            $store = new self();
        }
        $store->name = $storeName;
        $store->save();
        return $store;

    }

    /**
     * Check the app installed status
     *
     * @param $shop
     * @return mixed
     */
    public static function isExist($shop)
    {
        return self::where('name', $shop)
            ->first();
    }
}
