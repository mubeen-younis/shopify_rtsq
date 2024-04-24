<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\Product\ImportProducts;
use App\CustomClasses\ShopifyFunctions;
use App\Jobs\ExportCsvJob;
use App\Jobs\ImportCsvJob;
use App\Models\CsvAttachmentLink;
use App\Models\ImportCsvFiles;
use App\Models\ProductSettings;
use Carbon\Carbon;
use Carbon\CarbonInterval;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class CsvController extends Controller
{

    public function __construct()
    {

    }

    public function exportProductsShopify(Request $request)
    {
        $shop = $request['store_url'];
        $recieverEmail = $request['reciever_email'];
        ExportCsvJob::dispatch($shop, $recieverEmail)/*->delay(now()->addMinutes(1))*/
        ;
        $message = 'Export process started! Will send attachment link to your email address';
        return responseContent(arrayOfResponse(false, $message));

    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function uploadCsvAndGetHeaders(Request $request)
    {
        $file = $request->file('file');
        $size = $file->getSize();
//        if ($size > 1000000) {
//            return responseContent(arrayOfResponse(true, 'File size must be less then one MB'));
//        }
        $extension = $file->getClientOriginalExtension();
        if ($extension != "csv") {
            return responseContent(arrayOfResponse(true, 'File extension must be .csv'));
        }
        $store = trim($request->store_url);
        $firstLineHeaders = isset($request->has_headers) && $request->has_headers == 1 ? true : false;
        $storeHash = md5($store);
        $uploadPath = storage_path('uploaded_csv_files/') . $storeHash;
        if (!file_exists($uploadPath)) {
            mkdir($uploadPath, 0777, true);
        }
        if ($request->hasFile('file')) {
            $fileName = time() . '.' . $extension;
            $file->move($uploadPath, $fileName);
            $csvHeaders = ImportProducts::getCsvHeaders($uploadPath . '/' . $fileName, $firstLineHeaders);
            return responseContent(arrayOfResponse(false, '', ['headers' => $csvHeaders,
                'file_name' => $fileName,
                'first_line_headers' => $firstLineHeaders]));
        }
        return responseContent(arrayOfResponse(true, 'Something Went Wrong'));
    }

    public function saveCsvMappings(Request $request)
    {
        $response = ImportCsvFiles::saveMappings($request->all());
        if ($response['error'] == true) {
            return responseContent($response);
        }
        $importCsvUuid = $response['data']['uuid'];
        ImportCsvJob::dispatch($importCsvUuid)/*->delay(now()->addMinutes(1))*/
        ;
        return responseContent($response);
        // dispatch(new ImportCsvJob($importCsvUuid));

    }

    public function download(Request $request, $uuid)
    {
        $csv = CsvAttachmentLink::where('uuid', $uuid)->first();
        if (blank($csv)) {
            abort(404);
        }

        if ($csv['is_expired'] == 1 || self::checkIsmorethen24Hours($csv->created_at)) {
            abort(401);
        }
        $fileName = $csv['file_name'] ?? '';
        $filePath = storage_path('csv_files/') . $fileName;
        if (blank($fileName) || !file_exists($filePath)) {
            abort(404);
        }
        $outPutFileName = 'Products.zip';
        header('Content-Description: File Transfer');
        // header("Content-type: application/zip");
        header('Content-Type: application/force-download');
        // header("Content-Disposition: attachment; filename=\"" . basename($filePath) . "\";");
        header("Content-Disposition: attachment; filename=\"" . $outPutFileName . "\";");

        header('Content-Transfer-Encoding: binary');
        header('Expires: 0');
        header('Cache-Control: must-revalidate');
        header('Pragma: public');
        header('Content-Length: ' . filesize($filePath));
        readfile($filePath);
    }

    public function getMemoryUsage()
    {
        return round(memory_get_usage() / 1048576, 2) . '' . ' MB';
    }

    public function testImport(Request $request)
    {
        (new ImportProducts())->processCsvImport($request->uuid ?? '9bd6edbe-da6d-4194-829b-f16551334f14');
    }

    public function testCsvJob(Request $request)
    {
        $exportProducts = new ExportProducts();
        $exportProducts->exportProductsShopify($request->store_url, $request->reciever_email);
    }

    /**
     * @param $dateB
     * @return bool
     */
    public static function checkIsmorethen24Hours($dateB)
    {
        $dateA = date('Y-m-d h:m:s');
        $timediff = strtotime($dateA) - strtotime($dateB);

        if ($timediff > 86400) {
            return true;
        }
        return false;
    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function isCSVDownloadLinkExist(Request $request)
    {
        $csv = $this->getStoreLatestCSV($request->store_id);

        if (blank($csv)) {
            return responseContent(arrayOfResponse(false, 'No CSV export file exists.'));
        }

        if ($csv['is_expired'] == 1 || self::checkIsmorethen24Hours($csv->created_at)) {
            return responseContent(arrayOfResponse(false, 'CSV export file template is expired.'));
        }

        if (!$csv->show_alert) {
            return responseContent(arrayOfResponse(false, 'Merchant disabled the CSV banner.'));
        }

        // Here we are sending error true as a status which means that CSV exist within 24 hours
        return responseContent(arrayOfResponse(true, 'CSV export file template exist.'));


    }

    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function downloadCSVFromLink(Request $request)
    {
        $csv = $this->getStoreLatestCSV($request->store_id);
        if (blank($csv)) {
            return responseContent(arrayOfResponse(true, 'No CSV export file exists.'));
        }

        $downloadURl = URL::to('/download') . '/' . $csv->uuid;
        return responseContent(arrayOfResponse(false, '', ['download_url' => $downloadURl]));


    }


    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function closeCSVDownloadAlert(Request $request)
    {
        $csv = $this->getStoreLatestCSV($request->store_id);
        if (blank($csv)) {
            return responseContent(arrayOfResponse(true, 'No CSV export file exists.'));
        }
        $csv->show_alert = false;
        $csv->update();
        return responseContent(arrayOfResponse(false, 'CSV alert updated.'));

    }

    /**
     * @param $storeID
     * @return mixed
     */
    public function getStoreLatestCSV($storeID)
    {
        return CsvAttachmentLink::where('store_id', $storeID)->latest()->first();

    }

}
