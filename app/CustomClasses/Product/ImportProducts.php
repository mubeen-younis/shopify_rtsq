<?php


namespace App\CustomClasses\Product;


use App\Mail\ImportProductsConfirmationMail;
use App\Mail\ImportProductsExceptionMail;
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
        $this->queryChunksLength = 100;
        $this->csvChunksLength = 100;
        $this->uniqueBy = 'variant_id';
        $this->recieverEmail = '';
    }

    /**
     * @param $uuid
     * @return true|void
     */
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
            $this->sendConfirmationMail();
            ImportCsvFiles::updateStatus($uuid);
            Log::info('Products Imported ' . $uuid);
            return true;

        } catch (\Exception|\Throwable $exception) {
            Log::info('Products Import Exception: UUID: ' . $uuid . ' Exception  ' . jsonEncode($exception));
            $this->sendImportExceptionMail($exception->getMessage());
        }
    }

    /**
     * @return void
     */
    public function setStoreHash()
    {
        $this->storeHash = md5($this->storeUrl);
    }

    /**
     * @return void
     */
    public function setDropships()
    {
        $dropshipLocations = Locations::getStoreDropships($this->storeId);
        $this->dropships = !blank($dropshipLocations) ? $dropshipLocations : collect();
    }


    /**
     * @return void
     */
    public function setFilePath()
    {
        $this->importCsvFilePath = $this->csvFilesPath . $this->storeHash . '/' . $this->fileName;
    }

    /**
     * @return false|void
     */
    public function processFile()
    {
        ini_set("auto_detect_line_endings", true);
        if (!file_exists($this->importCsvFilePath)) {
            Log::info('File Not Found On Importing Csv' . $this->fileName);
            return false;
        }

        [$skuIndex, $nmfcIndex, $lengthIndex, $widthIndex,
            $heightIndex, $weightIndex, $quoteMethodIndex, $freightClassIndex, $hazardousIndex, $itemShipAsIndex,
            $allowVerticallyIndex, $insuranceIndex, $markupIndex, $offsetIndex, $palletItemShipAsIndex
        ] = $this->setMappingVariables();

        $csvData = [];
        //For checking isFirstRowHeaders
        $counter = 0;
        $fileHandle = fopen($this->importCsvFilePath, 'r');

        while (($line = fgetcsv($fileHandle)) !== false) {

            //Checking if customer checked isFirstRowHeaders true
            if ($counter == 0 && $this->isFirstRowHeaders) {
                $counter++;
                continue;
            }

            //Removing any string concatenated with product ID and varaint ID
            $variantId = removeString($this->getMappedValue($line, 'variant_id'));
            $productId = removeString($this->getMappedValue($line, 'source_product_id'));

            if (blank($variantId) || blank($productId)) {
                continue;
            }

            $filteredArray = [];

            $filteredArray['variant_id'] = $variantId;
            $filteredArray['source_product_id'] = $productId;

            if ($skuIndex != -1) {
                $filteredArray['sku'] = $this->getIndexValue($line, $skuIndex);
            }

            if ($nmfcIndex != -1) {
                $filteredArray['nmfc'] = $this->getIndexValue($line, $nmfcIndex);
            }

            if ($lengthIndex != -1) {
                $filteredArray['length'] = numberFormatForCSV($this->getIndexValue($line, $lengthIndex));
            }

            if ($widthIndex != -1) {
                $filteredArray['width'] = numberFormatForCSV($this->getIndexValue($line, $widthIndex));
            }

            if ($heightIndex != -1) {
                $filteredArray['height'] = numberFormatForCSV($this->getIndexValue($line, $heightIndex));
            }

            if ($weightIndex != -1) {
                $filteredArray['weight'] = numberFormatForCSV($this->getIndexValue($line, $weightIndex));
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
            if ($dropshippedVariant['is_dropshipped'] && $dropshippedVariant['to_update']) {
                $filteredArray['dropship_enabled'] = 1;
                $filteredArray['dropship_location'] = $dropshippedVariant['dropship_location'];
                
                //Simply remove the checked dropship and the assigned dropship location
            } else if ($dropshippedVariant['to_update']) {
                $filteredArray['dropship_enabled'] = 0;
                $filteredArray['dropship_location'] = null;
            }


            if ($hazardousIndex != -1) {
                $hazardous = trim($this->getIndexValue($line, $hazardousIndex));
                $filteredArray['hazardous_enabled'] = !empty($hazardous) && $hazardous == 1 ? 1 : 0;
            }

            if ($itemShipAsIndex != -1) {
                $itemShipAs = trim($this->getIndexValue($line, $itemShipAsIndex));
                $filteredArray['item_ship_as'] = ExportProducts::getPackagingPropsValue($itemShipAs, true);
            }

            if ($palletItemShipAsIndex != -1) {
                $itemShipAs = trim($this->getIndexValue($line, $palletItemShipAsIndex));
                $filteredArray['pallet_item_ship_as'] = ExportProducts::getPackagingPropsValue($itemShipAs, true);
            }

//            if ($allowVerticallyIndex != -1) {
//                $allowVertically = trim($this->getIndexValue($line, $allowVerticallyIndex));
//                $filteredArray['allow_vertically'] = !empty($allowVertically) && $allowVertically == 1 ? 1 : 0;
//            }

            if ($insuranceIndex != -1) {
                $insurance = trim($this->getIndexValue($line, $insuranceIndex));
                $filteredArray['insurance'] = !empty($insurance) && $insurance == 1 ? 1 : 0;
            }

            if ($markupIndex != -1) {
                $markup = trim($this->getIndexValue($line, $markupIndex));
                $filteredArray['markup'] = !empty($markup) && markupValidate($markup) ? $markup : "";
            }

            //TODO: We will use that code line (get variant detail from DB) to get the detail of
            // variant product if we gonna add some more columns to settings json value
            if ($offsetIndex != -1) {
                $offsetDays = trim($this->getIndexValue($line, $offsetIndex));
                $filteredArray['settings'] = !empty($offsetDays) ? jsonEncode(['offset_days' => $offsetDays]) : jsonEncode([]);
            }


            $filteredArray['store_id'] = $this->storeId;
            $filteredArray['updated_at'] = now()->toDateTimeString();

            //Storing values in   $csvData
            $csvData[] = $filteredArray;

            //Upsetting when the total reaches to the $this->queryChunksLength e.g 100
            if (!empty($csvData) && count($csvData) >= $this->queryChunksLength) {
                $this->insertAndUpdateVariantsInDb($csvData);
                //Setting it to empty
                $csvData = [];
            }

        }

        //Closing the opened CSV file
        fclose($fileHandle);

        //If it is not reached the total or there are remaining $this->queryChunksLength then upsetting the remaining ones
        if (!empty($csvData)) {
            $this->insertAndUpdateVariantsInDb($csvData);
        }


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
        $palletItemShipAsIndex = $this->mappings['pallet_item_ship_as'] ?? -1;
        $allowVerticallyIndex = $this->mappings['allow_vertically'] ?? -1;
        $insuranceIndex = $this->mappings['insurance'] ?? -1;
        $markupIndex = $this->mappings['markup'] ?? -1;
        $offsetIndex = $this->mappings['offset_days'] ?? -1;
        return [$skuIndex, $nmfcIndex, $lengthIndex, $widthIndex,
            $heightIndex, $weightIndex, $quoteMethodIndex, $freightClassIndex, $hazardousIndex, $itemShipAsIndex,
            $allowVerticallyIndex, $insuranceIndex, $markupIndex, $offsetIndex, $palletItemShipAsIndex
        ];
    }


    /**
     * @param $csvData
     * @return void
     */
    public function insertAndUpdateVariantsInDb($csvData)
    {
        $noOfRowsAffected = DB::table('product_settings')->upsert($csvData, $this->uniqueBy);
        if (is_numeric($noOfRowsAffected)) {
            $this->rowsAffected += $noOfRowsAffected;
        }

    }


    /**
     * Returns value of index
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public function getIndexValue($line, $valueIndex)
    {
        return $line[$valueIndex] ?? null;
    }

    /**
     * @param $line
     * @param $index
     * @return mixed|null
     */
    public function getMappedValue($line, $index)
    {
        $valueIndex = $this->mappings[$index] ?? null;
        if (blank($valueIndex)) {
            return null;
        }
        return $line[$valueIndex] ?? null;
    }

    /**
     * @param $line
     * @return int[]
     */
    public function getQuoteMethod($line)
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

    /**
     * @param $line
     * @return array|false[]
     */
    public function checkAndGetDropshippedVaraint($line): array
    {

        $nickname = $this->getMappedValue($line, 'drop_ship_nickname');
        $city = $this->getMappedValue($line, 'drop_ship_city');
        $zip = $this->getMappedValue($line, 'drop_ship_zipcode');
        $state = $this->getMappedValue($line, 'drop_ship_state');
        $country = $this->getMappedValue($line, 'drop_ship_country');

        $dropshipArray = ['is_dropshipped' => false, 'to_update' => false];


        if (isset($this->mappings['drop_ship_nickname']) && isset($this->mappings['drop_ship_city']) &&
            isset($this->mappings['drop_ship_zipcode']) && isset($this->mappings['drop_ship_state']) &&
            isset($this->mappings['drop_ship_country'])) {
            $dropshipArray['to_update'] = true;
        }

        if (trim($zip) != null && trim($city) != null && trim($state) != null && trim($country) != null) {
            $dropship = optional($this->dropships->where('city', $city)->where('zip_code', $zip)->first())->toArray() ?? [];
            if (blank($dropship)) {
                $dropship = $this->addAndGetDropship($nickname, $city, $zip, $state, $country);
            }

            $dropshipArray['to_update'] = true;
            $dropshipArray['is_dropshipped'] = true;
            $dropshipArray['dropship_location'] = $dropship['id'];
        }

        return $dropshipArray;


    }

    /**
     * @param $nickname
     * @param $city
     * @param $zip
     * @param $state
     * @param $country
     * @return array
     */
    public function addAndGetDropship($nickname, $city, $zip, $state, $country): array
    {
        $dropshipLocation = Locations::saveDropshipFromImportProducts([
            'nickname' => removeUnicodeChars($nickname),
            'city' => removeUnicodeChars($city),
            'zip_code' => removeUnicodeChars($zip),
            'state' => removeUnicodeChars($state),
            'country' => removeUnicodeChars($country),
            'store_id' => $this->storeId
        ]);
        //Adding that entry to existing drop-ships, so we don't have to query again
        $this->dropships->push($dropshipLocation);
        return $dropshipLocation->toArray();
    }

    /**
     * @return void
     */
    public function sendConfirmationMail()
    {
        Mail::to($this->recieverEmail)->send(new ImportProductsConfirmationMail());
    }

    /**
     * @param $exceptionMessage
     * @return void
     */
    public function sendImportExceptionMail($exceptionMessage)
    {
        Mail::to($this->recieverEmail)->send(new ImportProductsExceptionMail($exceptionMessage));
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

    /**
     * @param $lower
     * @param $upper
     * @return \Generator
     */
    public static function excelColumnRange($lower, $upper)
    {
        ++$upper;
        for ($i = $lower; $i !== $upper; ++$i) {
            yield $i;
        }
    }

}
