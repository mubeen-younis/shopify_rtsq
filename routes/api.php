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
// Middleware for verifying signed signature in jwt
Route::middleware([EnsureTokenIsValid::class])->group(function () {
    Route::get('/get_plans', [\App\Http\Controllers\PlansController::class, 'getPlans']);
    Route::post('/charge_plan', [\App\Http\Controllers\PlansController::class, 'chargePlan']);
    Route::post('/update_billing_status', [\App\Http\Controllers\PlansController::class, 'updateBillingStatus']);
});




