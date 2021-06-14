<?php

namespace App\Jobs;

use App\Constants\Constants;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class TestJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public $timeout = Constants::JOB_TIMEOUT;

    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        Log::info('Start Csv Process');
        $userCSVData = "Name,Email,CreatedAt\n";
        $name = "Kabir";
        $email = "Kabir@gmail.com";
        $createdAt = now();
        for ($i = 0; $i < 1000000; $i++) {
            $userCSVData .= $name . "," . $email . "," . $createdAt . "\n";
        }
        $todayDate = time();
        /** Create Filname and Path to Store */
        $fileName = 'ActiveUsers-' . $todayDate . '.csv';
        $dirPath = base_path('storage/uploads/');
        if (!file_exists($dirPath)) {
            mkdir($dirPath, 0777, true);
        }
        $filePath = $dirPath . $fileName;
        if (file_exists($filePath)) {
            unlink($filePath);
        }
        $fp = fopen($filePath, 'w+');
        fwrite($fp, $userCSVData);
        Log::info('End Csv Process');
        /** Once the data is written it will be saved in the path given */
        fclose($fp);

    }

    public function differentApproaches()
    {
        /*     $list = [
                 ["Name" => "John", "Gender" => "M"],
                 ["Name" => "Doe", "Gender" => "M"],
                 ["Name" => "Sara", "Gender" => "F"]
             ];

             $fp = fopen($filename, 'w');
     //Write the header
             fputcsv($fp, array_keys($list[0]));
     //Write fields
             foreach ($list as $fields) {
                 fputcsv($fp, $fields);
             }
             fclose($fp);*/


        /* $list = [
             ["Name" => "John", "Gender" => "M"],
             ["Name" => "Doe", "Gender" => "M"],
             ["Name" => "Sara", "Gender" => "F"]
         ];

         $csvArray = ["header" => implode (",", array_keys($list[0]))] + array_map(function($item) {
                 return implode (",", $item);
             }, $list);

         file_put_contents($filename, implode ("\n", $csvArray));*/
    }
}
