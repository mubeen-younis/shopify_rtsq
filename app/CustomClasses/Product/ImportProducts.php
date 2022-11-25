<?php


namespace App\CustomClasses\Product;


use App\Mail\ImportProductsConfirmationMail;
use App\Models\ImportCsvFiles;
use App\Models\Locations;
use App\Models\ProductSettings;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ImportProducts
{

    public $importCsvFilePath;
    public $fileName;
    public $storeUrl;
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
    public $recieverEmail;

    public function __construct()
    {
        $this->importCsvFilePath = '';
        $this->fileName = '';
        $this->storeUrl = '';
        $this->storeHash = '';
        $this->mappings = [];
        $this->isFirstRowHeaders = false;
        $this->dropships = [];
        $this->csvFilesPath = storage_path('uploaded_csv_files/');
        $this->rowsAffected = 0;
        $this->queryChunksLength = 1000;
        $this->csvChunksLength = 250;
        $this->uniqueBy = 'variant_id';
        $this->recieverEmail = '';
    }

    public function processCsvImport($uuid)
    {
        ini_set('memory_limit', '-1');
        try {
            $importCsvRow = ImportCsvFiles::getRowByUuid($uuid);
            if (blank($importCsvRow)) {
                Log::info('import csv row not found ' . $uuid);
                return true;
            }
            Log::info('Import Started of Row with ' . $uuid);
            $this->storeUrl = $importCsvRow['store_url'];
            $this->storeId = $importCsvRow['store_id'];
            $this->recieverEmail = $importCsvRow['email_address'];
            $this->setStoreHash();
            $this->setDropships();
            $this->mappings = !blank($importCsvRow['mappings']) ? jsonDecode($importCsvRow['mappings'], true) : [];
            $this->isFirstRowHeaders = $importCsvRow['is_first_row_headers'];
            $this->fileName = $importCsvRow['file_name'];
            $this->setFilePath();
            $this->processFile();
            // $this->processFileImproved();
            $this->sendConfirmationMail();
            ImportCsvFiles::updateStatus($uuid);
            Log::info('Products Imported ' . $uuid);
            return true;
        } catch (\Exception $exception) {
            Log::info('Products Import Exception: UUID: ' . $uuid . ' Exception  ' . jsonEncode($exception));
        }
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
            Log::info('File Not Found On Importing Csv' . $this->fileName);
            return false;
        }
        // Converting Csv TO String
        $csvArray = array_map('str_getcsv', file($this->importCsvFilePath));
        if (count($csvArray) < 1) {
            return false;
        }
        [$skuIndex, $nmfcIndex, $lengthIndex, $widthIndex,
            $heightIndex, $weightIndex, $quoteMethodIndex, $freightClassIndex, $hazardousIndex, $itemShipAsIndex,
            $allowVerticallyIndex, $insuranceIndex
        ] = $this->setMappingVariables();
        $filteredArrayVal = [];
        $csvChunks = array_chunk($csvArray, $this->csvChunksLength);
        foreach ($csvChunks as $chunkKey => $csv) {
            foreach ($csv as $key => $line) {
                if ($key == 0 && $this->isFirstRowHeaders) {
                    continue;
                }
                $variantId = removeString($this->getMappedValue($line, 'variant_id'));
                $productId = removeString($this->getMappedValue($line, 'source_product_id'));
                if (blank($variantId) || blank($productId)) {
                    continue;
                }
                $filteredArray['variant_id'] = $variantId;
                $filteredArray['source_product_id'] = $productId;

                if ($skuIndex != -1) {
                    $filteredArray['sku'] = $this->getIndexValue($line, $skuIndex);
                }
                if ($nmfcIndex != -1) {
                    $filteredArray['nmfc'] = $this->getIndexValue($line, $nmfcIndex);
                }

                if ($lengthIndex != -1) {
                    $filteredArray['length'] = $this->getIndexValue($line, $lengthIndex);
                }

                if ($widthIndex != -1) {
                    $filteredArray['width'] = $this->getIndexValue($line, $widthIndex);
                }

                if ($heightIndex != -1) {
                    $filteredArray['height'] = $this->getIndexValue($line, $heightIndex);
                }

                if ($weightIndex != -1) {
                    $filteredArray['weight'] = $this->getIndexValue($line, $weightIndex);
                }

                if ($quoteMethodIndex != -1) {
                    $quoteMethod = $this->getQuoteMethod($line);
                    $filteredArray['quote_as_ltl'] = $quoteMethod['is_ltl'];
                    $filteredArray['quote_as_parcel'] = $quoteMethod['is_parcel'];
                }

                if ($freightClassIndex != -1) {
                    $filteredArray['freight_class'] = $this->getIndexValue($line, $freightClassIndex);
                }
                $dropshippedVariant = $this->checkAndGetDropshippedVaraint($line);
                if ($dropshippedVariant['is_dropshipped']) {
                    $filteredArray['dropship_enabled'] = 1;
                    $filteredArray['dropship_location'] = $dropshippedVariant['dropship_location'];
                } else {
                    $filteredArray['dropship_enabled'] = 0;
                    $filteredArray['dropship_location'] = null;
                }


                if ($hazardousIndex != -1) {
                    $hazardous = trim($this->getIndexValue($line, $hazardousIndex));
                    $filteredArray['hazardous_enabled'] = !empty($hazardous) && $hazardous == 1 ? 1 : 0;
                }
                if ($itemShipAsIndex != -1) {
                    $itemShipAs = trim($this->getIndexValue($line, $itemShipAsIndex));
                    $filteredArray['item_ship_as'] = !empty($itemShipAs) && $itemShipAs == 1 ? 1 : ($itemShipAs == 2 ? 2 : 0);
                }
                if ($allowVerticallyIndex != -1) {
                    $allowVertically = trim($this->getIndexValue($line, $allowVerticallyIndex));
                    $filteredArray['allow_vertically'] = !empty($allowVertically) && $allowVertically == 1 ? 1 : 0;
                }
                if ($insuranceIndex != -1) {
                    $insurance = trim($this->getIndexValue($line, $insuranceIndex));
                    $filteredArray['insurance'] = !empty($insurance) && $insurance == 1 ? 1 : 0;
                }
                $filteredArray['store_id'] = $this->storeId;
                $filteredArray['updated_at'] = now();

                $filteredArrayVal[] = $filteredArray;
            }
        }

        $this->insertAndUpdateVariantsInDb($filteredArrayVal);

    }


    /**
     * Sets Mapping Variables
     * @return array
     */
    public function setMappingVariables()
    {
        $variantIndex = $this->mappings['variant_id'] ?? -1;
        $productIndex = $this->mappings['source_product_id'] ?? -1;
        $skuIndex = $this->mappings['sku'] ?? -1;
        $nmfcIndex = $this->mappings['nmfc'] ?? -1;
        $lengthIndex = $this->mappings['length'] ?? -1;
        $widthIndex = $this->mappings['width'] ?? -1;
        $heightIndex = $this->mappings['height'] ?? -1;
        $weightIndex = $this->mappings['weight'] ?? -1;
        $quoteMethodIndex = $this->mappings['quote_method'] ?? -1;
        $freightClassIndex = $this->mappings['freight_class'] ?? -1;
        $hazardousIndex = $this->mappings['hazardous_enabled'] ?? -1;
        $itemShipAsIndex = $this->mappings['item_ship_as'] ?? -1;
        $allowVerticallyIndex = $this->mappings['allow_vertically'] ?? -1;
        $insuranceIndex = $this->mappings['insurance'] ?? -1;
        return [$skuIndex, $nmfcIndex, $lengthIndex, $widthIndex,
            $heightIndex, $weightIndex, $quoteMethodIndex, $freightClassIndex, $hazardousIndex, $itemShipAsIndex,
            $allowVerticallyIndex, $insuranceIndex
        ];
    }

    public
    function processFileImproved()
    {
        ini_set("auto_detect_line_endings", true);
        if (!file_exists($this->importCsvFilePath)) {
            Log::info('File Not Found On Importing Csv' . $this->fileName);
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
                $variantId = removeString($this->getMappedValue($line, 'variant_id'));
                $productId = removeString($this->getMappedValue($line, 'source_product_id'));
                if (blank($variantId) || blank($productId)) {
                    continue;
                }
                $productSettings = ProductSettings::where(['source_product_id' => $productId, 'variant_id' => $variantId, 'store_id' => $this->storeId])->first();
                if ($productSettings === null) {
                    $productSettings = new ProductSettings();
                }

                $productSettings->variant_id = $variantId;
                $productSettings->source_product_id = $productId;

                $productSettings->sku = $this->getMappedValue($line, 'sku');
                $productSettings->nmfc = $this->getMappedValue($line, 'nmfc');
                $productSettings->length = $this->getMappedValue($line, 'length');

                $productSettings->width = $this->getMappedValue($line, 'width');
                $productSettings->height = $this->getMappedValue($line, 'height');
                $productSettings->weight = $this->getMappedValue($line, 'weight');
                $quoteMethod = $this->getQuoteMethod($line);
                $productSettings->quote_as_ltl = $quoteMethod['is_ltl'];
                $productSettings->quote_as_parcel = $quoteMethod['is_parcel'];
                $productSettings->freight_class = $this->getMappedValue($line, 'freight_class');
                $dropshippedVariant = $this->checkAndGetDropshippedVaraint($line);
                if ($dropshippedVariant['is_dropshipped']) {
                    $productSettings->dropship_enabled = 1;
                    $productSettings->dropship_location = $dropshippedVariant['dropship_location'];
                } else {
                    $productSettings->dropship_enabled = 0;
                    $productSettings->dropship_location = null;
                }
                $hazardous = trim($this->getMappedValue($line, 'hazardous_enabled'));
                $productSettings->hazardous_enabled = !empty($hazardous) && $hazardous == 1 ? 1 : 0;
                $itemShipAs = trim($this->getMappedValue($line, 'item_ship_as'));
                $productSettings->item_ship_as = !empty($itemShipAs) && $itemShipAs == 1 ? 1 : ($itemShipAs == 2 ? 2 : 0);
                $allowVertically = trim($this->getMappedValue($line, 'allow_vertically'));
                $productSettings->allow_vertically = !empty($allowVertically) && $allowVertically == 1 ? 1 : 0;
                $insurance = trim($this->getMappedValue($line, 'insurance'));
                $productSettings->insurance = !empty($insurance) && $insurance == 1 ? 1 : 0;
                $productSettings->store_id = $this->storeId;
                $productSettings->updated_at = now();
                $productSettings->save();
            }

        }
        // $this->insertAndUpdateVariantsInDb($filteredArrayVal);

    }

    public
    function insertAndUpdateVariantsInDb($filteredArrayVal)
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
     * Returns index of csv header
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public
    function getMappedIndex($index)
    {
        return $this->mappings[$index] ?? null;
    }

    /**
     * Returns value of index
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public
    function getIndexValue($line, $valueIndex)
    {
        return $line[$valueIndex] ?? null;
    }

    /**
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public
    function getMappedValue($line, $index)
    {
        $valueIndex = $this->mappings[$index] ?? null;
        if (blank($valueIndex)) {
            return null;
        }
        return $line[$valueIndex] ?? null;
    }

    public
    function getQuoteMethod($line)
    {
        $quoteMethod = $this->getMappedValue($line, 'quote_method');
        if (!blank($quoteMethod)) {
            if ($quoteMethod == "L") {
                return ['is_ltl' => 1, 'is_parcel' => 0];
            }
            if ($quoteMethod == "S") {
                return ['is_ltl' => 0, 'is_parcel' => 1];
            }
        }
        return ['is_ltl' => 0, 'is_parcel' => 0];

    }

    public
    function checkAndGetDropshippedVaraint($line)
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

    public
    function addAndGetDropship($nickname, $city, $zip, $state, $country)
    {
        $dropshipLocation = Locations::saveDropshipFromImportProducts([
            'nickname' => removeUnicodeChars($nickname),
            'city' => removeUnicodeChars($city),
            'zip_code' => removeUnicodeChars($zip),
            'state' => removeUnicodeChars($state),
            'country' => removeUnicodeChars($country),
            'store_id' => $this->storeId
        ]);
        //Adding that entry to existing dropships so we dont have to query again
        $this->dropships->push($dropshipLocation);
        return $dropshipLocation->toArray();
    }

    public
    function sendConfirmationMail()
    {
        Mail::to($this->recieverEmail)->send(new ImportProductsConfirmationMail());
    }


    /**
     * Gets First LIne of Csv File
     * @param $path
     * @param $firstLineHeaders
     * @return array
     */
    public
    static function getCsvHeaders($path, $firstLineHeaders)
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

    public
    static function excelColumnRange($lower, $upper)
    {
        ++$upper;
        for ($i = $lower; $i !== $upper; ++$i) {
            yield $i;
        }
    }

}
