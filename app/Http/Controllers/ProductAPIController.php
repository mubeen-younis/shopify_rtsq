<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ProductAPIController extends Controller
{
    //

    public function index(Request $request)
    {
        dd(11111111, $request->all());
    }
}
