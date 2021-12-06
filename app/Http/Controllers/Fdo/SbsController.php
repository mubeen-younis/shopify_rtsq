<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Models\BoxSizes;
use Illuminate\Http\Request;

class SbsController extends Controller
{
    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getBoxes(Request $request)
    {
        $type = $request->type ?? null;
        $storeId = $request->store_id;
        $locations['boxes'] = BoxSizes::getBoxesForFdo($storeId, $type);
        return fdoSuccess($locations);
    }
}
