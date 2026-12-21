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
            'bucket' => 'required|in:restricted_aid,zakat,donasi_umum',
            'student_ids' => 'required|array|min:1',
            'student_ids.*' => 'integer|exists:students,id',
        ]);

        $donation = Donation::findOrFail($validated['donation_id']);
        $school = School::findOrFail($validated['school_id']);

        $service->allocate($donation, $school, $validated['student_ids'], $validated['bucket']);

        return redirect()->route('staff.allocations.index')->with('success', 'Alokasi berhasil disimpan.');
    }

    public function createMemo(Allocation $allocation, AllocationService $service)
    {
        $service->createMemo($allocation);

        return redirect()->route('staff.allocations.index')->with('success', 'Memo Ketua berhasil dibuat.');
    }

    public function approveMemo(Memo $memo, AllocationService $service)
    {
        $service->approveMemo($memo);

        return redirect()->route('staff.allocations.index')->with('success', 'Memo disetujui. Alokasi dikunci dan FPD siap cair dibuat.');
    }

    public function downloadMkd(Allocation $allocation)
    {
        $allocation->load(['donation.donor', 'school', 'students']);
        return Pdf::loadView('pdf.mkd', compact('allocation'))->setPaper('a4', 'portrait')->download("MKD-{$allocation->id}.pdf");
    }

    public function downloadE2(Allocation $allocation)
    {
        $allocation->load(['donation.donor', 'school', 'students']);
        return Pdf::loadView('pdf.e2', compact('allocation'))->setPaper('a4', 'landscape')->download("E2-{$allocation->id}.pdf");
    }
}
