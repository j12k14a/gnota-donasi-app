<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Form E-2 dulu dicatat per alokasi. Sesuai dokumen asli GNOTA, satu Form E-2
 * berlaku untuk satu sekolah pada satu tahun ajaran dan satu tahap, dan bisa
 * memuat anak dari beberapa alokasi (beberapa OTA).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('e2_returns', function (Blueprint $table) {
            $table->string('academic_year', 20)->nullable();
            $table->unsignedTinyInteger('stage')->default(1);
        });

        Schema::table('allocations', function (Blueprint $table) {
            $table->foreignId('e2_return_id')->nullable()->constrained('e2_returns')->nullOnDelete();
        });

        $groups = DB::table('e2_returns')
            ->join('allocations', 'allocations.id', '=', 'e2_returns.allocation_id')
            ->orderBy('e2_returns.id')
            ->get(['e2_returns.*', 'allocations.academic_year as alloc_year', 'allocations.stage as alloc_stage'])
            ->groupBy(fn ($r) => "{$r->school_id}|{$r->alloc_year}|{$r->alloc_stage}");

        foreach ($groups as $rows) {
            // Status gabungan memakai yang paling belum selesai, supaya LIAA tidak terbuka terlalu cepat.
            $status = collect(['tidak_kembali', 'menunggu', 'kembali'])->first(fn ($s) => $rows->contains('status', $s));
            $keep = $rows->firstWhere('status', $status);
            $others = $rows->where('id', '!=', $keep->id);

            // Jejak bukti dari baris yang digabung disimpan di catatan.
            $notes = collect([$keep->notes]);
            foreach ($others as $o) {
                $files = collect([$o->e2_file_path, $o->photo_path, $o->receipt_path])->filter()->implode(', ');
                $notes->push(trim("Gabungan alokasi #{$o->allocation_id} ({$o->status}): {$o->notes}".($files ? " [bukti: {$files}]" : '')));
            }

            DB::table('allocations')->whereIn('id', $rows->pluck('allocation_id'))->update(['e2_return_id' => $keep->id]);
            DB::table('e2_returns')->where('id', $keep->id)->update([
                'academic_year' => $keep->alloc_year,
                'stage' => $keep->alloc_stage,
                'due_date' => $rows->max('due_date'),
                'notes' => $notes->filter()->implode("\n") ?: null,
            ]);
            DB::table('e2_returns')->whereIn('id', $others->pluck('id'))->delete();
        }

        Schema::table('e2_returns', function (Blueprint $table) {
            $table->dropForeign(['allocation_id']);
            $table->dropUnique(['allocation_id']);
            $table->dropColumn('allocation_id');
        });

        Schema::table('e2_returns', function (Blueprint $table) {
            $table->string('academic_year', 20)->nullable(false)->change();
            $table->unique(['school_id', 'academic_year', 'stage']);
        });
    }

    public function down(): void
    {
        Schema::table('e2_returns', function (Blueprint $table) {
            $table->dropUnique(['school_id', 'academic_year', 'stage']);
            $table->foreignId('allocation_id')->nullable()->constrained()->cascadeOnDelete();
        });

        // Kembalikan satu baris per alokasi, masing-masing dengan bukti yang sama.
        foreach (DB::table('e2_returns')->get() as $e2) {
            $ids = DB::table('allocations')->where('e2_return_id', $e2->id)->orderBy('id')->pluck('id');
            DB::table('allocations')->whereIn('id', $ids)->update(['e2_return_id' => null]);

            if ($ids->isEmpty()) {
                DB::table('e2_returns')->where('id', $e2->id)->delete();

                continue;
            }

            DB::table('e2_returns')->where('id', $e2->id)->update(['allocation_id' => $ids->shift()]);
            foreach ($ids as $id) {
                $copy = (array) $e2;
                unset($copy['id']);
                DB::table('e2_returns')->insert(['allocation_id' => $id] + $copy);
            }
        }

        Schema::table('allocations', fn (Blueprint $table) => $table->dropConstrainedForeignId('e2_return_id'));

        Schema::table('e2_returns', function (Blueprint $table) {
            $table->dropColumn(['academic_year', 'stage']);
            $table->unique('allocation_id');
        });
    }
};
