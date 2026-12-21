<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->string('academic_year', 20);
            $table->string('nisn', 30);
            $table->string('name');
            $table->unsignedTinyInteger('grade'); // SD 1-6, SMP 1-3, SMA 1-3
            $table->string('gender', 1); // L, P
            $table->date('birth_date')->nullable();
            $table->string('religion', 30)->nullable();
            $table->string('father_name')->nullable();
            $table->string('father_job')->nullable();
            $table->string('mother_name')->nullable();
            $table->string('mother_job')->nullable();
            $table->boolean('is_pip_pkh')->default(false);
            $table->string('status', 30)->default('bebas'); // bebas, dialokasikan, lulus, tidak_aktif
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['nisn', 'academic_year']);
            $table->index(['school_id', 'grade', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
