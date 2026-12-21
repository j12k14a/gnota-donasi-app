<?php

namespace App\Http\Controllers;

use App\Models\Donor;
use App\Models\PackageRate;
use App\Models\Setting;
use App\Services\DonationService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PublicDonationController extends Controller
{
    public function create(Request $request)
    {
        $academicYear = Setting::getValue('active_academic_year', '2026/2027');
        $rates = PackageRate::where('academic_year', $academicYear)
            ->orderByRaw("CASE level WHEN 'SD' THEN 1 WHEN 'SMP' THEN 2 WHEN 'SMA' THEN 3 ELSE 4 END")
            ->get();

        return Inertia::render('Public/Donate', [
            'rates' => $rates,
            'initialLevel' => in_array($request->query('level'), ['SD', 'SMP', 'SMA'], true) ? $request->query('level') : 'SD',
            'initialCount' => max(1, (int) $request->query('count', 1)),
            'bankInfo' => [
                'bank_name' => Setting::getValue('bank_name'),
                'account_number' => Setting::getValue('bank_account_number'),
                'account_name' => Setting::getValue('bank_account_name'),
            ],
        ]);
    }

    public function store(Request $request, DonationService $service)
    {
        $validated = $request->validate([
            'category' => 'required|in:Perorangan,Perusahaan,Badan/Organisasi',
            'name' => 'required|string|max:150',
            'email' => 'required|email|max:150',
            'whatsapp' => 'required|string|max:30',
            'address' => 'nullable|string|max:500',
            'level' => 'required|in:SD,SMP,SMA',
            'child_count' => 'required|integer|min:1|max:500',
            'proof' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:4096',
            'notes' => 'nullable|string|max:500',
        ]);

        $donor = Donor::create([
            'code' => 'OTA-' . now()->year . '-' . strtoupper(Str::random(5)),
            'category' => $validated['category'],
            'name' => $validated['name'],
            'email' => $validated['email'],
            'whatsapp' => $validated['whatsapp'],
            'address' => $validated['address'] ?? null,
        ]);

        $proofPath = null;
        if ($request->hasFile('proof')) {
            $proofPath = $request->file('proof')->store('proofs', 'local');
        }

        $donation = $service->createDonation([
            'donor_id' => $donor->id,
            'received_date' => now()->toDateString(),
            'packages' => [
                ['level' => $validated['level'], 'child_count' => (int) $validated['child_count']],
            ],
            'proof_path' => $proofPath,
            'notes' => $validated['notes'] ?? null,
        ]);

        return redirect()->route('public.donate')
            ->with('success', "Terima kasih! Donasi Anda (#{$donation->id}) tercatat dengan status menunggu verifikasi Keuangan.");
    }
}
