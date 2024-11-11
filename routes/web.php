<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/
Route::get('rtsq_logs', '\Rap2hpoutre\LaravelLogViewer\LogViewerController@index');
Route::get('add_to_dev_store', [\App\Http\Controllers\DevelopmentStoreController::class, 'addStore']);
Route::get('download/{uuid}', [\App\Http\Controllers\CsvController::class, 'download']);
Route::get('update_shipping_rule_settings', [\App\Http\Controllers\ShippingRulesController::class, 'updateShippingRuleSettings']);

//For oauth2 app authentication
Route::get('/oauth', [\App\Http\Controllers\InstallationController::class, 'installApp']);
//To approve plans charge in DB
Route::get('/approveCharge', [\App\Http\Controllers\PlansController::class, 'approveChargeFromWeb']);

Route::fallback(function (\Illuminate\Http\Request $request) {


    if (isset($request->shop) && $request->shop != null) {

        if (!\App\Models\Store::storeInstallationStatus($request->shop)) {
            return (new \App\Http\Controllers\InstallationController())->redirectIfNotInstalled($request);
        }

        return response()->view('frontend')->header('Content-Security-Policy', "frame-ancestors https://{$request->shop} https://admin.shopify.com");

    } else {


        return "Invalid Request";
    }
});

