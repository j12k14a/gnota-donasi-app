<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Donor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;

class DonorController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        $donors = Donor::withCount('donations')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%"))
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Staff/Donors/Index', [
            'donors' => $donors,
            'search' => $search,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category' => 'required|in:Perorangan,Perusahaan,Badan/Organisasi',
            'name' => 'required|string|max:150',
            'email' => 'nullable|email|max:150',
            'whatsapp' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:500',
            'notes' => 'nullable|string|max:500',
        ]);

        Donor::create(array_merge($validated, [
            'code' => 'OTA-' . now()->year . '-' . strtoupper(Str::random(5)),
            'created_by' => Auth::id(),
        ]));

        return redirect()->route('staff.ota.index')->with('success', 'Data OTA berhasil ditambahkan.');
    }
}
