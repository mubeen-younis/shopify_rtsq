<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Models\Locations;
use Illuminate\Http\Request;

class FdoConnectionController extends Controller
{
    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function connectFdo(Request $request)
    {
        sleep(3);
        return response()->json($request->all());
        dd($request->all());
    }
}
