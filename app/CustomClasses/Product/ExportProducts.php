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
class ExportProducts
{
    public static $fileLimit = 2000;
    public static $csvHeader = [
        "name",
        "VariantID",
        "ProductID",
        "SKU",
        "NMFC",
        "Length",
        "Width",
        "Height",
        "Weight",
        "Quote_as_ltl",
        "Quote_as_parcel",
        "Freight_class",
        "Dropship",
        "Dropship_location",
        "Hazardous",
        "Insurance"
    ];
    public static $dirPath = '';
    public static $csvExtension = '.csv';
    public static $zipExtension = '.zip';
    public static $shopHash = "";
    public static $shopPath = "";
    public static $shopName = "";
    public static $recieverEmail = '';

    /**
     * ExportProducts constructor.
     */
    public function __construct()
    {
        self::$dirPath = storage_path('csv_files/');
    }

    /**
     * @param $productVariants
     * @param $storeUrl
     */
    public static function export($products, $storeUrl, $recieverEmail)
    {
        self::$recieverEmail = $recieverEmail;
        self::$shopName = $storeUrl;
        self::$shopHash = md5(self::$shopName);
        return (new self())->exportProductVariants($products);

    }

    /**
     * @param $productVariants
     * @return string
     */
    public function exportProductVariants($products)
    {
        $filePaths = [];
        self::setShopPath();
        if (!empty($products)) {
            $productChunks = collect($products)->chunk(self::$fileLimit)->toArray();
            foreach ($productChunks as $chunkKey => $products) {
                $filePaths[] = $filePath = self::getFilePath($chunkKey + 1);
                $openCsvFile = fopen($filePath, 'w+');
                self::makeCsv($openCsvFile, $products);
                fclose($openCsvFile);
            }
        }
        $zipFile = self::makeZipArchive($filePaths);
        $link = self::saveFileAndGetLink($zipFile);
        self::sendAttachmentLinkMail($link);

    }

    /**
     * Setting directory path to Shop md5 Directory
     */
    public static function setShopPath()
    {
        self::$shopPath = self::$dirPath . self::$shopHash;
    }

    public static function getFilePath($fileSuffex)
    {
        /** Create Filname and Path to Store */
        $fileName = 'Products-' . $fileSuffex . self::$csvExtension;
        if (!file_exists(self::$shopPath)) {
            mkdir(self::$shopPath, 0777, true);
        }
        $filePath = self::$shopPath . $fileName;
        if (file_exists($filePath)) {
            unlink($filePath);
        }
        return $filePath;
    }


    public static function makeCsv($openCsvFile, $products)
    {
        $variantIds = data_get($products, '*.variants.*.id');
        $variantsDbDetail = ProductSettings::whereIn('variant_id', $variantIds)->get()/*->toArray()*/
        ;
        unset($variantIds);
        $productKey = 0;
        foreach ($products as $product) {
            if (isset($productKey)) {
                fputcsv($openCsvFile, self::$csvHeader);
            }
            unset($productKey);
            foreach ($product['variants'] as $variant) {
                $variantDetail = self::indexedVariantDetail($variant, $product, $variantsDbDetail);
                fputcsv($openCsvFile, $variantDetail);
            }
        }

    }

    public static function indexedVariantDetail($variant, $product, $variantsDbDetail)
    {
        $variantDbDetail = $variantsDbDetail->where('variant_id', $variant['id'])
                ->where('source_product_id', $variant['product_id'])->first() ?? [];
        /*$variantDbDetail = collect($variantsDbDetail)->where('variant_id', $variant['id'])
                ->where('source_product_id', $variant['product_id'])->first() ?? [];*/

        $variantDetail['name'] = $variant['title'] == "Default Title" ? $product['title'] : $variant['title'];
        $variantDetail['variant_id'] = 'V' . $variant['id'] ?? '';
        $variantDetail['product_id'] = 'P' . $variant['product_id'] ?? '';
        $variantDetail['sku'] = $variant['sku'] ?? '';
        if (!empty($variantDbDetail)) {
            $variantDetail['nmfc'] = $variantDbDetail['nmfc'] ?? '';
            $variantDetail['length'] = $variantDbDetail['length'] ?? '';
            $variantDetail['width'] = $variantDbDetail['width'] ?? '';
            $variantDetail['height'] = $variantDbDetail['height'] ?? '';
            $variantDetail['weight'] = $variantDbDetail['weight'] ?? '';
            $variantDetail['quote_as_ltl'] = $variantDbDetail['quote_as_ltl'] ?? 0;
            $variantDetail['quote_as_parcel'] = $variantDbDetail['quote_as_parcel'] ?? 0;
            $variantDetail['freight_class'] = $variantDbDetail['freight_class'] ?? '';
            $variantDetail['dropship_enabled'] = $variantDbDetail['dropship_enabled'] ?? 0;
            $variantDetail['dropship_location'] = $variantDbDetail['dropship_location'] ?? '';
            $variantDetail['hazardous_enabled'] = $variantDbDetail['hazardous_enabled'] ?? 0;
            $variantDetail['insurance'] = $variantDbDetail['insurance'] ?? 0;
            $variantDetail['insurance'] = $variantDbDetail['insurance'] ?? 0;
        }
        return $variantDetail;
    }

    public static function makeZipArchive($files)
    {
        $zip = new ZipArchive();
        $fileName = self::$shopHash . '-' . time() . self::$zipExtension;
        $zipFilePath = self::$dirPath . $fileName;
        if (file_exists($zipFilePath)) {
            unlink($zipFilePath);
        }
        if ($zip->open($zipFilePath, ZipArchive::CREATE) === TRUE) {
            foreach ($files as $key => $filePath) {
                $key++;
                if (file_exists($filePath)) {
                    $zip->addFile($filePath, 'Products-' . $key . self::$csvExtension);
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

    public static function saveFileAndGetLink($zipFile)
    {
        $storeId = Store::getStoreIdFromShop(self::$shopName);
        $uuid = CsvAttachmentLink::saveLink($zipFile, $storeId);
        return URL::to('/download') . '/' . $uuid;
    }

    public static function sendAttachmentLinkMail($link)
    {
        // dd(123,self::$recieverEmail);
        Mail::to(self::$recieverEmail)->send(new CsvAttachmentlinkMail($link));
    }
}
