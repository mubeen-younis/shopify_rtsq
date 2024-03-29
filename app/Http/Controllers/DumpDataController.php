<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Models\OrderWidgetService;
use App\Models\StoreQuoteRequest;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DumpDataController extends Controller
{
    //
    public $dateToGetRecords;
    private $recordsLimit = 2000;
    private $chunkLimit = 20;

    public function dumpData()
    {
        try {
            $this->dateToGetRecords = Carbon::now()->subDays(Constant::DAYS_OLD_DATA)->toDateString();
            $this->dumpStoreQuoteRequest();
            $this->dumpOrderWidgetServices();

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on dumping data DB : Issue : ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }

    /**
     * @return void
     */
    public function dumpStoreQuoteRequest()
    {
        StoreQuoteRequest::whereDate('created_at', '<', $this->dateToGetRecords)
            ->orderBy('id', 'asc')
            ->limit($this->recordsLimit) // Limit the total number of records to 1000
            ->chunk($this->chunkLimit, function ($chunk) {
                try {
                    $chunkData = $this->deleteAndGetChunkData($chunk);
                    if (!empty($chunkData)) {
                        DB::connection('mysql_dump_db')->table('store_quote_request')->insert($chunkData);
                    }
                } catch (\Exception|\Throwable $exception) {

                }

            });
    }

    /**
     * @return void
     */
    public function dumpOrderWidgetServices()
    {
        OrderWidgetService::whereDate('created_at', '<', $this->dateToGetRecords)
            ->orderBy('id', 'asc')
            ->limit($this->recordsLimit) // Limit the total number of records to 1000
            ->chunk($this->chunkLimit, function ($chunk) {
                try {
                    $chunkData = $this->deleteAndGetChunkData($chunk);
                    if (!empty($chunkData)) {
                        DB::connection('mysql_dump_db')->table('order_widget_services')->insert($chunkData);
                    }
                } catch (\Exception|\Throwable $exception) {

                }

            });
    }

    /**
     * @param $chunk
     * @return array
     */
    public function deleteAndGetChunkData($chunk)
    {
        $toInsertData = [];
        foreach ($chunk as $row) {
            $toInsertData[] = $row;
            $row->delete();
        }
        return $toInsertData;
    }
}
