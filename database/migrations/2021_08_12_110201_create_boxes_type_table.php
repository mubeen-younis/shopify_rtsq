<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBoxesTypeTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('boxes_type', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->increments('id');
            $table->string('name', 100);
            $table->double('length', 8, 2);
            $table->double('width', 8, 2);
            $table->double('height', 8, 2);
            $table->double('weight', 8, 2);
            $table->double('max_weight', 8, 2);
            $table->double('box_weight', 8, 2);
            $table->integer('quantity');
            $table->integer('provider_id')->unsigned()->nullable()->comment('set null if it is a common box');
            $table->foreign('provider_id')->references('id')->on('providers');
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
        Schema::dropIfExists('boxes_type');
    }
}
