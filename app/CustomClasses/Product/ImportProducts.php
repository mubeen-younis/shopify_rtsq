<?php


namespace App\CustomClasses\Product;


use App\Mail\CsvAttachmentlinkMail;
use App\Models\CsvAttachmentLink;
use App\Models\ProductSettings;
use App\Models\Store;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use ZipArchive;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ImportProducts
{

    /**
     * Gets First LIne of Csv File
     * @param $path
     * @param $firstLineHeaders
     * @return array
     */
    public static function getCsvHeaders($path, $firstLineHeaders)
    {
        // ini_set("auto_detect_line_endings", true);
        $row = 0;
        $firstHeader = [];
        $countOfHeaders = 0;
        if (($handle = fopen($path, "r")) !== FALSE) {
            while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
                $row++;
                $countOfHeaders = count($data);
                for ($c = 0; $c < $countOfHeaders; $c++) {
                    $firstHeader[] = $data[$c];
                }
                if ($row == 1) {
                    break;
                }
            }
            fclose($handle);
        }
        if ($firstLineHeaders) {
            $heading = $firstHeader;
        } else {
            foreach (self::excelColumnRange('A', 'AZ') as $value) {
                $heading[] = $value;
            }
            $heading = array_slice($heading, 0, $countOfHeaders);
        }
        return $heading;
    }

    public static function excelColumnRange($lower, $upper)
    {
        ++$upper;
        for ($i = $lower; $i !== $upper; ++$i) {
            yield $i;
        }
    }

}
