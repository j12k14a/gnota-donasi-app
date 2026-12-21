<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Setting;
use App\Services\ImportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SchoolController extends Controller
{
    public function index()
    {
        $schools = School::with(['province:id,name', 'regency:id,name', 'district:id,name'])
            ->withCount('students')
            ->latest('id')
            ->paginate(20);

        return Inertia::render('Staff/Schools/Index', [
            'schools' => $schools,
            'provinces' => Province::orderBy('name')->get(['id', 'name', 'is_3t']),
            'regencies' => Regency::orderBy('name')->get(['id', 'province_id', 'name', 'is_3t']),
            'districts' => District::orderBy('name')->get(['id', 'regency_id', 'name', 'is_3t']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'npsn' => 'required|string|max:20|unique:schools,npsn',
            'name' => 'required|string|max:180',
            'level' => 'required|in:SD,SMP,SMA',
            'province_id' => 'required|exists:provinces,id',
            'regency_id' => 'required|exists:regencies,id',
            'district_id' => 'required|exists:districts,id',
            'address' => 'nullable|string|max:500',
            'principal_name' => 'nullable|string|max:150',
            'phone' => 'nullable|string|max:30',
            'muslim_only_eligible' => 'boolean',
        ]);

        $school = School::create(array_merge($validated, [
            'academic_year' => Setting::getValue('active_academic_year', '2026/2027'),
            'form_a1_status' => 'draf',
            'created_by' => Auth::id(),
        ]));

        return redirect()->route('staff.schools.show', $school)->with('success', 'Sekolah berhasil ditambahkan.');
    }

    public function show(School $school)
    {
        $school->load(['province:id,name', 'regency:id,name', 'district:id,name']);
        $students = $school->students()->orderBy('grade')->orderBy('name')->get();

        return Inertia::render('Staff/Schools/Show', [
            'school' => $school,
            'students' => $students,
            'importReport' => session('importReport'),
        ]);
    }

    public function importStudents(Request $request, School $school, ImportService $importService)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:4096',
        ]);

        $rows = $importService->parseCsvFile($request->file('file')->getRealPath());
        $report = $importService->importStudentsForSchool($school, $rows);

        return redirect()->route('staff.schools.show', $school)
            ->with('success', "Impor selesai: {$report['imported']} masuk, {$report['rejected']} ditolak.")
            ->with('importReport', $report);
    }
}
