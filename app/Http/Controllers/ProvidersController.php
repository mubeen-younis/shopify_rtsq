<?php

namespace App\Http\Controllers;

use App\Models\Provider;
use Illuminate\Http\Request;

class ProvidersController extends Controller
{
    public function getProviders()
    {
        return response()->json(Provider::getActiveProviders());
    }

}
