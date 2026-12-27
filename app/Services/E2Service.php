<?php

namespace App\Services;

use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\E2Return;
use App\Models\School;
use App\Models\Setting;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class E2Service
{
    /**
     * Masukkan alokasi ke Form E-2 milik sekolah + tahun ajaran + tahapnya.
     * Dipanggil saat dana dicairkan; batas kembali dihitung sejak pencairan terakhir.
     */
    public function attachAllocation(Allocation $allocation): E2Return
    {
        return DB::transaction(function () use ($allocation) {
            $days = (int) Setting::getValue('e2_return_deadline_days', 30);
            $dueDate = now()->addDays($days)->toDateString();

            $e2 = E2Return::firstOrCreate(
                [
                    'school_id' => $allocation->school_id,
                    'academic_year' => $allocation->academic_year,
                    'stage' => $allocation->stage,
                ],
                ['status' => 'menunggu', 'due_date' => $dueDate]
            );
            $e2 = E2Return::lockForUpdate()->findOrFail($e2->id);

            if ($allocation->e2_return_id === $e2->id) {
                return $e2;
            }

            $allocation->update(['e2_return_id' => $e2->id]);

            // Form yang sudah kembali belum memuat anak dari alokasi baru ini, jadi
            // dibuka lagi. LIAA yang sudah terbit tidak terpengaruh.
            if ($e2->status !== 'tidak_kembali') {
                $e2->update(['status' => 'menunggu', 'due_date' => $dueDate]);
            }

            return $e2;
        });
    }

    public function markReturned(E2Return $e2, array $evidence): E2Return
    {
        $e2->update([
            'status' => 'kembali',
            'received_date' => $evidence['received_date'] ?? now()->toDateString(),
            'e2_file_path' => $evidence['e2_file_path'] ?? $e2->e2_file_path,
            'photo_path' => $evidence['photo_path'] ?? $e2->photo_path,
            'receipt_path' => $evidence['receipt_path'] ?? $e2->receipt_path,
            'notes' => $evidence['notes'] ?? $e2->notes,
            'verified_by' => Auth::id(),
            'verified_at' => now(),
        ]);

        return $e2->fresh(['school', 'allocations']);
    }

    public function markNotReturned(E2Return $e2, string $reason): E2Return
    {
        return DB::transaction(function () use ($e2, $reason) {
            $e2->update([
                'status' => 'tidak_kembali',
                'notes' => $reason,
                'verified_by' => Auth::id(),
                'verified_at' => now(),
            ]);

            // Rule 7: automatically block school for next year
            $e2->school->update([
                'e2_blocked' => true,
                'e2_block_reason' => $reason,
            ]);

            return $e2->fresh(['school', 'allocations']);
        });
    }

    public function overrideUnblock(School $school, string $reason): School
    {
        $before = $school->only(['e2_blocked', 'e2_block_reason']);
        $school->update([
            'e2_blocked' => false,
            'e2_block_reason' => null,
        ]);

        AuditLog::record('e2_unblock_override', $school, $before, [
            'e2_blocked' => false,
            'reason' => $reason,
        ]);

        return $school->fresh();
    }
}
