<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\Student;
use App\Services\ImportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StudentController extends Controller
{
    public function store(Request $request, School $school, ImportService $importService)
    {
        $maxGrade = $school->level === 'SD' ? 6 : 3;

        $validated = $request->validate([
            'nisn' => [
                'required',
                'string',
                'max:30',
                Rule::unique('students', 'nisn')->where('academic_year', $school->academic_year),
            ],
            'name' => 'required|string|max:150',
            'grade' => "required|integer|min:1|max:{$maxGrade}",
            'gender' => 'required|in:L,P',
            'birth_date' => 'nullable|date',
            'religion' => 'nullable|string|max:30',
            'father_name' => 'nullable|string|max:150',
            'father_job' => 'nullable|string|max:150',
            'mother_name' => 'nullable|string|max:150',
            'mother_job' => 'nullable|string|max:150',
            'is_pip_pkh' => 'boolean',
        ]);

        Student::create([
            'school_id' => $school->id,
            'academic_year' => $school->academic_year,
            'nisn' => trim($validated['nisn']),
            'name' => trim($validated['name']),
            'grade' => $validated['grade'],
            'gender' => $validated['gender'],
            'birth_date' => $validated['birth_date'] ?? null,
            'religion' => $validated['religion'] ?? null,
            'father_name' => $importService->normalizeParentText($validated['father_name'] ?? null),
            'father_job' => $importService->normalizeParentText($validated['father_job'] ?? null),
            'mother_name' => $importService->normalizeParentText($validated['mother_name'] ?? null),
            'mother_job' => $importService->normalizeParentText($validated['mother_job'] ?? null),
            'is_pip_pkh' => (bool) ($validated['is_pip_pkh'] ?? false),
            'status' => 'bebas',
            'created_by' => Auth::id(),
        ]);

        return redirect()->route('staff.schools.show', $school)->with('success', 'Data siswa berhasil ditambahkan.');
    }
}
