<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateOrderWidgetServicesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('order_widget_services', function (Blueprint $table) {
            $table->increments('id');
            $table->uuid('uuid');
            $table->float('total_price', 10, 2);
            $table->string('currency', 10);
            $table->json('order_widget_data');
            $table->text('request_payload');
            $table->integer('store_id')->unsigned();
            $table->bigInteger('order_id')->nullable();
            $table->integer('packaging_id')->unsigned()->nullable();
            $table->foreign('packaging_id')
                ->references('id')->on('packaging_details');
            $table->foreign('store_id')
                ->references('id')->on('stores');
            $table->integer('installed_provider_id')->unsigned();
            $table->foreign('installed_provider_id')
                ->references('id')->on('installed_providers');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('order_widget_services');
    }
}
