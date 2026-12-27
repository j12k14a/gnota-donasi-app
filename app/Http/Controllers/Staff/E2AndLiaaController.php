<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Allocation;
use App\Models\E2Return;
use App\Models\School;
use App\Services\E2Service;
use App\Services\LiaaService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class E2AndLiaaController extends Controller
{
    public function index(Request $request)
    {
        $status = (string) $request->query('status', '');

        $returns = E2Return::with(['school:id,name,npsn,e2_blocked', 'allocations.donation.donor:id,name', 'allocations.liaaReport:id,allocation_id'])
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest('id')
            ->get();

        return Inertia::render('Staff/E2/Index', [
            'returns' => $returns,
            'filterStatus' => $status,
        ]);
    }

    public function markReturned(Request $request, E2Return $e2Return, E2Service $e2)
    {
        $validated = $request->validate([
            'received_date' => 'nullable|date',
            'notes' => 'nullable|string|max:500',
            'e2_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:4096',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png|max:4096',
            'receipt' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:4096',
        ]);

        $evidence = [
            'received_date' => $validated['received_date'] ?? now()->toDateString(),
            'notes' => $validated['notes'] ?? null,
        ];

        if ($request->hasFile('e2_file')) {
            $evidence['e2_file_path'] = $request->file('e2_file')->store('e2', 'local');
        }
        if ($request->hasFile('photo')) {
            $evidence['photo_path'] = $request->file('photo')->store('e2', 'local');
        }
        if ($request->hasFile('receipt')) {
            $evidence['receipt_path'] = $request->file('receipt')->store('e2', 'local');
        }

        $e2->markReturned($e2Return, $evidence);

        return redirect()->route('staff.e2.index')->with('success', 'Form E-2 ditandai kembali dan sah. LIAA untuk semua alokasi di sekolah dan tahap ini terbuka.');
    }

    public function markNotReturned(Request $request, E2Return $e2Return, E2Service $e2)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:300',
        ]);

        $e2->markNotReturned($e2Return, $validated['reason']);

        return redirect()->route('staff.e2.index')->with('warning', 'Form E-2 ditandai tidak kembali. Sekolah diblokir untuk tahun berikutnya.');
    }

    public function generateLiaa(Allocation $allocation, LiaaService $liaa)
    {
        $report = $liaa->generate($allocation);

        return redirect()->route('staff.e2.index')
            ->with('success', "LIAA terbit dengan nomor {$report->document->document_number}.");
    }

    public function overrideUnblock(Request $request, School $school, E2Service $e2)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:300',
        ]);

        $e2->overrideUnblock($school, $validated['reason']);

        return redirect()->route('staff.e2.index')->with('success', "Blokir E-2 untuk {$school->name} dibuka oleh Super Admin.");
    }
}
