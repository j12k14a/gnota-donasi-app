<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schools', function (Blueprint $table) {
            $table->id();
            $table->string('npsn', 20)->unique();
            $table->string('academic_year', 20);
            $table->string('name');
            $table->string('level', 10); // SD, SMP, SMA
            $table->foreignId('province_id')->constrained()->restrictOnDelete();
            $table->foreignId('regency_id')->constrained()->restrictOnDelete();
            $table->foreignId('district_id')->constrained()->restrictOnDelete();
            $table->text('address')->nullable();
            $table->string('principal_name')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('form_a1_status', 30)->default('draf'); // draf, lengkap, terverifikasi
            $table->boolean('muslim_only_eligible')->default(false);
            $table->boolean('e2_blocked')->default(false);
            $table->text('e2_block_reason')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['level', 'e2_blocked']);
            $table->index(['province_id', 'regency_id', 'district_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schools');
    }
};
