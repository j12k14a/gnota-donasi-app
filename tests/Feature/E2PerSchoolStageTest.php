<?php

namespace Tests\Feature;

use App\Models\Allocation;
use App\Models\District;
use App\Models\Donor;
use App\Models\E2Return;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use App\Services\AllocationService;
use App\Services\DonationService;
use App\Services\E2Service;
use App\Services\LiaaService;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class E2PerSchoolStageTest extends TestCase
{
    use RefreshDatabase;

    private int $seq = 0;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function staff(string $email): User
    {
        $user = User::where('email', $email)->firstOrFail();
        $user->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();

        return $user;
    }

    private function school(string $npsn = '20900001'): School
    {
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();

        return School::create([
            'npsn' => $npsn, 'academic_year' => '2026/2027', 'name' => "SDN Uji {$npsn}", 'level' => 'SD',
            'province_id' => $province->id, 'regency_id' => $regency->id,
            'district_id' => District::where('regency_id', $regency->id)->firstOrFail()->id,
        ]);
    }

    private function allocate(School $school, int $stage = 1): Allocation
    {
        $n = ++$this->seq;
        $student = Student::create([
            'school_id' => $school->id, 'academic_year' => '2026/2027', 'nisn' => "880000000{$n}",
            'name' => "Siswa Uji {$n}", 'grade' => 3, 'gender' => 'L', 'religion' => 'Islam', 'status' => 'bebas',
        ]);
        $donor = Donor::create(['code' => "OTA-UJI-{$n}", 'category' => 'Perorangan', 'name' => "Donatur Uji {$n}"]);
        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id, 'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);
        app(DonationService::class)->verifyDonation($donation);

        return app(AllocationService::class)->allocate($donation->fresh(), $school, [$student->id], stage: $stage);
    }

    public function test_two_donors_in_same_school_and_stage_share_one_e2(): void
    {
        $e2 = app(E2Service::class);
        $school = $this->school();
        [$a, $b, $later] = [$this->allocate($school), $this->allocate($school), $this->allocate($school, 2)];

        $form = $e2->attachAllocation($a);
        $this->assertSame($form->id, $e2->attachAllocation($b)->id);
        $this->assertNotSame($form->id, $e2->attachAllocation($later)->id);
        $this->assertNotSame($form->id, $e2->attachAllocation($this->allocate($this->school('20900002')))->id);

        // Satu kali tanda kembali membuka LIAA semua OTA di tahap itu saja
        $this->actingAs($this->staff('pusatdata@gnota.example'))
            ->post("/staff/e2/{$form->id}/kembali")->assertRedirect('/staff/e2');
        $this->assertSame('terbit', app(LiaaService::class)->generate($a->fresh())->status);
        $this->assertSame('terbit', app(LiaaService::class)->generate($b->fresh())->status);

        $this->expectException(LogicException::class);
        app(LiaaService::class)->generate($later->fresh());
    }

    public function test_new_allocation_reopens_returned_e2_but_keeps_issued_liaa(): void
    {
        $e2 = app(E2Service::class);
        $school = $this->school();
        $first = $this->allocate($school);
        $form = $e2->attachAllocation($first);
        $e2->markReturned($form, []);
        $issued = app(LiaaService::class)->generate($first->fresh());

        // Dipanggil ulang untuk alokasi yang sama: tidak berubah
        $e2->attachAllocation($first->fresh());
        $this->assertSame('kembali', $form->fresh()->status);

        $e2->attachAllocation($this->allocate($school));
        $this->assertSame('menunggu', $form->fresh()->status);
        $this->assertSame($issued->id, app(LiaaService::class)->generate($first->fresh())->id);
    }

    public function test_e2_print_needs_approved_memo_and_combines_donors(): void
    {
        $school = $this->school();
        [$a, $b] = [$this->allocate($school), $this->allocate($school)];
        $program = $this->staff('program@gnota.example');

        $this->actingAs($program)->from('/staff/alokasi')->get("/staff/alokasi/{$a->id}/e2")
            ->assertRedirect('/staff/alokasi')->assertSessionHas('error');

        Allocation::whereIn('id', [$a->id, $b->id])->update(['status' => 'terkunci']);
        $this->actingAs($program)->get("/staff/alokasi/{$a->id}/e2")
            ->assertOk()->assertDownload('E2-20900001-tahap-1.pdf');
    }

    public function test_store_uses_stage_and_shows_rule_violation_as_message(): void
    {
        $school = $this->school();
        $source = $this->allocate($school);
        $student = Student::create([
            'school_id' => $school->id, 'academic_year' => '2026/2027', 'nisn' => '8811111111',
            'name' => 'Siswa Tambahan', 'grade' => 2, 'gender' => 'P', 'religion' => 'Islam', 'status' => 'bebas',
        ]);
        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $source->donation->donor_id, 'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);
        app(DonationService::class)->verifyDonation($donation);

        $payload = ['donation_id' => $donation->id, 'school_id' => $school->id, 'bucket' => 'restricted_aid', 'student_ids' => [$student->id]];
        $user = $this->staff('program@gnota.example');
        $this->actingAs($user)->post('/staff/alokasi', $payload)->assertSessionHasErrors('stage');
        $this->actingAs($user)->post('/staff/alokasi', $payload + ['stage' => 2])->assertSessionHas('success');
        $this->assertSame(2, Allocation::latest('id')->first()->stage);

        $this->actingAs($user)->from('/staff/alokasi')->post('/staff/alokasi', $payload + ['stage' => 2])
            ->assertRedirect('/staff/alokasi')->assertSessionHas('error');
    }

    public function test_keuangan_can_advance_fpd(): void
    {
        $service = app(AllocationService::class);
        $memo = $service->createMemo($this->allocate($this->school()));
        $service->approveMemo($memo, $this->staff('ketua@gnota.example'));
        $fpd = $service->approveMemo($memo, $this->staff('bendahara@gnota.example'))->fpd;

        $this->actingAs($this->staff('keuangan@gnota.example'))->post("/staff/fpd/{$fpd->id}/lanjut")->assertRedirect();
        $this->assertSame('diajukan', $fpd->fresh()->status);
    }

    public function test_demo_data_can_be_seeded(): void
    {
        $this->seed(DemoDataSeeder::class);
        $this->assertSame(3, E2Return::where('status', 'kembali')->count());
    }
}
