<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateAddonTransactionsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('addon_transactions', function (Blueprint $table) {
            $table->increments('id');
            $table->uuid('uuid');
            $table->integer('store_addon_id')->unsigned();
            $table->foreign('store_addon_id')->references('id')->on('store_addons');
            $table->double('transaction_amount', 8, 2)->default(0);
            $table->boolean('status')->default(1);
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
        Schema::dropIfExists('addon_transactions');
    }
}
