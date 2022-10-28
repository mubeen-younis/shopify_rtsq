<?php

namespace App\Providers;

use Illuminate\Routing\UrlGenerator;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot(UrlGenerator $urlGenerator)
    {
        //error_reporting(0);
        ini_set("precision", 14);
        ini_set("serialize_precision", -1);
        Schema::defaultStringLength(191);
        if (!App::environment('local_dev')) {//so you can work on it locally
            $urlGenerator->forceScheme('https');
        }

    }
}
