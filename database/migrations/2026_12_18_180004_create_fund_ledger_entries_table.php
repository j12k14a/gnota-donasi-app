<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fund_ledger_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_id')->constrained()->restrictOnDelete();
            $table->string('academic_year', 20);
            $table->string('bucket', 30); // restricted_aid, ops_fee, zakat, donasi_umum, sisa_ops
            $table->string('level', 10)->nullable(); // SD, SMP, SMA
            $table->string('direction', 10); // credit, debit
            $table->unsignedBigInteger('amount'); // bigint rupiah (always positive)
            $table->string('description');
            $table->string('reference_type')->nullable();
            $table->string('reference_id', 64)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['donation_id', 'bucket']);
            $table->index(['academic_year', 'bucket', 'level']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fund_ledger_entries');
    }
};
