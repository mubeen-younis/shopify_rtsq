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
    public $queryChunksLength;
    public $csvChunksLength;
    public $rowsAffected;
    public $uniqueBy;

    public function __construct()
    {
        $this->importCsvFilePath = '';
        $this->fileName = '';
        $this->storeHash = '';
        $this->mappings = [];
        $this->isFirstRowHeaders = false;
        $this->dropships = [];
        $this->csvFilesPath = storage_path('uploaded_csv_files/');
        $this->rowsAffected = 0;
        $this->queryChunksLength = 1000;
        $this->csvChunksLength = 250;
        $this->uniqueBy = 'variant_id';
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
        if (!file_exists($this->importCsvFilePath)) {
            Log::info('File Not Found ' . $this->fileName);
            return false;
        }
        // Converting Csv TO String
        $csvArray = array_map('str_getcsv', file($this->importCsvFilePath));
        if (count($csvArray) < 1) {
            return false;
        }
        $filteredArrayVal = [];
        $csvChunks = array_chunk($csvArray, $this->csvChunksLength);
        foreach ($csvChunks as $chunkKey => $csv) {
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
                $quoteMethod = $this->getQuoteMethod($line);
                $filteredArray['quote_as_ltl'] = $quoteMethod['is_ltl'];
                $filteredArray['quote_as_parcel'] = $quoteMethod['is_parcel'];
                $filteredArray['freight_class'] = $this->getMappedValue($line, 'freight_class');
                $dropshippedVariant = $this->checkAndGetDropshippedVaraint($line);
                if ($dropshippedVariant['is_dropshipped']) {
                    $filteredArray['dropship_enabled'] = 1;
                    $filteredArray['dropship_location'] = $dropshippedVariant['dropship_location'];
                } else {
                    $filteredArray['dropship_enabled'] = 0;
                    $filteredArray['dropship_location'] = null;
                }

                $filteredArray['hazardous_enabled'] = $this->getMappedValue($line, 'hazardous_enabled') ?? 0;
                $filteredArray['insurance'] = $this->getMappedValue($line, 'insurance') ?? 0;
                $filteredArray['store_id'] = $this->storeId;
                $filteredArray['settings'] = '{}';
                $filteredArrayVal[] = $filteredArray;
            }
            //unset($csvChunks[$chunkKey]);
        }
        $this->insertAndUpdateVariantsInDb($filteredArrayVal);

    }

    public function insertAndUpdateVariantsInDb($filteredArrayVal)
    {
        $queryChunks = array_chunk($filteredArrayVal, $this->queryChunksLength);
        foreach ($queryChunks as $queryValues) {
            $noOfRowsAffected = DB::table('product_settings')->upsert($queryValues, $this->uniqueBy);
            if (is_numeric($noOfRowsAffected)) {
                $this->rowsAffected += $noOfRowsAffected;
            }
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

    public function getQuoteMethod($line)
    {
        $ltlValue = $this->getMappedValue($line, 'quote_as_ltl');
        $parcelValue = $this->getMappedValue($line, 'quote_as_parcel');
        if (blank($ltlValue) && blank($parcelValue)) {
            return ['is_ltl' => 0, 'is_parcel' => 0];
        }
        if (!blank($ltlValue)) {
            return ['is_ltl' => 1, 'is_parcel' => 0];
        }
        if (!blank($parcelValue)) {
            return ['is_ltl' => 0, 'is_parcel' => 1];
        }
    }

    public function checkAndGetDropshippedVaraint($line)
    {

        $nickname = $this->getMappedValue($line, 'drop_ship_nickname');
        $city = $this->getMappedValue($line, 'drop_ship_city');
        $zip = $this->getMappedValue($line, 'drop_ship_zipcode');
        $state = $this->getMappedValue($line, 'drop_ship_state');
        $country = $this->getMappedValue($line, 'drop_ship_country');
        if (trim($zip) != null && trim($city) != null && trim($state) != null && trim($country) != null) {
            $dropship = optional($this->dropships->where('city', $city)->where('zip_code', $zip)->first())->toArray() ?? [];
            if (blank($dropship)) {
                $dropship = $this->addAndGetDropship($nickname, $city, $zip, $state, $country);
            }
            return ['is_dropshipped' => true, 'dropship_location' => $dropship['id']];
        } else {
            return ['is_dropshipped' => false];
        }


    }

    public function addAndGetDropship($nickname, $city, $zip, $state, $country)
    {
        $dropshipLocation = Locations::saveDropshipFromImportProducts([
            'nickname' => $nickname,
            'city' => $city,
            'zip_code' => $zip,
            'state' => $state,
            'country' => $country,
            'store_id' => $this->storeId
        ]);
        //Adding that entry to existing dropships so we dont have to query again
        $this->dropships->push($dropshipLocation);
        return $dropshipLocation->toArray();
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
