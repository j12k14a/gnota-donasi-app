<?php

namespace App\Services;

use App\Models\Allocation;
use App\Models\AssistanceHistory;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use LogicException;

class HistoryService
{
    public function generate(string $academicYear, int $stage = 1): int
    {
        $alreadyLocked = AssistanceHistory::where('academic_year', $academicYear)
            ->where('stage', $stage)
            ->where('is_locked', true)
            ->exists();

        if ($alreadyLocked) {
            throw new LogicException("History TA {$academicYear} Tahap {$stage} sudah dikunci.");
        }

        $allocations = Allocation::with('school:id,province_id,level')
            ->where('academic_year', $academicYear)
            ->where('stage', $stage)
            ->whereIn('status', ['draf', 'terkunci'])
            ->get();

        $grouped = [];
        foreach ($allocations as $a) {
            $key = "{$a->school->province_id}|{$a->level}";
            if (! isset($grouped[$key])) {
                $grouped[$key] = [
                    'province_id' => $a->school->province_id,
                    'level' => $a->level,
                    'schools' => [],
                    'student_count' => 0,
                    'total_amount' => 0,
                ];
            }
            $grouped[$key]['schools'][$a->school_id] = true;
            $grouped[$key]['student_count'] += $a->child_count;
            $grouped[$key]['total_amount'] += $a->total_amount;
        }

        return DB::transaction(function () use ($academicYear, $stage, $grouped) {
            $count = 0;
            foreach ($grouped as $g) {
                AssistanceHistory::updateOrCreate(
                    [
                        'academic_year' => $academicYear,
                        'stage' => $stage,
                        'province_id' => $g['province_id'],
                        'level' => $g['level'],
                    ],
                    [
                        'school_count' => count($g['schools']),
                        'student_count' => $g['student_count'],
                        'total_amount' => $g['total_amount'],
                        'is_locked' => false,
                    ]
                );
                $count++;
            }

            return $count;
        });
    }

    public function lock(string $academicYear, int $stage = 1): int
    {
        return AssistanceHistory::where('academic_year', $academicYear)
            ->where('stage', $stage)
            ->update([
                'is_locked' => true,
                'locked_by' => Auth::id(),
                'locked_at' => now(),
            ]);
    }
}
