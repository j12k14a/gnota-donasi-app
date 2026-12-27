<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('memos', function (Blueprint $table) {
            $table->foreignId('ketua_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('ketua_approved_at')->nullable();
            $table->foreignId('bendahara_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('bendahara_approved_at')->nullable();
            $table->string('signed_pdf_path')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('memos', function (Blueprint $table) {
            $table->dropConstrainedForeignId('ketua_approved_by');
            $table->dropColumn('ketua_approved_at');
            $table->dropConstrainedForeignId('bendahara_approved_by');
            $table->dropColumn(['bendahara_approved_at', 'signed_pdf_path']);
        });
    }
};
