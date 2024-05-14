<?php

namespace App\Http\Controllers;

use App\CustomClasses\CurlRequest;
use App\CustomClasses\Product\ExportProducts;
use App\CustomClasses\ShopifyFunctions;
use App\Jobs\SyncProductsJob;
use App\Mail\SyncProductsConfirmationMail;
use App\Models\Locations;
use App\Models\Store;
use App\Models\SyncProduct;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProductSyncController extends Controller
{
    protected $dropships;
    protected $storeId;
    protected $receiverEmail;

    public function __construct()
    {
        $this->dropships = [];
        $this->storeId = null;
        $this->receiverEmail = null;
    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function syncProducts(Request $request)
    {
        $this->storeId = $storeId = $request['store_id'];
        $shop = $request['store_url'];
        $receiverEmail = $request['reciever_email'];
        $this->updateSyncStatusDb(true);
        SyncProductsJob::dispatch($storeId, $shop, $receiverEmail);
        $message = 'Syncing process started! Will notify you when the syncing process is completed';
        Log::info('Sync task send to supervisor for execution');
        return responseContent(arrayOfResponse(false, $message, ['status' => 1]));
    }


    public function testSyncProducts(Request $request)
    {
        $this->storeId = $storeId = Store::getStoreIdFromShop($request['store_url']);;
        $shop = $request['store_url'];
        $receiverEmail = $request['reciever_email'];
        $this->updateSyncStatusDb(true);
        $this->syncShopifyProducts($storeId, $shop, $receiverEmail);
    }


    /**
     * Will be called from inside a job queue
     * @param $storeUrl
     * @param $emailAddress
     */
    public function syncShopifyProducts($storeId, $storeUrl, $receiverEmail)
    {
        try {
            $this->storeId = $storeId;
            $this->receiverEmail = $receiverEmail;
            Log::info('Started Syncing : Store : ' . $storeUrl);
            $this->addStoreDropships($storeUrl);
            $this->setDropships();
            DB::connection('mysql2')->table('product_settings')->select('*')->where('user_id', $storeUrl)
                ->orderBy('id')
                ->chunk(100, function ($productsChunk) {
                    $this->saveOrUpdateProductsChunk($productsChunk);
                });
            $this->updateSyncStatusDb(false);
            $this->sendConfirmationMail();
            Log::info('Successfully executed syncing : Store : ' . $storeUrl);

        } catch (\Exception|\Throwable $exception) {
            $this->updateSyncStatusDb(false);
            Log::info('Exception on syncing Product : Store : ' . $storeUrl . 'Issue : ' . jsonEncode(getExceptionLogArr($exception)));
        }

    }

    /**
     * @param $productsChunk
     */
    public function saveOrUpdateProductsChunk($productsChunk)
    {
        $productVariants = [];
        foreach ($productsChunk as $product) {
            $filtArr['name'] = "";
            $filtArr['variant_id'] = $product->variant_id;
            $filtArr['source_product_id'] = $product->product_id;
            $filtArr['sku'] = $product->product_sku ?? null;
            $filtArr['nmfc'] = $product->nmfc ?? null;
            $filtArr['length'] = $product->product_length ?? numberFormat($product->product_length) ?? null;
            $filtArr['width'] = $product->product_widht ?? numberFormat($product->product_widht) ?? null;
            $filtArr['height'] = $product->product_height ?? numberFormat($product->product_height) ?? null;
            $filtArr['weight'] = $product->product_weight ?? numberFormat($product->product_weight) ?? null;
            $filtArr['quote_as_ltl'] = $product->freight_enable ?? 0;
            $filtArr['quote_as_parcel'] = $product->small_enable ?? 0;
            $filtArr['freight_class'] = $product->product_freight_class ?? null;
            $filtArr['dropship_enabled'] = $product->dropship_enable ?? 0;
            $filtArr['dropship_location'] = $this->getRtsqDropshipId($product->dropship_location ?? null) ?? null;
            $filtArr['hazardous_enabled'] = $product->hazardous_enable ?? 0;

            $additionalSettings = $this->getAdditionalSettings($product->additional_settings);
            $filtArr['insurance'] = $additionalSettings['insurance'] ?? 0;
            $filtArr['item_ship_as'] = self::getPackagingValues($additionalSettings['boxing'] ?? []);
            $filtArr['pallet_item_ship_as'] = self::getPackagingValues($additionalSettings['pallet_properties'] ?? []);
            //$filtArr['allow_vertically'] = $additionalSettings['allow_v'] ?? 0;
            $filtArr['markup'] = $additionalSettings['markup'] ?? null;

            $filtArr['store_id'] = $this->storeId;
            $productVariants[] = $filtArr;
        }
        DB::connection('mysql')->table('product_settings')->upsert($productVariants, 'variant_id');
    }


    /**
     * @param $values
     * @return int|string
     */
    public static function getPackagingValues($values)
    {
        $packagingValues = ['own_ship_package' => "1",
            'multi_ship_package' => "2",
            'own_ship_package_solo_item' => "3",
            'allow_v_rotate' => "4"];

        foreach ($packagingValues as $key => $value) {
            if (isset($values[$key]) && $values[$key] == 1) {
                return $value;
            }
        }

        return 0;

    }


    /**
     * @param $storeUrl
     */
    public function addStoreDropships($storeUrl)
    {
        $dropships = DB::connection('mysql2')->table('dropship_location')->select('*')->where('user', $storeUrl)
            ->orderBy('id')->get();
        foreach ($dropships as $dropship) {
            $this->saveOrUpdateDropship($dropship);
        }
    }


    /**
     * @param $dropship
     */
    public function saveOrUpdateDropship($dropship)
    {
        Locations::saveEnitureStoreDropship($this->storeId, (array)$dropship);
    }


    public function setDropships()
    {
        $this->dropships = optional(Locations::getStoreDropships($this->storeId))->toArray() ?? [];
        $this->dropships = collect($this->dropships);
    }


    /**
     * @param $enitureDropshipId
     * @return mixed|null
     */
    public function getRtsqDropshipId($enitureDropshipId)
    {
        if (blank($enitureDropshipId) || $enitureDropshipId == 0) {
            return null;
        }
        if (!$this->dropships instanceof Collection) {
            return null;
        }
        $dropship = $this->dropships->where('eniture_dropship_id', $enitureDropshipId)->first();
        if (blank($dropship)) {
            return null;
        }
        return $dropship['id'];

    }


    /**
     * @param $status
     * @return void
     */
    public function updateSyncStatusDb($status)
    {
        SyncProduct::addOrUpdateStatus($this->storeId, $status);
    }

    /**
     * @param $settings
     * @return array
     */
    public function getAdditionalSettings($settings)
    {
        if (blank($settings)) {
            return [];
        }
        $formattedSettings = [];
        $addSettings = jsonDecode($settings, true);
        if (blank($addSettings)) {
            return [];
        }

        $formattedSettings['insurance'] = isset($addSettings['insurance_enable']) ? (int)$addSettings['insurance_enable'] : 0;
        $formattedSettings['allow_v'] = isset($addSettings['boxing']['allow_v_rotate']) ? (int)$addSettings['boxing']['allow_v_rotate'] : 0;
        $formattedSettings['item_ship_type'] = isset($addSettings['boxing']['own_ship_package']) && $addSettings['boxing']['own_ship_package'] == 1 ?
            1 : (isset($addSettings['boxing']['multi_ship_package']) && $addSettings['boxing']['multi_ship_package'] == 1 ? 2 : 0);
        $formattedSettings['markup'] = $addSettings['plm']['markup'] ?? "";
        return $formattedSettings;
    }


    public function sendConfirmationMail()
    {
        Mail::to($this->receiverEmail)->send(new SyncProductsConfirmationMail());
    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getSyncStatus(Request $request)
    {
        $storeId = $request['store_id'];
        $shop = $request['store_url'];
        $shopDetails = (new ShopifyFunctions())->getShopDetails($shop);
        $shopDetails = (new CurlRequest())->enSingleCurlRequest($shopDetails['endpoint'],
            $shopDetails['request'], $shopDetails['headers'], $shopDetails['method'], false);
        $shopDetails = jsonDecode($shopDetails['response'], true);
        $shopEmail = $shopDetails['shop']['email'] ?? null;
        $status = SyncProduct::getStatus($storeId);
        return responseContent(arrayOfResponse(false, '', ['email' => $shopEmail, 'status' => $status]));

    }
}

