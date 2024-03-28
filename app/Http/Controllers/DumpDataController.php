<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DumpDataController extends Controller
{
    //

    public function dumpData()
    {
        try {
            $this->addStoreDropships($storeUrl);
            $this->setDropships();
            DB::connection('mysql_dump_db')->table('product_settings')->select('*')->where('user_id', $storeUrl)
                ->orderBy('id')
                ->chunk(500, function ($productsChunk) {
                    $this->saveOrUpdateProductsChunk($productsChunk);
                });
            $this->updateSyncStatusDb(false);
            $this->sendConfirmationMail();
            Log::info('Successfully executed syncing : Store : ' . $storeUrl);

        } catch (\Exception|\Throwable $exception) {
            $this->updateSyncStatusDb(false);
            Log::info('Exception on syncing Product : Store : ' . $storeUrl . 'Issue : ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }
}
