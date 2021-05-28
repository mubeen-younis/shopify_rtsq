<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $plans = [
            ['id' => 1, 'name' => 'Basic', 'price' => 20, 'status' => 1, 'terms' => 'Live negotiated carrier rates. Supported origins: United States.

Supported destinations: United States.

Select the services to present to your shoppers.

Choose list or negotiated rates.

Define multiple warehouse locations.

Identify products that drop ship from vendors.

Basic option for residential delivery.

Assign products and variants a shipping weight and dimensions.

Accurately rates shipments according to dimensional weight rules.

Define standard box sizes for exceptionally accurate rates. Usage billed feature.

Mark up quotes by dollar amount or percentage.

Dynamic presentation of parcel and LTL freight rates with the installation of compatible apps from Eniture Technology.',
                'level' => 1, 'trial_days' => 0],
            ['id' => 2, 'name' => 'Standard', 'price' => 25, 'status' => 1, 'terms' => 'Everything in the Basic Plan plus...

Automatic detection of residential addresses allows the carrier’s residential delivery fee to be dynamically included in the quotes.

Do not display rates if a post office box is detected.

Support for products that ship hazardous material.',
                'level' => 2, 'trial_days' => 0],
            ['id' => 3, 'name' => 'Advanced', 'price' => 40, 'status' => 1, 'terms' => 'Suppress ground service based on the transit time estimate.

Offer an option for in-store pick up and/or local delivery based on the proximity of the shopper.',
                'level' => 3, 'trial_days' => 0]
        ];
        DB::table('plans')->insert($plans);
    }
}
