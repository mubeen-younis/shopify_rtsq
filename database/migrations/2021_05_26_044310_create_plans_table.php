<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreatePlansTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->increments('id');
            $table->string('name', 20);
            $table->double('price', 8, 2);
            $table->boolean('status')->default(0);
            $table->longText('terms');
            $table->string('level', 255);
            $table->smallInteger('trial_days');
            $table->double('capped_amount', 8, 2);
            $table->longText('capped_amount_description');
            $table->string('notify_on_cap_amount_perc_usage', 4);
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
        Schema::dropIfExists('plans');
    }
}
