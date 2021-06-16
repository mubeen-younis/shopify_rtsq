<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ProductSettings extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('product_settings', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100)->nullable();
            $table->bigInteger('variant_id')->nullable();
            $table->bigInteger('source_product_id')->nullable();
            $table->string('image_src', 300)->nullable();
            $table->string('product_type', 25)->nullable();
            $table->string('sku', 100)->nullable();
            $table->string('nmfc', 10)->nullable();
            $table->float('price', 10, 2)->nullable();
            $table->integer('store_id')->unsigned();
            $table->foreign('store_id')
                ->references('id')->on('stores');
            $table->json('settings');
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
        //
    }
}
