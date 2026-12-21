<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_id')->constrained()->restrictOnDelete();
            $table->foreignId('school_id')->constrained()->restrictOnDelete();
            $table->string('academic_year', 20);
            $table->unsignedTinyInteger('stage')->default(1);
            $table->string('bucket', 30)->default('restricted_aid'); // restricted_aid, zakat, donasi_umum
            $table->string('level', 10); // SD, SMP, SMA
            $table->unsignedInteger('child_count');
            $table->unsignedBigInteger('net_aid_total');
            $table->unsignedBigInteger('ops_fee_total')->default(0);
            $table->unsignedBigInteger('total_amount');
            $table->string('status', 30)->default('draf'); // draf, terkunci, dibatalkan
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['donation_id', 'status']);
            $table->index(['school_id', 'academic_year']);
        });

        Schema::create('allocation_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('allocation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->restrictOnDelete();
            $table->string('academic_year', 20);
            $table->string('status', 20)->default('aktif'); // aktif, dibatalkan
            $table->timestamps();

            $table->unique(['student_id', 'academic_year']);
        });

        Schema::create('memos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('allocation_id')->constrained()->restrictOnDelete();
            $table->string('academic_year', 20);
            $table->unsignedTinyInteger('stage')->default(1);
            $table->string('memo_number', 100)->unique();
            $table->string('status', 30)->default('menunggu_persetujuan'); // menunggu_persetujuan, disetujui
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('fpds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('memo_id')->constrained()->restrictOnDelete();
            $table->string('fpd_number', 100)->unique();
            $table->unsignedBigInteger('amount');
            $table->string('status', 30)->default('draf'); // draf, diajukan, siap_cair, dicairkan
            $table->timestamp('disbursed_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fpds');
        Schema::dropIfExists('memos');
        Schema::dropIfExists('allocation_students');
        Schema::dropIfExists('allocations');
    }
};
