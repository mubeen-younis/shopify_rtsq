<?php

namespace App\Console\Commands;

use App\Http\Controllers\DumpDataController;
use Illuminate\Console\Command;

class DumpDataCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'dump:data';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Dumps Data of the DB to the Backup DB';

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
    public function handle()
    {
        (new DumpDataController())->dumpData();
        return 0;
    }
}
