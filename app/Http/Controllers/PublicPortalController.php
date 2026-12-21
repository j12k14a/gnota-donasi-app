<?php

namespace App\Http\Controllers;

use App\Models\AssistanceHistory;
use App\Models\Province;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicPortalController extends Controller
{
    public function accountability()
    {
        return Inertia::render('Public/Accountability');
    }

    public function history(Request $request)
    {
        $academicYear = (string) $request->query('academic_year', '');
        $level = (string) $request->query('level', '');
        $provinceId = (string) $request->query('province_id', '');

        $histories = AssistanceHistory::with('province:id,name')
            ->where('is_locked', true)
            ->when($academicYear !== '', fn ($q) => $q->where('academic_year', $academicYear))
            ->when($level !== '', fn ($q) => $q->where('level', $level))
            ->when($provinceId !== '', fn ($q) => $q->where('province_id', $provinceId))
            ->orderByDesc('academic_year')
            ->orderBy('stage')
            ->get();

        return Inertia::render('Public/History', [
            'histories' => $histories,
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
            'summary' => [
                'schools' => (int) $histories->sum('school_count'),
                'students' => (int) $histories->sum('student_count'),
                'amount' => (int) $histories->sum('total_amount'),
            ],
            'filters' => [
                'academic_year' => $academicYear,
                'level' => $level,
                'province_id' => $provinceId,
            ],
        ]);
    }
}
