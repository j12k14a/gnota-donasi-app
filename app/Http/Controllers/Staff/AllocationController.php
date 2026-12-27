<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Allocation;
use App\Models\Donation;
use App\Models\Memo;
use App\Models\School;
use App\Services\AllocationService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AllocationController extends Controller
{
    public function index()
    {
        return Inertia::render('Staff/Allocations/Index', [
            'allocations' => Allocation::with(['donation.donor', 'school', 'memo.fpd'])->latest('id')->get(),
            'donations' => Donation::with('donor')->where('status', 'terverifikasi')->latest('id')->get(),
            'schools' => School::with(['students' => fn ($q) => $q->where('status', 'bebas')->where('is_pip_pkh', false)])
                ->where('e2_blocked', false)
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(Request $request, AllocationService $service)
    {
        $validated = $request->validate([
            'donation_id' => 'required|exists:donations,id',
            'school_id' => 'required|exists:schools,id',
            'stage' => 'required|integer|between:1,3',
            'bucket' => 'required|in:restricted_aid,zakat,donasi_umum',
            'student_ids' => 'required|array|min:1',
            'student_ids.*' => 'integer|exists:students,id',
        ]);

        $donation = Donation::findOrFail($validated['donation_id']);
        $school = School::findOrFail($validated['school_id']);

        $service->allocate($donation, $school, $validated['student_ids'], $validated['bucket'], (int) $validated['stage']);

        return redirect()->route('staff.allocations.index')->with('success', 'Alokasi berhasil disimpan.');
    }

    public function createMemo(Allocation $allocation, AllocationService $service)
    {
        $service->createMemo($allocation);

        return redirect()->route('staff.allocations.index')->with('success', 'Memo Ketua berhasil dibuat.');
    }

    public function approveMemo(Memo $memo, AllocationService $service)
    {
        $memo = $service->approveMemo($memo, request()->user());

        $message = $memo->status === 'disetujui'
            ? 'Memo disetujui Ketua dan Bendahara. Alokasi dikunci dan draf FPD dibuat.'
            : 'Persetujuan Anda tercatat. Menunggu persetujuan pihak lainnya.';

        return redirect()->route('staff.allocations.index')->with('success', $message);
    }

    public function downloadMkd(Allocation $allocation)
    {
        $allocation->load(['donation.donor', 'school', 'students']);
        return Pdf::loadView('pdf.mkd', compact('allocation'))->setPaper('a4', 'portrait')->download("MKD-{$allocation->id}.pdf");
    }

    public function downloadE2(Allocation $allocation)
    {
        // Satu Form E-2 memuat semua anak di sekolah dan tahap yang sama, dari memo yang sudah disetujui.
        $allocations = Allocation::with(['donation.donor', 'students'])
            ->where('school_id', $allocation->school_id)
            ->where('academic_year', $allocation->academic_year)
            ->where('stage', $allocation->stage)
            ->where('status', 'terkunci')
            ->orderBy('id')
            ->get();

        if ($allocations->isEmpty()) {
            return back()->with('error', 'Form E-2 baru bisa dicetak setelah memo disetujui Ketua dan Bendahara.');
        }

        $school = $allocation->school->load(['province', 'regency', 'district']);
        $rows = $allocations
            ->flatMap(fn (Allocation $a) => $a->students->map(fn ($s) => ['student' => $s, 'donor' => $a->donation->donor->name]))
            ->sortBy(fn ($r) => sprintf('%02d %s', $r['student']->grade, $r['student']->name))
            ->values();

        return Pdf::loadView('pdf.e2', [
            'school' => $school,
            'academicYear' => $allocation->academic_year,
            'stage' => $allocation->stage,
            'rows' => $rows,
        ])->setPaper('a4', 'landscape')->download("E2-{$school->npsn}-tahap-{$allocation->stage}.pdf");
    }

    public function uploadSignedMemo(Memo $memo, AllocationService $service, \Illuminate\Http\Request $request)
    {
        $request->validate(['file' => ['required', 'file', 'mimes:pdf', 'max:4096']]);

        try {
            $service->attachSignedMemo($memo, $request->file('file'));
        } catch (\LogicException $e) {
            return back()->withErrors(['file' => $e->getMessage()]);
        }

        return back()->with('success', 'PDF memo bertanda tangan tersimpan.');
    }

    public function advanceFpd(\App\Models\Fpd $fpd, AllocationService $service)
    {
        try {
            $fpd = $service->advanceFpd($fpd);
        } catch (\LogicException $e) {
            return back()->withErrors(['fpd' => $e->getMessage()]);
        }

        return back()->with('success', "FPD {$fpd->fpd_number} kini berstatus {$fpd->status}.");
    }
}
