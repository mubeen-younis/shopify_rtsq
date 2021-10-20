<?php

namespace App\Http\Controllers\Fdo;

use App\Http\Controllers\Controller;
use App\Models\Locations;
use Illuminate\Http\Request;

class LocationsController extends Controller
{
    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getLocations(Request $request)
    {
        $type = blank($request->type) ? null : ($request->type == "warehouse" ? 1 : ($request->type == "dropship" ? 2 : null));
        $storeId = $request->store_id;
        $locations['locations'] = Locations::getLocationsForFdo($storeId, $type);
        return fdoSuccess($locations);
    }
}
