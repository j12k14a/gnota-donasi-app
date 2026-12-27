<?php

namespace Tests\Feature;

use App\Models\District;
use App\Models\Donor;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use App\Services\AllocationService;
use App\Services\ClassPromotionService;
use App\Services\DonationService;
use App\Services\E2Service;
use App\Services\HistoryService;
use App\Services\LiaaService;
use App\Services\PublicVerificationService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase7EndToEndFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function userWith2FA(string $email): User
    {
        $user = User::where('email', $email)->firstOrFail();
        $user->forceFill([
            'two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'),
            'two_factor_confirmed_at' => now(),
        ])->save();

        return $user;
    }

    public function test_full_10_stage_sop_end_to_end(): void
    {
        $keuangan = $this->userWith2FA('keuangan@gnota.example');
        $ketua = $this->userWith2FA('ketua@gnota.example');
        $program = $this->userWith2FA('program@gnota.example');

        // 1. Fundraising creates OTA
        $donor = Donor::create([
            'code' => 'OTA-E2E-001',
            'category' => 'Perorangan',
            'name' => 'Rina Kartika',
            'email' => 'rina@example.com',
        ]);

        // 2. Donation created & verified by Keuangan -> UTK & Kuitansi issued
        $donationService = app(DonationService::class);
        $donation = $donationService->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 2]],
        ]);
        $this->actingAs($keuangan);
        $verified = $donationService->verifyDonation($donation, 'MUTASI-E2E');
        $this->assertSame('terverifikasi', $verified->status);
        $this->assertCount(2, $verified->documents);

        // 3. School & students (Form A & A-1)
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();
        $district = District::where('regency_id', $regency->id)->firstOrFail();
        $school = School::create([
            'npsn' => '20700001',
            'academic_year' => '2026/2027',
            'name' => 'SDN Satu Demi Satu',
            'level' => 'SD',
            'province_id' => $province->id,
            'regency_id' => $regency->id,
            'district_id' => $district->id,
        ]);
        $s1 = Student::create([
            'school_id' => $school->id, 'academic_year' => '2026/2027',
            'nisn' => '7700000001', 'name' => 'Siswa Kelas 5', 'grade' => 5, 'gender' => 'L', 'religion' => 'Islam',
        ]);
        $s2 = Student::create([
            'school_id' => $school->id, 'academic_year' => '2026/2027',
            'nisn' => '7700000002', 'name' => 'Siswa Kelas 6', 'grade' => 6, 'gender' => 'P', 'religion' => 'Islam',
        ]);

        // 4. Allocation
        $allocationService = app(AllocationService::class);
        $allocation = $allocationService->allocate($verified, $school, [$s1->id, $s2->id]);
        $this->assertSame(500000, $allocation->total_amount);

        // 5. Memo Ketua created & approved -> locks allocation + creates FPD
        $memo = $allocationService->createMemo($allocation);
        $bendahara = \App\Models\User::where('email', 'bendahara@gnota.example')->firstOrFail();
        $allocationService->approveMemo($memo, $ketua);
        $approvedMemo = $allocationService->approveMemo($memo, $bendahara);
        $this->assertSame('terkunci', $allocation->fresh()->status);
        $this->assertNotNull($approvedMemo->fpd);

        // 6. Form E-2 PDF downloadable
        $this->actingAs($program)->get("/staff/alokasi/{$allocation->id}/e2")->assertOk();

        // 7. Form E-2 returned
        app(E2Service::class)->markReturned(app(E2Service::class)->attachAllocation($allocation), ['notes' => 'Sah dan lengkap']);

        // 8. LIAA unlocked & publicly verifiable
        $liaa = app(LiaaService::class)->generate($allocation);
        $verify = app(PublicVerificationService::class)->verify('LIAA', $liaa->document->document_number);
        $this->assertNotNull($verify);
        $this->assertSame('R**a K****a', $verify['masked_name']);

        // 9. History generated & locked -> public /penyaluran loads OK
        $historyService = app(HistoryService::class);
        $historyService->generate('2026/2027', 1);
        $historyService->lock('2026/2027', 1);
        $this->get('/penyaluran')->assertOk();

        // 10. Annual Class Promotion
        $promo = app(ClassPromotionService::class)->execute('2026/2027');
        $this->assertSame(1, $promo->promoted_count);
        $this->assertSame(1, $promo->graduated_count);
        $this->assertSame(6, $s1->fresh()->grade);
        $this->assertSame('bebas', $s1->fresh()->status);
        $this->assertSame('lulus', $s2->fresh()->status);
    }
}
