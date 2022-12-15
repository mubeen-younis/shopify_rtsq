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
Route::view('{path}', 'welcome')->where('path', '^(?!api).*$');

//Route::fallback(function (\Illuminate\Http\Request $request) {
//    // return \Illuminate\Support\Facades\File::get(public_path() . '/index.html');
//    if (isset($request->shop) && $request->shop != null) {
//        $queryParams = $request->all();
//        $queryParams = http_build_query($queryParams);
//        return redirect('https://rtsq-ui.eniture-dev3.com/?' . $queryParams)->header('Content-Security-Policy', "frame-ancestors https://{$request->shop} https://admin.shopify.com");
//    } else {
//        echo "Invalid Request";
//    }
//});

