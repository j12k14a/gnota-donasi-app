<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('e2_returns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('allocation_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('school_id')->constrained()->restrictOnDelete();
            $table->string('status', 30)->default('menunggu'); // menunggu, kembali, tidak_kembali
            $table->date('due_date')->nullable();
            $table->date('received_date')->nullable();
            $table->string('e2_file_path')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('receipt_path')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'due_date']);
        });

        Schema::create('liaa_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('allocation_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('document_id')->constrained()->restrictOnDelete();
            $table->string('status', 30)->default('terbit'); // terbit, terkirim
            $table->timestamp('sent_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('liaa_reports');
        Schema::dropIfExists('e2_returns');
    }
};
