<?php

use App\Http\Controllers\InstallationController;
use App\Http\Controllers\LocationsController;
use App\Http\Controllers\ShippingRulesController;
use App\Http\Middleware\EnsureTokenIsValid;
use App\Http\Middleware\EnsureWebhookIsValid;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

/*Route::middleware('auth:api')->get('/user', function (Request $request) {
    return $request->user();
});*/
// Route for installing app

//Protected Routes
// Route::post('/login', [\App\Http\Controllers\StoreWebTokenController::class, 'login'])->name('login');
Route::group(['middleware' => ['auth:sanctum', 'auth.shop.header']], function () {
    Route::get('/products', [\App\Http\Controllers\ProductAPIController::class, 'index']);
//    Route::post('/products', [\App\Http\Controllers\ProductAPIController::class, 'store'])->name('products.store');
//    Route::get('/products/{product_id}/{variant_id?}', [\App\Http\Controllers\ProductAPIController::class, 'show'])->name('products.show');

});


Route::any('/validate_incoming_request', [InstallationController::class, 'validateRequest']);
Route::get('/api_logs', [\App\Http\Controllers\LogToDbController::class, 'getLogs']);
Route::get('/truncate_logs', [App\Http\Controllers\LogToDbController::class, 'truncateLogs']);


Route::post('/install_app', [InstallationController::class, 'installApp']);
Route::post('/install_app_from_shopify', [InstallationController::class, 'installAppFromShopify']);
Route::post('/update_billing_status', [\App\Http\Controllers\PlansController::class, 'updateBillingStatus']);

Route::post('/get_quote', [\App\Http\Controllers\QuoteController::class, 'getQuote']);
//Optimize DB by moving unnecessary data to Dump DB
Route::get('/dump_data_db', [\App\Http\Controllers\DumpDataController::class, 'dumpData']);

Route::middleware([\App\Http\Middleware\EnsureStoreIsValid::class])->group(function () {
    Route::get('/get_product_settings', [\App\Http\Controllers\ProductSettingsController::class, 'getProductSettings']);
    Route::post('/save_product_settings',
        [\App\Http\Controllers\ProductSettingsController::class, 'saveProductSettings']);
// Order Detail Page
    Route::get('/get_order_details', [\App\Http\Controllers\OrderWidgetDetailsController::class, 'getDetails']);

    // Packaging Details
    Route::get('/get_order_packaging_details',
        [\App\Http\Controllers\PackagingDetailController::class, 'getPackagingDetails']);

});

// WebHOOKS
Route::middleware([EnsureWebhookIsValid::class])->group(function () {
    Route::any('/webhooks/orders', [\App\Http\Controllers\WebhookController::class, 'ordersWebhook']);
    Route::any('/webhooks/draft_orders', [\App\Http\Controllers\WebhookController::class, 'draftOrdersWebhook']);
    Route::any('/webhooks/checkouts', [\App\Http\Controllers\WebhookController::class, 'checkoutsWebhook']);
    Route::any('/webhooks/app/uninstall', [\App\Http\Controllers\WebhookController::class, 'uninstallAppWebhook']);
    // Mandatory webhook of shopify
    Route::any('/webhooks/mandatory_gdpr', [\App\Http\Controllers\WebhookController::class, 'mandatoryGDPR']);

});


// Middleware for verifying signed signature in jwt
Route::middleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/get_plans', [\App\Http\Controllers\PlansController::class, 'getPlans']);


    // Providers
    Route::get('/get_providers', [\App\Http\Controllers\ProvidersController::class, 'getProviders']);


    //Installed Providers
    Route::get('/get_store_providers',
        [\App\Http\Controllers\InstalledProviderController::class, 'getStoreInstalledProviders']);
    Route::get('/get_provider_conn_sett',
        [\App\Http\Controllers\InstalledProviderController::class, 'getProviderConnSettings']);
    Route::middleware([\App\Http\Middleware\EnsureStoreIsValid::class])->group(function () {

        //Routes for Product WEB API
        Route::post('/create_store_web_token', [\App\Http\Controllers\StoreWebTokenController::class, 'createToken']);
        Route::get('/get_store_web_token_details',
            [\App\Http\Controllers\StoreWebTokenController::class, 'showStoreToken']);
        Route::post('/delete_store_token', [\App\Http\Controllers\StoreWebTokenController::class, 'deleteToken']);


        Route::get('/is_carrier_service_registered',
            [\App\Http\Controllers\InstallationController::class, 'isCarrierServiceRegistered']);
        Route::post('/register_carrier_service',
            [\App\Http\Controllers\InstallationController::class, 'registerCarrierService']);

        Route::get('/is_csv_download_link_exist',
            [\App\Http\Controllers\CsvController::class, 'isCSVDownloadLinkExist']);
        Route::post('/download_csv', [\App\Http\Controllers\CsvController::class, 'downloadCSVFromLink']);
        Route::post('/close_csv_download_alert', [\App\Http\Controllers\CsvController::class, 'closeCSVDownloadAlert']);

        Route::post('/charge_plan', [\App\Http\Controllers\PlansController::class, 'chargePlan']);
        Route::post('/update_ins_prov_status',
            [\App\Http\Controllers\InstalledProviderController::class, 'updateInstalledProviderStatus']);

        Route::post('/is_allowed_to_add_provider',
            [\App\Http\Controllers\PlansController::class, 'isAllowedToAddProvider']);
        // Connection Settings
        // Will save , update and test connection settings of all carriers
        Route::post('/save_conn_sett/{provider}',
            [\App\Http\Controllers\SettingsController::class, 'saveConnectionSettings']);

        // Will save , update quote settings of all carriers
        Route::post('/save_quote_sett/{provider}',
            [\App\Http\Controllers\SettingsController::class, 'saveQuoteSettings']);
        Route::get('/get_quote_sett/{provider}', [\App\Http\Controllers\SettingsController::class, 'getQuoteSettings']);
        Route::get('/get_pallets_randl', [\App\Http\Controllers\SettingsController::class, 'getPalletsRANDL']);


        Route::post('/save_enabled_carriers/{provider}',
            [\App\Http\Controllers\SettingsController::class, 'saveEnabledCarriers']);
        Route::get('/get_prov_car_and_ins_car',
            [\App\Http\Controllers\ProviderCarriersController::class, 'getProvCarrierAndInstalledCarrier']);


        /////// LOCATIONS
        Route::post('/save_location', [LocationsController::class, 'store']);
        Route::get('/get_warehouses', [LocationsController::class, 'warehouses']);
        Route::get('/get_dropships', [LocationsController::class, 'dropships']);
        Route::get('/get_location_specific_fields', [LocationsController::class, 'getLocationSpecificFields']);
        Route::get('/get_location', [LocationsController::class, 'getLocation']);
        Route::get('/get_shopify_location', [LocationsController::class, 'getShopifyLocation']);
        Route::get('/get_locations', [LocationsController::class, 'getLocations']);
        Route::post('/add_or_update_loc_setting', [LocationsController::class, 'addOrUpdateLocationSetting']);
        Route::post('/delete_location', [LocationsController::class, 'deleteLocation']);
        Route::get('/get_loc_from_zip', [LocationsController::class, 'getLocationFromZip']);
        Route::post('/dropship_confirmation', [LocationsController::class, 'dropshipConfirmation']);
        //Route::get('/testjob', [LocationsController::class, 'testJob']);


        // Residential Settings

        Route::post('/save_res_settings', [\App\Http\Controllers\ResidentialSettingsController::class, 'saveSettings']);
        Route::get('/get_res_settings', [\App\Http\Controllers\ResidentialSettingsController::class, 'getSettings']);

        ///
        Route::post('/upload_csv_get_headers', [\App\Http\Controllers\CsvController::class, 'uploadCsvAndGetHeaders']);
        Route::post('/save_csv_mappings', [\App\Http\Controllers\CsvController::class, 'saveCsvMappings']);


        /// Support Mail
        Route::post('/send_support_mail', [\App\Http\Controllers\SupportController::class, 'sendSupportMail']);

        /// Boxing
        Route::get('/get_store_boxes_and_sbs_details',
            [\App\Http\Controllers\SbsController::class, 'getBoxesAndSbsDetails']);
        Route::post('/add_or_update_box', [\App\Http\Controllers\SbsController::class, 'addOrUpdateBox']);
        Route::post('/add_or_update_sbs_settings',
            [\App\Http\Controllers\SbsController::class, 'addOrUpdateSbsSettings']);
        Route::get('/get_box_detail', [\App\Http\Controllers\SbsController::class, 'getBoxDetail']);
        Route::post('/delete_box', [\App\Http\Controllers\SbsController::class, 'deleteBox']);
        Route::post('/update_box_status', [\App\Http\Controllers\SbsController::class, 'updateBoxStatus']);

        /// Shipping Rules
        Route::get('/get_store_shipping_rules',
            [\App\Http\Controllers\ShippingRulesController::class, 'getShippingRules']);
        Route::post('/add_or_update_shipping_rule',
            [\App\Http\Controllers\ShippingRulesController::class, 'addOrUpdateShippingRule']);
        Route::get('/get_shipping_rule',
            [\App\Http\Controllers\ShippingRulesController::class, 'getShippingRuleDetail']);
        Route::post('/delete_shipping_rule',
            [\App\Http\Controllers\ShippingRulesController::class, 'deleteShippingRule']);
        Route::post('/update_shipping_rule_status',
            [\App\Http\Controllers\ShippingRulesController::class, 'updateBoxStatus']);

        // Shopify Sync Route
        Route::post('/sync_products', [\App\Http\Controllers\ProductSyncController::class, 'syncProducts']);
        Route::get('/is_eniture_app_installed',
            [\App\Http\Controllers\InstallationController::class, 'isEnitureAppInstalled']);
        Route::get('/sync_status', [\App\Http\Controllers\ProductSyncController::class, 'getSyncStatus']);


        // FDO Connection Routes
        Route::post('/connect_fdo', [\App\Http\Controllers\Fdo\FdoConnectionController::class, 'connectFdo']);
        Route::get('/check_fdo_connectivity_status',
            [\App\Http\Controllers\Fdo\FdoConnectionController::class, 'checkFdoConnectivity']);
        Route::post('/disconnect_fdo', [\App\Http\Controllers\Fdo\FdoConnectionController::class, 'disconnectFdo']);


    });
});
Route::post('/export_products', [\App\Http\Controllers\CsvController::class, 'exportProductsShopify']);
Route::get('/testjob', [\App\Http\Controllers\CsvController::class, 'testCsvJob']);
Route::get('/testsyncstatus', [\App\Http\Controllers\ProductSyncController::class, 'testSyncProducts']);
Route::get('/test_import', [\App\Http\Controllers\CsvController::class, 'testImport']);
Route::get('/test_hit', [LocationsController::class, 'testHit']);
//TODO:Need to remove later
Route::get('/move_randl_polaris_thres_sett',
    [\App\Http\Controllers\SettingsController::class, 'moveRANDLPolarisWeightThresSett']);

//Route::get('/import_customer_data', [\App\Http\Controllers\QuoteController::class, 'importCustomerData']);
Route::get('/run_commands', [\App\Http\Controllers\CommandsController::class, 'runCommand']);


///////////////////////////////////////////////////////////////////////////--FDO  ROUTES-////////////////////////////////////

Route::group(['prefix' => 'fdo', 'middleware' => \App\Http\Middleware\FdoVerification::class], function () {
    Route::post('check_rtsq_connection', [
        \App\Http\Controllers\Fdo\FdoConnectionController::class, 'checkStoreIsRtsqUser'
    ])->withoutMiddleware([\App\Http\Middleware\FdoVerification::class]);
    Route::post('update_fdo_store_connection', [
        \App\Http\Controllers\Fdo\FdoConnectionController::class, 'updateFdoStoreConnection'
    ])->withoutMiddleware([\App\Http\Middleware\FdoVerification::class]);
    Route::get('/locations.json', [\App\Http\Controllers\Fdo\LocationsController::class, 'getLocations']);
    Route::get('/boxes.json', [\App\Http\Controllers\Fdo\SbsController::class, 'getBoxes']);
    Route::get('/product/{pro_id}/{variant_id}.json',
        [\App\Http\Controllers\Fdo\ProductsController::class, 'getProductDetail']);
    Route::get('/order/{order_id}.json', [\App\Http\Controllers\Fdo\OrderDetailController::class, 'getOrderDetail']);

    Route::delete('shipping-rule/provider', [ShippingRulesController::class, 'removeInstalledProviderFromShippingRule']);


});

////////////////////////////////////////////////////////////////////////////
