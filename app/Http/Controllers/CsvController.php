<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\ShopifyFunctions;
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
    public $curlRequest;
    public $shopifyFuncs;
    public $productsLimitPerPage = 250;
    public $paginationLink = false;
    public $linkExists = false;
    public $shopifyBucketSize = "40/40";
    public $callLimit = "";
    public $productVariants = [];
    public $next = 'next';
    public $delay = 2;

    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
    }


    public function exportProductsShopify(Request $request)
    {
        ini_set('max_execution_time', 500);
        $shop = $request->store_url;
        $recieverEmail = $request->reciever_email;
        $storeDetails = $this->shopifyFuncs->getStoreProducts($shop, $this->productsLimitPerPage);
        $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);

        if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
            sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delay);
            $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);
        }
        Log::info('Shopify Response ' . jsonEncode($shopifyResponse));
        $storeProducts = jsonDecode($shopifyResponse['response'], true);
        $storeVariants = data_get($storeProducts, 'products.*.variants');
        $this->productVariants = array_merge($this->productVariants, collect($storeVariants)->flatten(1)->toArray());
        $this->checkLinkExists($shopifyResponse['headers']);
        while ($this->linkExists) {
            $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
            if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
                sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delay);
                $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
            }
            $storeProducts = jsonDecode($shopifyResponse['response'], true);
            $storeVariants = data_get($storeProducts, 'products.*.variants');
            $this->productVariants = array_merge($this->productVariants, collect($storeVariants)->flatten(1)->toArray());
            $this->checkLinkExists($shopifyResponse['headers']);
        }
        $file = ExportProducts::export($this->productVariants, $shop, $recieverEmail);
        // return response()->download(storage_path('csv_files/') . $file);
        return 'done';
        // dd(23, $storeProducts);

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
