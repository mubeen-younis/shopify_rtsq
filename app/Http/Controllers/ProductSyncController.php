<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductSyncController extends Controller
{
    public function syncProducts(Request $request)
    {
        $storeUrl/*=$request->store_url*/ = "eniture.myshopify.com";
        $abc = DB::connection('mysql2')->table('product_settings')->select('*')->where('user_id', $storeUrl)->get();
        dd(44, $abc);
    }
}
