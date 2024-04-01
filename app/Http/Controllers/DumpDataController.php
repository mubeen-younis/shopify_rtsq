<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DumpDataController extends Controller
{
    //
    private $recordsLimit = 5000;
    private $chunkLimit = 50;
    private $daysOldData = 15;
    public $dateToGetRecords;
    private $insertTableData = true;
    private $tables = ['store_quote_request', 'order_widget_services', 'packaging_details', 'packaging_cache'];
    private $doNotInsertTables = ['packaging_cache'];

    /**
     * Optimize DB by moving unnecessary data to Dump DB
     * @return void
     */
    public function dumpData()
    {
        ini_set('memory_limit', '-1');
        ini_set('max_execution_time', '0');
        try {
            $this->dateToGetRecords = Carbon::now()->subDays($this->daysOldData)->toDateString();

            foreach ($this->tables as $table) {
                $this->insertTableData = !in_array($table, $this->doNotInsertTables);
                $this->dumpRecordsData($table);
            }

        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on dumping data DB : Issue : ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }


    /**
     * @param $table
     * @return bool
     */
    public function dumpRecordsData($table)
    {
        try {
            $lastID = $this->getTableLastInsID($table);
            $processedRecords = 0;

            while ($processedRecords < $this->recordsLimit) {

                $remainingRecords = $this->recordsLimit - $processedRecords;
                $currentChunkSize = min($this->chunkLimit, $remainingRecords);

                Log::info('Current chunk size : ' . $currentChunkSize . ' - $remainingRecords : ' . $remainingRecords . '- $processedRecords : ' . $processedRecords);

                $chunkData = DB::table($table)
                    ->whereDate('created_at', '<', $this->dateToGetRecords)
                    ->where('id', '>', $lastID)
                    ->orderBy('id', 'asc')
                    ->limit($currentChunkSize)
                    ->get();

                // Break the loop if there are no more records to process
                if ($chunkData->isEmpty()) {
                    Log::info('Breaking loop due to no records further need to process');
                    break;
                }

                $chunkData = $this->getChunkOfData($chunkData);
                $this->upsertAndDeleteData($table, $chunkData);

                $processedRecords += $currentChunkSize;

            }

            return true; // Indicate success
        } catch (\Exception|\Throwable $exception) {
            Log::info('Error in dumping store quote request: ' . jsonEncode(getExceptionLogArr($exception)));
            return false; // Indicate failure
        }
    }

    /**
     * @param $table
     * @return int|mixed
     */
    public function getTableLastInsID($table)
    {
        $lastRecord = DB::connection('mysql_dump_db')->table($table)
            ->orderBy('id', 'desc')->first();

        if (!blank($lastRecord) && isset($lastRecord->id)) {
            $lastID = $lastRecord->id;
        } else {
            $lastID = 0;
        }
        return $lastID;
    }

    /**
     * @param $chunk
     * @return array
     */
    public function getChunkOfData($chunk): array
    {
        $toInsertData = [];
        foreach ($chunk as $row) {
            $toSaveData = (array)$row;
            $toSaveData = removeKeyValues(['created_at', 'updated_at'], $toSaveData);
            $toInsertData[] = $toSaveData;
        }
        return $toInsertData;
    }


    /**
     * @param $table
     * @param $chunkData
     * @param $uniqueBy
     * @return void
     */
    public function upsertAndDeleteData($table, $chunkData, $uniqueBy = 'id')
    {
        if ($this->insertTableData) {
            DB::connection('mysql_dump_db')->table($table)->upsert($chunkData, $uniqueBy);
        }
        $this->deleteRecordsAfterInserting($table, $chunkData);


    }

    /**
     * Deleting data from the source table
     * @param $table
     * @param $chunkData
     * @return void
     */
    public function deleteRecordsAfterInserting($table, $chunkData)
    {
        $idsToDelete = collect($chunkData)->pluck('id')->toArray();
        DB::table($table)->whereIn('id', $idsToDelete)->delete();

    }

}
