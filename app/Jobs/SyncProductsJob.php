<?php

namespace App\Jobs;

use App\Constants\Constant;
use App\CustomClasses\Product\ImportProducts;
use App\Http\Controllers\ProductSyncController;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SyncProductsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $store;
    public $storeId;
    public $emailAddress;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($storeId, $store, $emailAddress)
    {
        $this->storeId = $storeId;
        $this->store = $store;
        $this->emailAddress = $emailAddress;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        Log::info('Started Syncing Process ' . $this->store);
        (new ProductSyncController())->syncShopifyProducts($this->storeId,$this->store, $this->emailAddress);
    }
}
