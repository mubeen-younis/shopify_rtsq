<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\Product\ImportProducts;
use App\CustomClasses\ShopifyFunctions;
use App\Jobs\ExportCsv;
use App\Models\CsvAttachmentLink;
use App\Models\ProductSettings;
use Carbon\Carbon;
use Carbon\CarbonInterval;
use Illuminate\Http\Request;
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
        dispatch(new ExportCsv($request->all()))->afterResponse();
        $message = 'Export process started! Will send attachment link to your email address';
        return responseContent(arrayOfResponse(false, $message));

    }

    public function testCsvJob(Request $request)
    {
        new ExportCsv($request->all());
    }


    public function uploadCsvAndGetHeaders(Request $request)
    {
        $file = $request->file('file');
        $extension = $file->getClientOriginalExtension();
        $store = $request->store_url;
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

    public function download(Request $request, $uuid)
    {
        $filePath = storage_path('csv_files/') . 'Products-1.csv';
        if (file_exists($filePath)) {
            $csv = array_map('str_getcsv', file($filePath));
            $filteredArrayVal = [];
            foreach ($csv as $key => $line) {
                if ($key == 0) {
                    continue;
                }
                $filteredArray['name'] = $line[0];
                $filteredArray['variant_id'] = preg_replace("/[^0-9]/", "", $line[1]);
                $filteredArray['source_product_id'] = preg_replace("/[^0-9]/", "", $line[2]);
                $filteredArray['sku'] = $line[3];
                $filteredArray['nmfc'] = $line[4] ?? 0;
                $filteredArray['length'] = $line[5] ?? 0;
                $filteredArray['width'] = $line[6] ?? 0;
                $filteredArray['height'] = $line[7] ?? 0;
                $filteredArray['weight'] = $line[8] ?? 0;
                $filteredArray['quote_as_ltl'] = $line[9] ?? 0;
                $filteredArray['quote_as_parcel'] = $line[10] ?? 0;
                $filteredArray['freight_class'] = $line[11] ?? 0;
                $filteredArray['dropship_enabled'] = $line[12] ?? 0;
                $filteredArray['dropship_location'] = $line[13] ?? 0;
                $filteredArray['hazardous_enabled'] = $line[14] ?? 0;
                $filteredArray['insurance'] = $line[15] ?? 0;
                $filteredArray['store_id'] = 7;
                $filteredArray['settings'] = '{}';
                $filteredArrayVal[] = $filteredArray;
            }
            DB::table('product_settings')->upsert($filteredArrayVal, 'variant_id');
            dd(22, $filteredArrayVal);
            $headerRow = array_slice(range('A', 'Z'), 0, count($csv[0]));

            if ($request['firstHeader'] == "true") {
                $headerRow = $csv[0];
                unset($csv[0]);
            }
            array_walk($csv, function (&$a) use ($csv, $headerRow) {
                $a = array_combine(array_map('trim', $headerRow), array_map('trim', $a));
            });
            dd(23, $csv);
        }
        dd(123);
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
        ImportProducts::csvToArray($filePath, ',');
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
