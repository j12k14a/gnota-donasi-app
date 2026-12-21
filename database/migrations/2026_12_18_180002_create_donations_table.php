<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donor_id')->constrained()->restrictOnDelete();
            $table->string('academic_year', 20);
            $table->date('received_date');
            $table->unsignedBigInteger('total_amount'); // bigint rupiah
            $table->string('status', 30)->default('menunggu_verifikasi'); // menunggu_verifikasi, terverifikasi, dibatalkan
            $table->string('verification_reference')->nullable();
            $table->text('notes')->nullable();
            $table->string('proof_path')->nullable(); // private storage path
            $table->text('cancel_reason')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'academic_year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donations');
    }
};
