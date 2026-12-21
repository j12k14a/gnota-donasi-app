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
    public function ensureRecord(Allocation $allocation): E2Return
    {
        $days = (int) Setting::getValue('e2_return_deadline_days', 30);

        return E2Return::firstOrCreate(
            ['allocation_id' => $allocation->id],
            [
                'school_id' => $allocation->school_id,
                'status' => 'menunggu',
                'due_date' => now()->addDays($days)->toDateString(),
            ]
        );
    }

    public function markReturned(Allocation $allocation, array $evidence): E2Return
    {
        return DB::transaction(function () use ($allocation, $evidence) {
            $e2 = $this->ensureRecord($allocation);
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

            return $e2->fresh(['school', 'allocation']);
        });
    }

    public function markNotReturned(Allocation $allocation, string $reason): E2Return
    {
        return DB::transaction(function () use ($allocation, $reason) {
            $e2 = $this->ensureRecord($allocation);
            $e2->update([
                'status' => 'tidak_kembali',
                'notes' => $reason,
                'verified_by' => Auth::id(),
                'verified_at' => now(),
            ]);

            // Rule 7: automatically block school for next year
            $school = $allocation->school;
            $school->update([
                'e2_blocked' => true,
                'e2_block_reason' => $reason,
            ]);

            return $e2->fresh(['school', 'allocation']);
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
