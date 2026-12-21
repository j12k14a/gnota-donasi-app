<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assistance_histories', function (Blueprint $table) {
            $table->id();
            $table->string('academic_year', 20);
            $table->unsignedTinyInteger('stage')->default(1);
            $table->foreignId('province_id')->constrained()->restrictOnDelete();
            $table->string('level', 10); // SD, SMP, SMA
            $table->unsignedInteger('school_count')->default(0);
            $table->unsignedInteger('student_count')->default(0);
            $table->unsignedBigInteger('total_amount')->default(0);
            $table->boolean('is_locked')->default(false);
            $table->foreignId('locked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('locked_at')->nullable();
            $table->timestamps();

            $table->unique(['academic_year', 'stage', 'province_id', 'level'], 'history_unique_agg');
        });

        Schema::create('class_promotions', function (Blueprint $table) {
            $table->id();
            $table->string('academic_year', 20);
            $table->unsignedInteger('promoted_count')->default(0);
            $table->unsignedInteger('graduated_count')->default(0);
            $table->string('status', 20)->default('applied'); // applied, rolled_back
            $table->json('snapshot'); // [{id, grade, status}]
            $table->foreignId('executed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('executed_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_promotions');
        Schema::dropIfExists('assistance_histories');
    }
};
