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


    /**
     * Insert Shipping rule by installed provider data
     * @param $shippingRuleID
     * @param $selectedProviders
     * @return void
     */
    public static function insertRulesByInstProvData($shippingRuleID, $selectedProviders = [])
    {
        $providerData = [];
        foreach ($selectedProviders as $providerId) {
            $providerData[] = [
                'shipping_rule_id' => $shippingRuleID,
                'installed_provider_id' => $providerId,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        self::insert($providerData);
    }

    /**
     * @param $shippingRuleID
     * @return void
     */
    public static function deleteByShippingRule($shippingRuleID)
    {
        self::where('shipping_rule_id', $shippingRuleID)->delete();
    }
}
