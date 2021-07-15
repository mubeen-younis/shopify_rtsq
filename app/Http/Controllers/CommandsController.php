<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;

class CommandsController extends Controller
{

    public function runCommand(Request $request)
    {
        if (isset($request->optimize)) {
            $this->optimize();
            dump('Optimization done');
        }
        if (isset($request->restart)) {
            $this->restartQueue();
            dump('Queue Restarted');
        }
        dd('Executed Commands');
    }

    public function optimize()
    {
        Artisan::call('optimize');
    }

    public function restartQueue()
    {
        Artisan::call('queue:restart');
    }
}
