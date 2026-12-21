<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Donation;
use App\Models\Donor;
use App\Models\PackageRate;
use App\Models\Setting;
use App\Services\DonationService;
use App\Support\FormatHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DonationController extends Controller
{
    public function index()
    {
        $academicYear = Setting::getValue('active_academic_year', '2026/2027');

        $donations = Donation::with(['donor', 'items', 'documents'])
            ->latest('id')
            ->paginate(20);

        $donations->getCollection()->transform(function (Donation $d) {
            $d->terbilang = FormatHelper::terbilangRupiah($d->total_amount);
            return $d;
        });

        return Inertia::render('Staff/Donations/Index', [
            'donations' => $donations,
            'donors' => Donor::orderBy('name')->get(['id', 'code', 'name', 'category']),
            'rates' => PackageRate::where('academic_year', $academicYear)->get(),
        ]);
    }

    public function store(Request $request, DonationService $service)
    {
        $validated = $request->validate([
            'donor_id' => 'required|exists:donors,id',
            'received_date' => 'required|date',
            'verification_reference' => 'nullable|string|max:100',
            'sd_count' => 'nullable|integer|min:0|max:1000',
            'smp_count' => 'nullable|integer|min:0|max:1000',
            'sma_count' => 'nullable|integer|min:0|max:1000',
            'donasi_umum_amount' => 'nullable|integer|min:0',
            'zakat_amount' => 'nullable|integer|min:0',
            'sisa_ops_amount' => 'nullable|integer|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $packages = [];
        foreach (['SD' => 'sd_count', 'SMP' => 'smp_count', 'SMA' => 'sma_count'] as $level => $field) {
            $count = (int) ($validated[$field] ?? 0);
            if ($count > 0) {
                $packages[] = ['level' => $level, 'child_count' => $count];
            }
        }

        $service->createDonation([
            'donor_id' => $validated['donor_id'],
            'received_date' => $validated['received_date'],
            'verification_reference' => $validated['verification_reference'] ?? null,
            'packages' => $packages,
            'donasi_umum_amount' => (int) ($validated['donasi_umum_amount'] ?? 0),
            'zakat_amount' => (int) ($validated['zakat_amount'] ?? 0),
            'sisa_ops_amount' => (int) ($validated['sisa_ops_amount'] ?? 0),
            'notes' => $validated['notes'] ?? null,
        ]);

        return redirect()->route('staff.donations.index')->with('success', 'Donasi berhasil dicatat (menunggu verifikasi Keuangan).');
    }

    public function verify(Request $request, Donation $donation, DonationService $service)
    {
        $validated = $request->validate([
            'verification_reference' => 'nullable|string|max:100',
        ]);

        $service->verifyDonation($donation, $validated['verification_reference'] ?? null);

        return redirect()->route('staff.donations.index')->with('success', 'Donasi terverifikasi. UTK dan Kuitansi telah diterbitkan.');
    }

    public function cancel(Request $request, Donation $donation, DonationService $service)
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:300',
        ]);

        $service->cancelDonation($donation, $validated['reason']);

        return redirect()->route('staff.donations.index')->with('success', 'Donasi dibatalkan dengan entri pembalik di buku besar.');
    }

    public function downloadDocument(Document $document)
    {
        if (! $document->pdf_path || ! Storage::disk('local')->exists($document->pdf_path)) {
            abort(404, 'Berkas PDF belum tersedia.');
        }

        return Storage::disk('local')->download($document->pdf_path, str_replace('/', '-', $document->document_number) . '.pdf');
    }
}
