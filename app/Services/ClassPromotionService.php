<?php

namespace App\Services;

use App\Models\AssistanceHistory;
use App\Models\ClassPromotion;
use App\Models\Student;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use LogicException;

class ClassPromotionService
{
    public function preview(string $academicYear): array
    {
        $students = Student::with('school:id,level')
            ->where('academic_year', $academicYear)
            ->whereIn('status', ['bebas', 'dialokasikan'])
            ->get();

        $promoted = 0;
        $graduated = 0;

        foreach ($students as $s) {
            $maxGrade = $s->school->level === 'SD' ? 6 : 3;
            if ($s->grade >= $maxGrade) {
                $graduated++;
            } else {
                $promoted++;
            }
        }

        return [
            'academic_year' => $academicYear,
            'promoted_count' => $promoted,
            'graduated_count' => $graduated,
            'total_count' => $students->count(),
            'history_locked' => AssistanceHistory::where('academic_year', $academicYear)->where('is_locked', true)->exists(),
        ];
    }

    public function execute(string $academicYear): ClassPromotion
    {
        // Rule 9: Class promotion requires locked history
        $historyLocked = AssistanceHistory::where('academic_year', $academicYear)
            ->where('is_locked', true)
            ->exists();

        if (! $historyLocked) {
            throw new LogicException("Naik kelas hanya dapat dijalankan setelah History TA {$academicYear} dikunci.");
        }

        return DB::transaction(function () use ($academicYear) {
            $students = Student::with('school:id,level')
                ->where('academic_year', $academicYear)
                ->whereIn('status', ['bebas', 'dialokasikan'])
                ->lockForUpdate()
                ->get();

            $snapshot = [];
            $promoted = 0;
            $graduated = 0;

            foreach ($students as $s) {
                $snapshot[] = [
                    'id' => $s->id,
                    'grade' => $s->grade,
                    'status' => $s->status,
                ];

                $maxGrade = $s->school->level === 'SD' ? 6 : 3;
                if ($s->grade >= $maxGrade) {
                    $s->update(['status' => 'lulus']);
                    $graduated++;
                } else {
                    $s->update([
                        'grade' => $s->grade + 1,
                        'status' => 'bebas',
                    ]);
                    $promoted++;
                }
            }

            return ClassPromotion::create([
                'academic_year' => $academicYear,
                'promoted_count' => $promoted,
                'graduated_count' => $graduated,
                'status' => 'applied',
                'snapshot' => $snapshot,
                'executed_by' => Auth::id(),
                'executed_at' => now(),
            ]);
        });
    }

    public function rollback(ClassPromotion $promotion): ClassPromotion
    {
        if ($promotion->status === 'rolled_back') {
            return $promotion;
        }

        return DB::transaction(function () use ($promotion) {
            foreach ($promotion->snapshot as $row) {
                Student::where('id', $row['id'])->update([
                    'grade' => $row['grade'],
                    'status' => $row['status'],
                ]);
            }

            $promotion->update(['status' => 'rolled_back']);

            return $promotion->fresh();
        });
    }
}
