<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\InstallationController;
use App\Http\Middleware\EnsureTokenIsValid;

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
Route::post('/install_app', [InstallationController::class, 'installApp']);
Route::post('/update_billing_status', [\App\Http\Controllers\PlansController::class, 'updateBillingStatus']);

// Middleware for verifying signed signature in jwt
Route::middleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/get_plans', [\App\Http\Controllers\PlansController::class, 'getPlans']);
    Route::post('/charge_plan', [\App\Http\Controllers\PlansController::class, 'chargePlan']);

    // Providers
    Route::get('/get_providers', [\App\Http\Controllers\ProvidersController::class, 'getProviders']);

    //Installed Providers
    Route::get('/get_store_providers', [\App\Http\Controllers\InstalledProviderController::class, 'getStoreInstalledProviders']);
    Route::get('/get_provider_conn_sett', [\App\Http\Controllers\InstalledProviderController::class, 'getProviderConnSettings']);
    Route::post('/update_ins_prov_status', [\App\Http\Controllers\InstalledProviderController::class, 'updateInstalledProviderStatus']);
    Route::middleware([\App\Http\Middleware\EnsureStoreIsValid::class])->group(function () {
        // Connection Settings
        // Will save , update and test connection settings of all carriers
        Route::post('/save_conn_sett/{provider}', [\App\Http\Controllers\SettingsController::class, 'saveConnectionSettings']);

        // Will save , update quote settings of all carriers
        Route::post('/save_quote_sett/{provider}', [\App\Http\Controllers\SettingsController::class, 'saveQuoteSettings']);
    });
});




