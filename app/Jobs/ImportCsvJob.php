<?php

namespace App\Jobs;

use App\Constants\Constant;
use App\CustomClasses\Product\ImportProducts;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ImportCsvJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $importCsvUuid;

    public $timeout = Constant::JOB_TIMEOUT;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($importCsvUuid)
    {
        $this->importCsvUuid = $importCsvUuid;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        Log::info('Started Importing CSV File ' . $this->importCsvUuid);
        (new ImportProducts())->processCsvImport($this->importCsvUuid);
    }
}
