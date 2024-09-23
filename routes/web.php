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
//Route::view('{path}', 'welcome')->where('path', '^(?!api).*$');

//For oauth2 app authentication
Route::get('/oauth', [\App\Http\Controllers\InstallationController::class, 'installApp']);
//To approve plans charge in DB
Route::get('/approveCharge', [\App\Http\Controllers\PlansController::class, 'approveChargeFromWeb']);

Route::fallback(function (\Illuminate\Http\Request $request) {


    if (isset($request->shop) && $request->shop != null) {

        if (!\App\Models\Store::storeInstallationStatus($request->shop)) {
            return (new \App\Http\Controllers\InstallationController())->redirectIfNotInstalled($request);
        }

        return response()->view('frontend')->header('Content-Security-Policy', "frame-ancestors https://{$request->shop} https://admin.shopify.com")
            ->withCookie(cookie('x_hmac', $request->hmac ?? "", 60, '/', null, true, true, false, 'None'))
            ->withCookie(cookie('x_shop', $request->shop, 60, '/', null, true, true, false, 'None'))
            ->withCookie(cookie('x_host', $request->host ?? "", 60, '/', null, true, true, false, 'None'));
    } else {

        //We have added this because of reload frame issue
        $hmac = $request->cookie('x_hmac');
        $shop = $request->cookie('x_shop');
        $host = $request->cookie('x_host');
        $path = $request->path() ?? "/";

        if (!empty($hmac) && !empty($shop) && !empty($host)) {
            return redirect('/' . $path . '?embedded=1&hmac=' . $hmac . '&shop=' . $shop . '&host=' . $host)
                ->header('Content-Security-Policy', "frame-ancestors https://{$request->shop} https://admin.shopify.com");
        }

        return "Invalid Request";
    }
});

