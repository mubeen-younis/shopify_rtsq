<?php


namespace App\CustomClasses\Product;


use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Mail\CsvAttachmentlinkMail;
use App\Models\CsvAttachmentLink;
use App\Models\Locations;
use App\Models\ProductSettings;
use App\Models\Store;
use GuzzleHttp\Psr7\Uri;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use ZipArchive;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ExportProducts
{

    public $curlRequest;
    public $shopifyFuncs;
    public $productsLimitPerPage;
    public $paginationLink = false;
    public $linkExists = false;
    public $shopifyBucketSize = "40/40";
    public $customSleep = 4;
    public $callLimit = "";
    public $products = [];
    public $next = 'next';
    public $delayCall = 2;
    public $shopifyQueryString;
    public $fileLimit = 2500;
    public $csvHeader = [
        "Product ID",
        "Variant ID",
        "Handle",
        "Title",
        "Barcode",
        "Option1 Value",
        "Option2 Value",
        "Option3 Value",
        "Variant SKU",
        "Variant Grams",
        "Vendor",
        "Quote Method",
        "Freight Class",
        "NMFC",
        "Weight",
        "Length",
        "Width",
        "Height",
        "Dropship Nickname",
        "Dropship Zipcode",
        "Dropship City",
        "Dropship State",
        "Dropship Country",
        "Hazmat",
        "Markup",
        "Offset Days",
        "Ships Alone",
        "Vertical Rotation",
        "Insurance"
    ];
    public $dirPath = '';
    public $csvExtension = '.csv';
    public $zipExtension = '.zip';
    public $storeHash;
    public $storePath;
    public $storeName;
    public $storeId;
    public $recieverEmail;
    public $dropships;
    public $filePaths;


    /**
     * ExportProducts constructor.
     */
    public function __construct()
    {
        $this->dirPath = storage_path('csv_files/');
        $this->dropships = [];
        $this->products = [];
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
        $this->productsLimitPerPage = 250;
        $this->filePaths = [];
        $this->setShopifyQueryString();
    }


    public function setShopifyQueryString()
    {
        $this->shopifyQueryString = 'limit=' . $this->productsLimitPerPage . '&fields=id,title,vendor,handle,variants';
    }

    public function exportProductsShopify($shop, $recieverEmail)
    {
        ini_set('memory_limit', '-1');
        $storeDetails = $this->shopifyFuncs->getStoreProducts($shop, $this->shopifyQueryString);
        Log::info('Details ' . jsonEncode($storeDetails));
        $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);
        if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
            sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delayCall);
            $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);
        }
        Log::info('Shopify Response ' . jsonEncode($shopifyResponse));
        $storeProducts = jsonDecode($shopifyResponse['response'], true);
        if (isset($storeProducts['products'])) {
            // $storeVariants = data_get($storeProducts, 'products.*.variants');
            // $this->products = array_merge($this->products, collect($storeVariants)->flatten(1)->toArray());
            $this->products = array_merge($this->products, $storeProducts['products']);
            $this->checkLinkExists($shopifyResponse['headers']);
            $count = 1;
            $this->setInitalValues($shop, $recieverEmail);
            $productChunkFileLimit = 1;
            while ($this->linkExists) {
                Log::info('Count Of Paginated Link' . $count);
                $count++;
                $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
                if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
                    Log::info('Sleeped header return foo   ' . $count);
                    sleep($this->customSleep);
                    $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
                }
                $storeProducts = jsonDecode($shopifyResponse['response'], true);
                //  $storeVariants = data_get($storeProducts, 'products.*.variants');
                // $this->products = array_merge($this->products, collect($storeVariants)->flatten(1)->toArray());

                if (!empty($this->products) && count($this->products) >= $this->fileLimit) {
                    Log::info('$productChunkFileLimit' . $productChunkFileLimit);
                    $this->exportProductVariantsNew($this->products, $productChunkFileLimit);
                    $this->products = [];
                    $productChunkFileLimit++;
                }

                $this->products = array_merge($this->products, $storeProducts['products']);
                $this->checkLinkExists($shopifyResponse['headers']);
            }

            if (!empty($this->products)) {
                if ($productChunkFileLimit != 1) {
                    $productChunkFileLimit++;
                }

                $this->exportProductVariantsNew($this->products, $productChunkFileLimit);
            }

            $this->makeZipAndSendMail();
//            Log::info('Fetched all products and going to export');
//            $this->exportProductVariants($this->products, $shop, $recieverEmail);
        }
    }


    protected function checkLinkExists($headers)
    {
        if (isset($headers['link'])) {
            $this->setPaginationLink($headers['link'][0]);
            if (empty($this->paginationLink) || $this->paginationLink == false) {
                $this->linkExists = false;
            } else {
                $this->linkExists = true;
            }
        } else {
            $this->linkExists = false;
        }
    }

    protected function setPaginationLink($link)
    {
        $rel = $this->next;
        $links = explode(', ', $link);
        $matches = array_filter($links, function ($var) use ($rel) {
            return preg_match("/\b$rel\b/i", $var);
        });
        $relLink = explode('; ', reset($matches))[0];
        $paginationLink = substr($relLink, 1, -1);
        $this->paginationLink = $paginationLink;
    }


//    public function exportProductVariants($products, $storeUrl, $recieverEmail)
//    {
//        $this->recieverEmail = $recieverEmail;
//        $this->storeName = $storeUrl;
//        $this->storeId = Store::getStoreIdFromShop($this->storeName);
//        $this->setDropships();
//        $this->storeHash = md5($this->storeName);
//        $this->setShopPath();
//        if (!empty($products)) {
//            $productChunks = array_chunk($products, $this->fileLimit);
//            foreach ($productChunks as $chunkKey => $productChunk) {
//                $this->makeCsv($chunkKey, $productChunk);
//            }
//        }
//        Log::info('Added Lines to Csv and now making zip of');
//        $zipFile = $this->makeZipArchive($this->filePaths);
//        Log::info('Saving File and Getting Link');
//        $link = $this->saveFileAndGetLink($zipFile);
//        $this->sendAttachmentLinkMail($link);
//        Log::info('Sent Attachment Link Mail');
//
//    }

    public function setInitalValues($storeUrl, $recieverEmail)
    {
        $this->recieverEmail = $recieverEmail;
        $this->storeName = $storeUrl;
        $this->storeId = Store::getStoreIdFromShop($this->storeName);
        $this->setDropships();
        $this->storeHash = md5($this->storeName);
        $this->setShopPath();
    }

    public function exportProductVariantsNew($products, $productChunkFileLimit)
    {
        $this->makeCsvNew($products, $productChunkFileLimit);
    }

    public function makeZipAndSendMail()
    {
        Log::info('Added Lines to Csv and now making zip of');
        $zipFile = $this->makeZipArchive($this->filePaths);
        Log::info('Saving File and Getting Link');
        $link = $this->saveFileAndGetLink($zipFile);
        $this->sendAttachmentLinkMail($link);
        Log::info('Sent Attachment Link Mail');
    }

    public function setDropships()
    {
        $dropshipLocations = Locations::getStoreDropships($this->storeId);
        $this->dropships = !blank($dropshipLocations) ? $dropshipLocations : collect(new Locations());
    }


    /**
     * Setting directory path to Shop md5 Directory
     */
    public function setShopPath()
    {
        $this->storePath = $this->dirPath . $this->storeHash;
    }

    public function getFilePath($fileSuffex)
    {
        /** Create Filname and Path to Store */
        $fileName = 'Products-' . $fileSuffex . $this->csvExtension;
        if (!file_exists($this->storePath)) {
            mkdir($this->storePath, 0777, true);
        }
        $filePath = $this->storePath . '/' . $fileName;
        if (file_exists($filePath)) {
            unlink($filePath);
        }
        return $filePath;
    }


//    public function makeCsv($productChunkKey, $productsChunk)
//    {
//        $productsChunkVariants = array_column($productsChunk, 'variants');
//        $productsChunkVariants = collect($productsChunkVariants)->flatten(1)->toArray();
//        $productsChunkVariants = array_chunk($productsChunkVariants, $this->fileLimit);
//        $productsChunk = data_set($productsChunk, '*.variants', []);
//        foreach ($productsChunkVariants as $chunkKey => $variants) {
//            $toConChunkKey = $chunkKey + 1;
//            $fileSuffex = $productChunkKey . '-' . $toConChunkKey;
//            Log::info('Variants Chunk Number ' . $fileSuffex);
//            $variantIds = data_get($variants, '*.id');
//            $variantsDbDetail = ProductSettings::whereIn('variant_id', $variantIds)->get();
//            $filePath = $this->getFilePath($fileSuffex);
//            $this->filePaths[] = $filePath;
//            $openCsvFile = fopen($filePath, 'w+');
//            if ($chunkKey == 0) {
//                fputcsv($openCsvFile, $this->csvHeader);
//            }
//            foreach ($variants as $variant) {
//                $variantDetail = $this->indexedVariantDetail($variant, $productsChunk, $variantsDbDetail);
//                fputcsv($openCsvFile, $variantDetail);
//            }
//            fclose($openCsvFile);
//        }
//
//
//    }

    public function makeCsvNew($productsChunk, $productChunkFileLimit)
    {
        $productsChunkVariants = array_column($productsChunk, 'variants');
        $productsChunkVariants = collect($productsChunkVariants)->flatten(1)->toArray();
        $productsChunkVariants = array_chunk($productsChunkVariants, 200);
        $productsChunk = data_set($productsChunk, '*.variants', []);

        if (empty($productsChunkVariants)) {
            return [];
        }

        $fileSuffix = $productChunkFileLimit;
        $filePath = $this->getFilePath($fileSuffix);
        $this->filePaths[] = $filePath;
        $openCsvFile = fopen($filePath, 'w+');

        foreach ($productsChunkVariants as $chunkKey => $variants) {
//            $toConChunkKey = $chunkKey + 1;
//            $fileSuffix = $productChunkFileLimit . '-' . $toConChunkKey;
//
//            Log::info('Variants Chunk Number ' . $fileSuffix);
            $variantIds = data_get($variants, '*.id');
            $variantsDbDetail = ProductSettings::whereIn('variant_id', $variantIds)->get();
            if ($chunkKey == 0) {
                fputcsv($openCsvFile, $this->csvHeader);
            }

            foreach ($variants as $variant) {
                $variantDetail = $this->indexedVariantDetail($variant, $productsChunk, $variantsDbDetail);
                fputcsv($openCsvFile, $variantDetail);
            }

            //fclose($openCsvFile);

        }
        
        fclose($openCsvFile);

    }

    /**
     * @param $variant
     * @param $productIdsandTitle
     * @param $variantsDbDetail
     * @return array
     */
    public function indexedVariantDetail($variant, $productIdsandTitle, $variantsDbDetail): array
    {
        $variantDbDetail = $variantsDbDetail->where('variant_id', $variant['id'])
            ->where('source_product_id', $variant['product_id'])->first() ?? [];

        $additionalSettings = [];
        if (isset($variantDbDetail['settings']) && !blank($variantDbDetail['settings'])) {
            $additionalSettings = jsonDecode($variantDbDetail['settings'], true);
        }

        $variantProdDet = $this->getTitleIfDefault($variant['product_id'], $productIdsandTitle);
        $variantDetail['product_id'] = 'P' . $variant['product_id'] ?? null;
        $variantDetail['variant_id'] = 'V' . $variant['id'] ?? null;
        $variantDetail['handle'] = $variantProdDet['handle'] ?? null;
        // Removes variant title and appending product title in CSV
        $variantDetail['title'] = $variantProdDet['title'] ?? null;
        $variantDetail['barcode'] = $variant['barcode'] ?? null;
        $variantDetail['option1_value'] = $variant['option1'] ?? null;
        $variantDetail['option2_value'] = $variant['option2'] ?? null;
        $variantDetail['option3_value'] = $variant['option3'] ?? null;
        $variantDetail['sku'] = $variant['sku'] ?? null;
        $variantDetail['variant_grams'] = $variant['grams'] ?? null;
        $variantDetail['vendor'] = $variantProdDet['vendor'] ?? null;

        $variantDetail['quote_method'] = !empty($variantDbDetail) ? ($variantDbDetail['quote_as_ltl'] == 1 ? 'L' : ($variantDbDetail['quote_as_parcel'] == 1 ? 'S' : null)) : null;
        $variantDetail['freight_class'] = $variantDbDetail['freight_class'] ?? null;
        $variantDetail['nmfc'] = $variantDbDetail['nmfc'] ?? null;

        $variantDetail['weight'] = !empty($variantDbDetail['weight']) ? numberFormatForCSV($variantDbDetail['weight']) : null;
        $variantDetail['length'] = !empty($variantDbDetail['length']) ? numberFormatForCSV($variantDbDetail['length']) : null;
        $variantDetail['width'] = !empty($variantDbDetail['width']) ? numberFormatForCSV($variantDbDetail['width']) : null;
        $variantDetail['height'] = !empty($variantDbDetail['height']) ? numberFormatForCSV($variantDbDetail['height']) : null;


        $dropshipDetail = self::getDropshipDetail($variantDbDetail['dropship_enabled'] ?? 0, $variantDbDetail['dropship_location'] ?? null);
        $variantDetail['dropship_nickname'] = $dropshipDetail['nickname'] ?? null;
        $variantDetail['dropship_zip'] = $dropshipDetail['zip_code'] ?? null;
        $variantDetail['dropship_city'] = $dropshipDetail['city'] ?? null;
        $variantDetail['dropship_state'] = $dropshipDetail['state'] ?? null;
        $variantDetail['dropship_country'] = $dropshipDetail['country'] ?? null;
        $variantDetail['hazardous_enabled'] = $variantDbDetail['hazardous_enabled'] ?? 0;

        $variantDetail['markup'] = $variantDbDetail['markup'] ?? '';
        $variantDetail['offset_days'] = $additionalSettings['offset_days'] ?? null;

        $variantDetail['ships_alone'] = $variantDbDetail['item_ship_as'] ?? 0;
        $variantDetail['allow_vertically'] = $variantDbDetail['allow_vertically'] ?? 0;
        $variantDetail['insurance'] = $variantDbDetail['insurance'] ?? 0;

        return $variantDetail;
    }

    public function getTitleIfDefault($productId, $productIdsandTitle)
    {
        return collect($productIdsandTitle)->where('id', $productId)->first();
    }

    public function getDropshipDetail($isDropshipEnabled, $dropshipLocation)
    {
        if ($isDropshipEnabled == 0 || blank($dropshipLocation)) {
            return [];
        }
        $dropshipLocation = optional($this->dropships->where('id', $dropshipLocation)->first())->toArray();
        return $dropshipLocation;
    }

    public function makeZipArchive($files)
    {
        $zip = new ZipArchive();
        $fileName = $this->storeHash . '-' . time() . $this->zipExtension;
        $zipFilePath = $this->dirPath . $fileName;
        if (file_exists($zipFilePath)) {
            unlink($zipFilePath);
        }
        if ($zip->open($zipFilePath, ZipArchive::CREATE) === TRUE) {
            foreach ($files as $key => $filePath) {
                $key++;
                if (file_exists($filePath)) {
                    $zip->addFile($filePath, 'Products-' . $key . $this->csvExtension);
                }

            }
            $zip->close();
        }
        self::removeFiles($files);
        return $fileName;
    }

    public static function removeFiles($files)
    {
        foreach ($files as $filePath) {
            if (file_exists($filePath)) {
                unlink($filePath);
            }

        }
    }

    public function saveFileAndGetLink($zipFile)
    {
        $storeId = Store::getStoreIdFromShop($this->storeName);
        $uuid = CsvAttachmentLink::saveLink($zipFile, $storeId);
        return URL::to('/download') . '/' . $uuid;
    }

    public function sendAttachmentLinkMail($link)
    {
        Mail::to($this->recieverEmail)->send(new CsvAttachmentlinkMail($link, $this->storeName));
    }
}
