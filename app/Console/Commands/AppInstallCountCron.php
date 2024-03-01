<?php

namespace App\Console\Commands;

use App\CustomClasses\WSGraphData;
use Illuminate\Console\Command;

class AppInstallCountCron extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'install:count';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Gets the app installations count for Shopify RTSQ';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle(): int
    {
        WSGraphData::updateGraphData();
        return 1;
    }
}
