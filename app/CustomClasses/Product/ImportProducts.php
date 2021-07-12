<?php


namespace App\CustomClasses\Product;


use App\Mail\CsvAttachmentlinkMail;
use App\Models\CsvAttachmentLink;
use App\Models\ImportCsvFiles;
use App\Models\Locations;
use App\Models\ProductSettings;
use App\Models\Store;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use ZipArchive;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ImportProducts
{

    public $importCsvFilePath;
    public $fileName;
    public $store;
    public $storeHash;
    public $storeId;
    public $mappings;
    public $isFirstRowHeaders;
    public $csvFilesPath;
    public $dropships;

    public function __construct()
    {
        $this->importCsvFilePath = '';
        $this->fileName = '';
        $this->storeHash = '';
        $this->mappings = [];
        $this->isFirstRowHeaders = false;
        $this->dropships = [];
        $this->csvFilesPath = storage_path('uploaded_csv_files/');
    }

    public function processCsvImport($Uuid)
    {
        $importCsvRow = ImportCsvFiles::getRowByUuid($Uuid);
        if (blank($importCsvRow)) {
            Log::info('import csv row not found ' . $Uuid);
            return true;
        }
        $this->storeUrl = $importCsvRow['store_url'];
        $this->storeId = $importCsvRow['store_id'];
        $this->setStoreHash();
        $this->setDropships();
        $this->mappings = !blank($importCsvRow['mappings']) ? jsonDecode($importCsvRow['mappings'], true) : [];
        $this->isFirstRowHeaders = $importCsvRow['is_first_row_headers'];
        $this->fileName = $importCsvRow['file_name'];
        $this->setFilePath();
        $this->processFile();

    }

    public function setStoreHash()
    {
        $this->storeHash = md5($this->storeUrl);
    }

    public function setDropships()
    {
        $dropshipLocations = Locations::getStoreDropships($this->storeId);
        $this->dropships = !blank($dropshipLocations) ? $dropshipLocations : collect();
    }


    public function setFilePath()
    {
        $this->importCsvFilePath = $this->csvFilesPath . $this->storeHash . '/' . $this->fileName;
    }

    public function processFile()
    {
        ini_set("auto_detect_line_endings", true);
        if (file_exists($this->importCsvFilePath)) {
            // Converting Csv TO String
            $csv = array_map('str_getcsv', file($this->importCsvFilePath));
            if (count($csv) < 1) {
                return false;
            }
            $filteredArrayVal = [];
            foreach ($csv as $key => $line) {
                if ($key == 0 && $this->isFirstRowHeaders) {
                    continue;
                }
                $filteredArray['name'] = $this->getMappedValue($line, 'name');
                $filteredArray['variant_id'] = removeString($this->getMappedValue($line, 'variant_id'));
                $filteredArray['source_product_id'] = removeString($this->getMappedValue($line, 'source_product_id'));
                $filteredArray['sku'] = $this->getMappedValue($line, 'sku');
                $filteredArray['nmfc'] = $this->getMappedValue($line, 'nmfc');
                $filteredArray['length'] = $this->getMappedValue($line, 'length');
                $filteredArray['width'] = $this->getMappedValue($line, 'width');
                $filteredArray['height'] = $this->getMappedValue($line, 'height');
                $filteredArray['weight'] = $this->getMappedValue($line, 'weight');
                $filteredArray['quote_as_ltl'] = $this->getMappedValue($line, 'quote_as_ltl');
                $filteredArray['quote_as_parcel'] = $this->getMappedValue($line, 'quote_as_parcel');
                $filteredArray['freight_class'] = $this->getMappedValue($line, 'freight_class');
                $dropshippedVariant = $this->checkAndGetDropshippedVaraint($line);
                if ($dropshippedVariant['is_dropshipped']) {
                    $filteredArray['dropship_enabled'] = 0;
                    $filteredArray['dropship_location'] = $dropshippedVariant['dropship_location'];
                } else {
                    $filteredArray['dropship_enabled'] = 0;
                    $filteredArray['dropship_location'] = null;
                }

                $filteredArray['hazardous_enabled'] = $this->getMappedValue($line, 'hazardous_enabled');
                $filteredArray['insurance'] = $this->getMappedValue($line, 'insurance');
                $filteredArray['store_id'] = $this->storeId;
                $filteredArray['settings'] = '{}';
                $filteredArrayVal[] = $filteredArray;
            }
            dd(23, $filteredArrayVal);
            DB::table('product_settings')->upsert($filteredArrayVal, 'variant_id');
        } else {
            dd('File Not FOund');
        }
    }

    /**
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public function getMappedValue($line, $index)
    {
        $valueIndex = $this->mappings[$index] ?? "";
        if (blank($valueIndex)) {
            return null;
        }
        return $line[$valueIndex];
    }

    public function checkAndGetDropshippedVaraint($line)
    {
        $nickname = $this->getMappedValue($line, 'drop_ship_nickname');
        $city = $this->getMappedValue($line, 'drop_ship_city');
        $zip = $this->getMappedValue($line, 'drop_ship_zipcode');
        $state = $this->getMappedValue($line, 'drop_ship_state');
        $country = $this->getMappedValue($line, 'drop_ship_country');
        if (trim($zip) != null && trim($city) != null && trim($state) != null && trim($country) != null) {

        } else {
            return ['is_dropshipped' => false];
        }
        dd(23, $line, $this->dropships);

    }


    /**
     * Gets First LIne of Csv File
     * @param $path
     * @param $firstLineHeaders
     * @return array
     */
    public static function getCsvHeaders($path, $firstLineHeaders)
    {
        ini_set("auto_detect_line_endings", true);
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
