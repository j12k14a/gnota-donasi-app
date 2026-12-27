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
use App\Services\DonationService;
use App\Services\LedgerService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class Phase4AllocationAndDocsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function makeSchool(array $overrides = []): School
    {
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();
        $district = District::where('regency_id', $regency->id)->firstOrFail();

        return School::create(array_merge([
            'npsn' => '2020' . rand(1000, 9999),
            'academic_year' => '2026/2027',
            'name' => 'SDN Harapan',
            'level' => 'SD',
            'province_id' => $province->id,
            'regency_id' => $regency->id,
            'district_id' => $district->id,
            'muslim_only_eligible' => true,
            'e2_blocked' => false,
        ], $overrides));
    }

    private function makeStudent(School $school, array $overrides = []): Student
    {
        return Student::create(array_merge([
            'school_id' => $school->id,
            'academic_year' => '2026/2027',
            'nisn' => '99' . rand(10000000, 99999999),
            'name' => 'Anak Contoh',
            'grade' => 2,
            'gender' => 'L',
            'religion' => 'Islam',
            'is_pip_pkh' => false,
            'status' => 'bebas',
        ], $overrides));
    }

    private function makeVerifiedDonation(array $packages = [['level' => 'SD', 'child_count' => 2]], int $zakat = 0)
    {
        $donor = Donor::create([
            'code' => 'OTA-' . rand(1000, 9999),
            'category' => 'Perorangan',
            'name' => 'Donatur Uji',
        ]);

        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => $packages,
            'zakat_amount' => $zakat,
        ]);

        return app(DonationService::class)->verifyDonation($donation);
    }

    public function test_unverified_donation_cannot_be_allocated(): void
    {
        $donor = Donor::create(['code' => 'OTA-PEND', 'category' => 'Perorangan', 'name' => 'Pending']);
        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);
        $school = $this->makeSchool();
        $student = $this->makeStudent($school);

        $this->expectException(LogicException::class);
        app(AllocationService::class)->allocate($donation, $school, [$student->id]);
    }

    public function test_blocked_school_and_pip_pkh_student_are_rejected(): void
    {
        $donation = $this->makeVerifiedDonation();
        $blockedSchool = $this->makeSchool(['e2_blocked' => true]);
        $studentInBlocked = $this->makeStudent($blockedSchool);

        try {
            app(AllocationService::class)->allocate($donation, $blockedSchool, [$studentInBlocked->id]);
            $this->fail('Expected LogicException for e2_blocked school');
        } catch (LogicException $e) {
            $this->assertStringContainsString('diblokir', $e->getMessage());
        }

        $school = $this->makeSchool();
        $pipStudent = $this->makeStudent($school, ['is_pip_pkh' => true]);

        $this->expectException(LogicException::class);
        app(AllocationService::class)->allocate($donation, $school, [$pipStudent->id]);
    }

    public function test_zakat_rejects_non_muslim_student(): void
    {
        $donation = $this->makeVerifiedDonation([], 500000);
        $school = $this->makeSchool(['muslim_only_eligible' => true]);
        $nonMuslim = $this->makeStudent($school, ['religion' => 'Kristen']);

        $this->expectException(LogicException::class);
        app(AllocationService::class)->allocate($donation, $school, [$nonMuslim->id], LedgerService::BUCKET_ZAKAT);
    }

    public function test_allocation_memo_approval_locks_allocation_and_creates_fpd(): void
    {
        $ketua = User::where('email', 'ketua@gnota.example')->firstOrFail();
        $ketua->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();

        $donation = $this->makeVerifiedDonation([['level' => 'SD', 'child_count' => 2]]);
        $school = $this->makeSchool();
        $s1 = $this->makeStudent($school);
        $s2 = $this->makeStudent($school);

        $service = app(AllocationService::class);
        $ledger = app(LedgerService::class);

        $allocation = $service->allocate($donation, $school, [$s1->id, $s2->id]);

        $this->assertSame(2, $allocation->child_count);
        $this->assertSame(450000, $allocation->net_aid_total);
        $this->assertSame(50000, $allocation->ops_fee_total);
        $this->assertSame(500000, $allocation->total_amount);
        $this->assertSame('dialokasikan', $s1->fresh()->status);
        $this->assertSame(0, $ledger->balanceForDonation($donation, LedgerService::BUCKET_RESTRICTED_AID, 'SD'));

        // Cannot allocate the same student twice in same academic year
        try {
            $service->allocate($donation, $school, [$s1->id]);
            $this->fail('Expected LogicException for duplicate student allocation');
        } catch (LogicException $e) {
            $this->assertStringContainsString('bebas', $e->getMessage());
        }

        // Memo creation & approval locks allocation and creates FPD
        $memo = $service->createMemo($allocation);
        $bendahara = User::where('email', 'bendahara@gnota.example')->firstOrFail();
        $bendahara->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();

        // Persetujuan Ketua saja belum cukup
        $this->actingAs($ketua)->post("/staff/memo/{$memo->id}/setujui")->assertRedirect('/staff/alokasi');
        $this->assertSame('menunggu_persetujuan', $memo->fresh()->status);
        $this->assertNotSame('terkunci', $allocation->fresh()->status);
        $this->assertNull($memo->fresh()->fpd);

        // Super Admin tidak boleh menyetujui memo
        $admin = User::where('email', 'admin@gnota.example')->firstOrFail();
        $admin->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();
        $this->actingAs($admin)->post("/staff/memo/{$memo->id}/setujui")->assertForbidden();

        // Bendahara melengkapi -> terkunci + FPD draf
        $this->actingAs($bendahara)->post("/staff/memo/{$memo->id}/setujui")->assertRedirect('/staff/alokasi');
        $this->assertSame('terkunci', $allocation->fresh()->status);
        $this->assertSame('disetujui', $memo->fresh()->status);
        $this->assertSame('draf', $memo->fresh()->fpd->status);

        // FPD: siap cair butuh PDF memo bertanda tangan
        $fpd = $memo->fresh()->fpd;
        $service->advanceFpd($fpd); // diajukan
        try {
            $service->advanceFpd($fpd->fresh());
            $this->fail('Expected LogicException tanpa memo bertanda tangan');
        } catch (LogicException $e) {
            $this->assertStringContainsString('bertanda tangan', $e->getMessage());
        }
        $memo->fresh()->update(['signed_pdf_path' => 'memos/signed/test.pdf']);
        $this->assertSame('siap_cair', $service->advanceFpd($fpd->fresh())->status);
        $this->assertSame('dicairkan', $service->advanceFpd($fpd->fresh())->status);
        $this->assertNotNull($fpd->fresh()->disbursed_at);
        $this->assertNotNull($allocation->fresh()->e2Return);
    }
}
