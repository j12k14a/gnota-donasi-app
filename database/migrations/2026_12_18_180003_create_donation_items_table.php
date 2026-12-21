<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donation_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_id')->constrained()->cascadeOnDelete();
            $table->string('bucket', 30); // restricted_aid, ops_fee, zakat, donasi_umum, sisa_ops
            $table->string('level', 10)->nullable(); // SD, SMP, SMA (for restricted_aid/ops_fee)
            $table->unsignedInteger('child_count')->default(0);
            $table->unsignedBigInteger('unit_amount')->default(0);
            $table->unsignedBigInteger('amount'); // bigint rupiah
            $table->timestamps();

            $table->index(['donation_id', 'bucket']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donation_items');
    }
};
