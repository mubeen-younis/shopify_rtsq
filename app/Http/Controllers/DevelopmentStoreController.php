<?php

namespace App\Http\Controllers;

use App\Models\DevelopmentStore;
use Illuminate\Http\Request;

class DevelopmentStoreController extends Controller
{
    //

    public function addStore(Request $request)
    {
        return DevelopmentStore::addStore($request->store_url);
    }
}
