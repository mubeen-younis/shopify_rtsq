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
    public static $fileLimit = 2500;
    public static $exceptDbFields = ['id', 'product_type', 'image_src', 'store_id', 'settings', 'created_at', 'updated_at'];
    public static $csvFields = [
        "name",
        "variant_id",
        "source_product_id",
        "sku",
        "nmfc",
        "width",
        "height",
        "length",
        "weight",
        "insurance",
        "quote_as_ltl",
        "freight_class",
        "quote_as_parcel",
        "dropship_enabled",
        "hazardous_enabled",
        "dropship_location",
        "price"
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
    public static function export($productVariants, $storeUrl, $recieverEmail)
    {
        self::$recieverEmail = "saifasif2300@gmail.com";
        // self::$recieverEmail = $recieverEmail;
        self::$shopName = $storeUrl;
        self::$shopHash = md5(self::$shopName);
        return (new self())->exportProductVariants($productVariants);

    }

    /**
     * @param $productVariants
     * @return string
     */
    public function exportProductVariants($productVariants)
    {
        $filePaths = [];
        self::setShopPath();
        if (!empty($productVariants)) {
            $variantChunks = collect($productVariants)->chunk(self::$fileLimit)->toArray();
            foreach ($variantChunks as $chunkKey => $variants) {
                $filePaths[] = $filePath = self::getFilePath($chunkKey + 1);
                $openCsvFile = fopen($filePath, 'w+');
                self::makeCsv($openCsvFile, $variants);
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


    public static function makeCsv($openCsvFile, $variants)
    {
        $variantIds = Arr::pluck($variants, 'id');
        $variantsDbDetail = ProductSettings::whereIn('variant_id', $variantIds)/*->whereIn('source_product_id', [84738,48447225880])*/ ->get()->toArray();
        // unset($variantIds);
        foreach ($variants as $variantKey => $variant) {
            if ($variantKey == array_key_first($variants)) {
                fputcsv($openCsvFile, self::$csvFields);
            }
            $variantDetail = self::indexedVariantDetail($variant, $variantsDbDetail);
            fputcsv($openCsvFile, $variantDetail);
        }

    }

    public static function indexedVariantDetail($variant, $variantsDbDetail)
    {
        $variantDbDetail = collect($variantsDbDetail)->where('variant_id', $variant['id'])
                ->where('source_product_id', $variant['product_id'])->first() ?? [];
        $variantDbDetail = Arr::except($variantDbDetail, self::$exceptDbFields);
        return $variant;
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
        return URL::to('/download') .'/'. $uuid;
    }

    public static function sendAttachmentLinkMail($link)
    {
       // dd(123,self::$recieverEmail);
        Mail::to(self::$recieverEmail)->send(new CsvAttachmentlinkMail($link));
    }
}
