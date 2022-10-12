<?php

namespace App\Http\Controllers;

use App\Models\AppLog;
use Illuminate\Http\Request;

class LogToDbController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\indexHttp\Response
     */
    public function getLogs(Request $request)
    {
        $search = $request->search ?? "";
        $pageSize = $request->page_size ?? 50;
        $sortOrder = $request->sort_order ?? 'desc';
        $sortOrder = $sortOrder == 'ascend' ? 'asc' : 'desc';
        $logs = AppLog::getLogsDB($search, $pageSize, $sortOrder);
        return response()->json([
            'error' => false,
            'data' => $logs,
        ]);
    }


    public function truncateLogs(Request $request)
    {
        if ($request->has('deleteit')) {
            AppLog::truncate();
            return 'deleted';
        }

    }

}
