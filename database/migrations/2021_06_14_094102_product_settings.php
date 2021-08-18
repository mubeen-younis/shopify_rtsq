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
            $table->engine = 'InnoDB';
            $table->increments('id');
            $table->string('name', 100)->nullable();
            $table->bigInteger('variant_id')->unique();
            $table->bigInteger('source_product_id')->nullable();
            $table->string('image_src', 300)->nullable();
            $table->string('product_type', 25)->nullable();
            $table->string('sku', 100)->nullable();
            $table->string('nmfc', 10)->nullable();
            $table->string('width', 10)->nullable();
            $table->string('height', 10)->nullable();
            $table->string('length', 10)->nullable();
            $table->string('weight', 10)->nullable();

            $table->boolean('insurance')->default(false);
            $table->string('quote_as_ltl', 10)->default(false);
            $table->string('freight_class', 10)->nullable();
            $table->boolean('quote_as_parcel')->default(false);

            $table->boolean('dropship_enabled')->default(false);
            $table->boolean('hazardous_enabled')->default(false);
            $table->integer('dropship_location')->nullable();
            $table->tinyInteger('item_ship_as')->default(0)->nullable();
            $table->boolean('allow_vertically')->default(false)->nullable();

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
