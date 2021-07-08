<?php

namespace App\Jobs;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\ShopifyFunctions;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Request;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class ExportCsv implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $request;
    public $curlRequest;
    public $shopifyFuncs;
    public $productsLimitPerPage = 250;
    public $paginationLink = false;
    public $linkExists = false;
    public $shopifyBucketSize = "40/40";
    public $callLimit = "";
    public $products = [];
    public $next = 'next';
    public $delayCall = 2;
    public $shopifyQueryString;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($request)
    {
        $this->request = $request;
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
        $this->shopifyQueryString = "";
        //$this->handle();
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        ini_set('max_execution_time', 1000);
        $this->setShopifyQueryString();
        $this->exportProductsShopify();
    }

    public function setShopifyQueryString()
    {
        $this->shopifyQueryString = 'limit=' . $this->productsLimitPerPage . '&fields=id,title,variants';
    }

    public function exportProductsShopify()
    {
        Log::info('Export Started' . jsonEncode($this->request));
        $shop = $this->request['store_url'];
        $recieverEmail = $this->request['reciever_email'];
        $storeDetails = $this->shopifyFuncs->getStoreProducts($shop, $this->shopifyQueryString);
        $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);
        if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
            sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delayCall);
            $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);
        }
        Log::info('Shopify Response ' . jsonEncode($shopifyResponse));
        $storeProducts = jsonDecode($shopifyResponse['response'], true);
        // $storeVariants = data_get($storeProducts, 'products.*.variants');
        // $this->products = array_merge($this->products, collect($storeVariants)->flatten(1)->toArray());
        $this->products = array_merge($this->products, $storeProducts['products']);
        $this->checkLinkExists($shopifyResponse['headers']);
        while ($this->linkExists) {
            $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
            if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
                sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delayCall);
                $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
            }
            $storeProducts = jsonDecode($shopifyResponse['response'], true);
            //  $storeVariants = data_get($storeProducts, 'products.*.variants');
            // $this->products = array_merge($this->products, collect($storeVariants)->flatten(1)->toArray());
            $this->products = array_merge($this->products, $storeProducts['products']);
            $this->checkLinkExists($shopifyResponse['headers']);
        }
        $file = ExportProducts::export($this->products, $shop, $recieverEmail);
        Log::info('Export COmpleted   ' . $this->request['store_url']);

    }

    /*  public function exportProductsShopify()
      {
          Log::info('Export Started' . jsonEncode($this->request));
          $shop = $this->request['store_url'];
          $recieverEmail = $this->request['reciever_email'];
          $storeDetails = $this->shopifyFuncs->getStoreProducts($shop, $this->productsLimitPerPage);
          $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($storeDetails['endpoint'], $storeDetails['headers']);

          if (isset($shopifyResponse['headers']['x-shopify-shop-api-call-limit']) && $shopifyResponse['headers']['x-shopify-shop-api-call-limit'][0] == $this->shopifyBucketSize) {
              sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delayCall);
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
                  sleep($shopifyResponse['headers']['retry-after'][0] ?? $this->delayCall);
                  $shopifyResponse = $this->curlRequest->customRequestForCursorBaseShopify($this->paginationLink, $storeDetails['headers']);
              }
              $storeProducts = jsonDecode($shopifyResponse['response'], true);
              $storeVariants = data_get($storeProducts, 'products.*.variants');
              $this->productVariants = array_merge($this->productVariants, collect($storeVariants)->flatten(1)->toArray());
              $this->checkLinkExists($shopifyResponse['headers']);
          }
          $file = ExportProducts::export($this->productVariants, $shop, $recieverEmail);
          Log::info('Export COmpleted   ' . $this->request['store_url']);

      }*/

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

}
