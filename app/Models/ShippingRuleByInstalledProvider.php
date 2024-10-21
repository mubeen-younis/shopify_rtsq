<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingRuleByInstalledProvider extends Model
{
    use HasFactory;


    protected $table = 'shipping_rule_by_installed_provider';


    protected $fillable = [
        'shipping_rule_id',
        'installed_provider_id',
        'created_at',
        'updated_at'
    ];

}
