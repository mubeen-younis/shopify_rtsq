<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLocationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('locations', function (Blueprint $table) {
            $table->increments('id');
            $table->string('nickname', 100)->nullable();
            $table->unsignedBigInteger('store_id');
            $table->foreign('store_id')
                ->references('id')->on('stores');
            $table->tinyInteger('type');
            $table->string('city', 50);
            $table->string('state', 50);
            $table->string('zip_code', 50);
            $table->string('country', 20);
            $table->json('additionals');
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
        Schema::dropIfExists('locations');
    }
}
