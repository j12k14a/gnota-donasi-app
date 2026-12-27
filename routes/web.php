<?php

use App\Http\Controllers\PublicDonationController;
use App\Http\Controllers\PublicPortalController;
use App\Http\Controllers\PublicVerifyController;
use App\Http\Controllers\Staff\AllocationController;
use App\Http\Controllers\Staff\DonationController;
use App\Http\Controllers\Staff\E2AndLiaaController;
use App\Http\Controllers\Staff\HistoryAndPromotionController;
use App\Http\Controllers\Staff\DonorController;
use App\Http\Controllers\Staff\SchoolController;
use App\Http\Controllers\Staff\StaffAccountController;
use App\Http\Controllers\Staff\StudentController;
use App\Models\AuditLog;
use App\Models\PackageRate;
use App\Models\Province;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public Portal
Route::get('/', function () {
    $rates = PackageRate::orderByRaw("CASE level WHEN 'SD' THEN 1 WHEN 'SMP' THEN 2 WHEN 'SMA' THEN 3 ELSE 4 END")->get();
    $lockedHistories = \App\Models\AssistanceHistory::where('is_locked', true);

    return Inertia::render('Public/Home', [
        'rates' => $rates,
        'impact' => [
            'students' => (int) (clone $lockedHistories)->sum('student_count'),
            'schools' => (int) (clone $lockedHistories)->sum('school_count'),
            'provinces' => (int) (clone $lockedHistories)->distinct('province_id')->count('province_id'),
        ],
    ]);
})->name('home');

Route::get('/donasi', [PublicDonationController::class, 'create'])->name('public.donate');
Route::post('/donasi', [PublicDonationController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('public.donate.store');

Route::get('/cek-dokumen', [PublicVerifyController::class, 'index'])
    ->middleware('throttle:30,1')
    ->name('public.verify');

Route::get('/akuntabilitas', [PublicPortalController::class, 'accountability'])->name('public.accountability');
Route::get('/penyaluran', [PublicPortalController::class, 'history'])->name('public.history');

// Staff Routes (authenticated + mandatory 2FA)
Route::middleware(['auth', '2fa.required'])->prefix('staff')->name('staff.')->group(function () {
    Route::get('/', function () {
        return Inertia::render('Staff/Dashboard', [
            'stats' => [
                'provinces' => Province::count(),
                'rates' => PackageRate::count(),
                'users' => User::count(),
                'auditLogs' => AuditLog::count(),
            ],
            'queue' => [
                'donationsPending' => \App\Models\Donation::where('status', 'menunggu_verifikasi')->count(),
                'allocationsDraft' => \App\Models\Allocation::where('status', 'draf')->count(),
                'memosWaiting' => \App\Models\Memo::where('status', 'menunggu_persetujuan')->count(),
                'fpdActive' => \App\Models\Fpd::whereIn('status', ['draf', 'diajukan', 'siap_cair'])->count(),
                'e2Waiting' => \App\Models\E2Return::where('status', 'menunggu')->count(),
                'e2Overdue' => \App\Models\E2Return::where('status', 'menunggu')->whereDate('due_date', '<', now())->count(),
                'schoolsBlocked' => \App\Models\School::where('e2_blocked', true)->count(),
            ],
        ]);
    })->name('dashboard');

    Route::get('/security/two-factor', function (Request $request) {
        $user = $request->user();

        return Inertia::render('Staff/Security/TwoFactor', [
            'enabled' => $user->two_factor_confirmed_at !== null,
            'qrCodeSvg' => $user->two_factor_secret && $user->two_factor_confirmed_at === null
                ? $user->twoFactorQrCodeSvg()
                : null,
        ]);
    })->name('security.two-factor');

    Route::get('/security/password', fn () => Inertia::render('Staff/Security/Password'))->name('security.password');

    // Kelola akun staf
    Route::middleware('role:Super Admin')->prefix('akun')->name('users.')->group(function () {
        Route::get('/', [StaffAccountController::class, 'index'])->name('index');
        Route::post('/', [StaffAccountController::class, 'store'])->name('store');
        Route::put('/{user}', [StaffAccountController::class, 'update'])->name('update');
        Route::post('/{user}/reset-sandi', [StaffAccountController::class, 'resetPassword'])->name('reset-password');
        Route::post('/{user}/reset-2fa', [StaffAccountController::class, 'resetTwoFactor'])->name('reset-2fa');
        Route::post('/{user}/status', [StaffAccountController::class, 'setStatus'])->name('status');
    });

    // OTA (Fundraising, Program, Super Admin)
    Route::middleware('role:Super Admin|Fundraising|Program')->group(function () {
        Route::get('/ota', [DonorController::class, 'index'])->name('ota.index');
        Route::post('/ota', [DonorController::class, 'store'])->name('ota.store');
    });

    // Donasi
    Route::middleware('role:Super Admin|Fundraising|Program|Keuangan')->group(function () {
        Route::get('/donasi', [DonationController::class, 'index'])->name('donations.index');
        Route::post('/donasi', [DonationController::class, 'store'])->name('donations.store');
        Route::get('/dokumen', function (Request $request) {
            $type = strtoupper(trim((string) $request->query('type', '')));
            $documents = \App\Models\Document::when($type !== '', fn ($q) => $q->where('doc_type', $type))
                ->latest('id')
                ->paginate(20)
                ->withQueryString();

            return Inertia::render('Staff/Documents/Index', [
                'documents' => $documents,
                'filterType' => $type,
            ]);
        })->name('documents.index');
        Route::get('/dokumen/{document}/download', [DonationController::class, 'downloadDocument'])->name('documents.download');
    });

    Route::middleware('role:Super Admin|Keuangan')->group(function () {
        Route::post('/donasi/{donation}/verifikasi', [DonationController::class, 'verify'])->name('donations.verify');
        Route::post('/donasi/{donation}/batal', [DonationController::class, 'cancel'])->name('donations.cancel');
    });

    // Sekolah & Siswa (Form A dan A-1)
    Route::middleware('role:Super Admin|Pusat Data|Program|Fundraising')->group(function () {
        Route::get('/sekolah', [SchoolController::class, 'index'])->name('schools.index');
        Route::get('/sekolah/{school}', [SchoolController::class, 'show'])->name('schools.show');
    });

    Route::middleware('role:Super Admin|Pusat Data')->group(function () {
        Route::post('/sekolah', [SchoolController::class, 'store'])->name('schools.store');
        Route::post('/sekolah/{school}/siswa', [StudentController::class, 'store'])->name('schools.students.store');
        Route::post('/sekolah/{school}/siswa/import', [SchoolController::class, 'importStudents'])->name('schools.students.import');
    });

    // Alokasi & Dokumen Penyaluran
    Route::middleware('role:Super Admin|Fundraising|Program|Ketua|Bendahara|Keuangan')->group(function () {
        Route::get('/alokasi', [AllocationController::class, 'index'])->name('allocations.index');
        Route::get('/alokasi/{allocation}/mkd', [AllocationController::class, 'downloadMkd'])->name('allocations.mkd');
        Route::get('/alokasi/{allocation}/e2', [AllocationController::class, 'downloadE2'])->name('allocations.e2');
    });

    Route::middleware('role:Super Admin|Fundraising|Program')->group(function () {
        Route::post('/alokasi', [AllocationController::class, 'store'])->name('allocations.store');
        Route::post('/alokasi/{allocation}/memo', [AllocationController::class, 'createMemo'])->name('allocations.memo');
    });

    Route::middleware('role:Super Admin|Fundraising|Program|Keuangan')->group(function () {
        Route::post('/memo/{memo}/ttd', [AllocationController::class, 'uploadSignedMemo'])->name('memo.signed');
        Route::post('/fpd/{fpd}/lanjut', [AllocationController::class, 'advanceFpd'])->name('fpd.advance');
    });

    Route::middleware('role:Ketua|Bendahara')->group(function () {
        Route::post('/memo/{memo}/setujui', [AllocationController::class, 'approveMemo'])->name('memo.approve');
    });

    // Pengembalian E-2 & LIAA
    Route::middleware('role:Super Admin|Pusat Data|Program|Fundraising')->group(function () {
        Route::get('/e2', [E2AndLiaaController::class, 'index'])->name('e2.index');
    });
    Route::middleware('role:Super Admin|Pusat Data')->group(function () {
        Route::post('/e2/{e2Return}/kembali', [E2AndLiaaController::class, 'markReturned'])->name('e2.return');
        Route::post('/e2/{e2Return}/tidak-kembali', [E2AndLiaaController::class, 'markNotReturned'])->name('e2.not-return');
    });
    Route::middleware('role:Super Admin|Fundraising|Program')->group(function () {
        Route::post('/e2/{allocation}/liaa', [E2AndLiaaController::class, 'generateLiaa'])->name('e2.liaa');
    });
    Route::middleware('role:Super Admin')->group(function () {
        Route::post('/sekolah/{school}/buka-blokir-e2', [E2AndLiaaController::class, 'overrideUnblock'])->name('e2.unblock');
    });

    // History & Naik Kelas
    Route::middleware('role:Super Admin|Pusat Data|Program|Fundraising')->group(function () {
        Route::get('/history', [HistoryAndPromotionController::class, 'historyIndex'])->name('history.index');
        Route::get('/naik-kelas', [HistoryAndPromotionController::class, 'promotionsIndex'])->name('promotions.index');
    });
    Route::middleware('role:Super Admin|Pusat Data')->group(function () {
        Route::post('/history/generate', [HistoryAndPromotionController::class, 'generateHistory'])->name('history.generate');
        Route::post('/history/lock', [HistoryAndPromotionController::class, 'lockHistory'])->name('history.lock');
        Route::post('/naik-kelas/jalankan', [HistoryAndPromotionController::class, 'executePromotion'])->name('promotions.execute');
        Route::post('/naik-kelas/{promotion}/batalkan', [HistoryAndPromotionController::class, 'rollbackPromotion'])->name('promotions.rollback');
    });

    // Role-protected foundation endpoints (expanded in subsequent phases)
    Route::middleware('role:Super Admin')->get('/admin/settings', fn () => response()->json(['module' => 'settings']))->name('admin.settings');
    Route::middleware('role:Super Admin|Keuangan')->get('/finance/check', fn () => response()->json(['module' => 'finance']))->name('finance.check');
    Route::middleware('role:Super Admin|Ketua|Bendahara')->get('/ketua/memos', fn () => response()->json(['module' => 'memos']))->name('ketua.memos');
    Route::middleware('role:Super Admin|Pusat Data')->get('/data/regions', fn () => response()->json(['module' => 'regions']))->name('data.regions');
    Route::middleware('role:Super Admin|Fundraising|Program')->get('/ops/allocations', fn () => response()->json(['module' => 'allocations']))->name('ops.allocations');
});
