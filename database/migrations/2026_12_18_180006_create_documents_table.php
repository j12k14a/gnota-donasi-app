<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('doc_type', 20); // UTK, KUITANSI, LIAA, MEMO, MKD, E2
            $table->string('document_number', 100)->unique();
            $table->string('verify_code', 32)->unique();
            $table->unsignedInteger('version')->default(1);
            $table->string('documentable_type')->nullable();
            $table->unsignedBigInteger('documentable_id')->nullable();
            $table->string('academic_year', 20)->nullable();
            $table->string('recipient_name')->nullable();
            $table->unsignedBigInteger('amount')->default(0);
            $table->date('issued_date');
            $table->string('pdf_path')->nullable();
            $table->json('metadata')->nullable();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['doc_type', 'issued_date']);
            $table->index(['documentable_type', 'documentable_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
