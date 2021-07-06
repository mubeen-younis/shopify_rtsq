<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\ShopifyFunctions;
use App\Jobs\ExportCsv;
use App\Models\CsvAttachmentLink;
use Carbon\Carbon;
use Carbon\CarbonInterval;
use Illuminate\Http\Request;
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
        dispatch(new ExportCsv($request->all()))->afterResponse();
        $message = 'Export process started! Will send attachment link to your email address';
        return responseContent(arrayOfResponse(false, $message));

    }

    public function testCsvJob(Request $request)
    {
        new ExportCsv($request->all());
    }

    public function download(Request $request, $uuid)
    {
        $csv = CsvAttachmentLink::where('uuid', $uuid)->first();
        if (blank($csv)) {
            //TODO: Not Found Response
            abort(404);
        }
        if ($csv['is_expired'] == 1) {
            //TODO: Expiry Response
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

}
