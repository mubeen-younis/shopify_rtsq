<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBoxSizesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('box_sizes', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->increments('id');
            $table->uuid('uuid');
            $table->string('name', 100);
            $table->double('length', 8, 2);
            $table->double('width', 8, 2);
            $table->double('height', 8, 2);
            $table->double('max_weight', 8, 2);
            $table->double('box_weight', 8, 2);
            $table->double('fee', 8, 2);
            $table->boolean('available')->default(1);
            $table->integer('box_type_id')->unsigned()->nullable();
            $table->foreign('box_type_id')->references('id')->on('boxes_type');
            $table->integer('product_id')->unsigned()->nullable()->comment('for ship as multi box product');
            $table->foreign('product_id')->references('id')->on('product_settings');
            $table->integer('store_id')->unsigned();
            $table->foreign('store_id')->references('id')->on('stores');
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
        Schema::dropIfExists('box_sizes');
    }
}
