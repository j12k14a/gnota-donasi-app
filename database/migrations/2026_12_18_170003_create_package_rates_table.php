<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('package_rates', function (Blueprint $table) {
            $table->id();
            $table->string('academic_year', 20); // e.g. 2026/2027
            $table->string('level', 10); // SD, SMP, SMA
            $table->unsignedBigInteger('net_aid'); // bigint rupiah
            $table->unsignedBigInteger('ops_fee'); // bigint rupiah
            $table->unsignedBigInteger('total_price'); // net_aid + ops_fee
            $table->boolean('is_locked')->default(false);
            $table->timestamps();

            $table->unique(['academic_year', 'level']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('package_rates');
    }
};
