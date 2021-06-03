<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProvidersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $providers = [['name' => 'CDN Logistics', 'scac_code' => 'cdn', 'type' => 2, 'description' => 'Test Carrier', 'image' => 'cdn.png'
            , 'status' => 1, 'sort' => 1],
            ['name' => 'Gain consulting - TMS Logistics', 'scac_code' => 'gstm', 'type' => 2, 'description' => 'Test Carrier', 'image' => 'gainconsulting.png'
                , 'status' => 1, 'sort' => 2],
        ];
        DB::table('providers')->insert($providers);
    }
}
