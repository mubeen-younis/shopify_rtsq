<?php

namespace App\Jobs;

use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Request;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ExportCsvJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $storeUrl;
    public $recieverEmail;
    // public $timeout = Constant::JOB_TIMEOUT;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($storeUrl, $recieverEmail)
    {
        $this->storeUrl = $storeUrl;
        $this->recieverEmail = $recieverEmail;
        Log::info('Export Product Constructed  ' . $storeUrl);
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        try {
            Log::info('Process Started');
            $exportProducts = new ExportProducts();
            $exportProducts->exportProductsShopify($this->storeUrl, $this->recieverEmail);
        } catch (\Exception $exception) {
            Log::info('Exception Occured ' . $exception->getMessage());
        }

    }

    public function fail($exception = null)
    {
        Log::info('Exception Occured ' . $exception);
    }

}
