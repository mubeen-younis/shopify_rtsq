<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBillingsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('billings', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->increments('id');
            $table->integer('plan_id')->unsigned();
            $table->foreign('plan_id')->references('id')->on('plans');
            $table->integer('store_id')->unsigned();
            $table->foreign('store_id')->references('id')->on('stores');
            $table->bigInteger('shopify_charge_id');
            $table->double('capped_amount', 8, 2)->nullable();
            $table->double('capped_amount_balance_used', 8, 2)->default(0);
            $table->double('capped_amount_balance_remaining', 8, 2)->default(0);
            $table->string('status', 20)->nullable();
            $table->string('return_url', 255);
            $table->string('decorated_return_url', 255)->nullable();
            $table->string('confirmation_url', 255);
            $table->string('trial_ends_on', 100)->nullable();
            $table->string('activated_on', 100)->nullable();
            $table->string('billing_on', 100)->nullable();
            $table->string('cancelled_on', 100)->nullable();
            $table->string('test', 10)->nullable();
            $table->string('charge_created_at', 70);
            $table->string('charge_updated_at', 70);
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
        Schema::dropIfExists('billings');
    }
}
