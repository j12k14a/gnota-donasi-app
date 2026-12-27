<?php

namespace Tests\Feature;

use App\Models\District;
use App\Models\Donor;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Services\AllocationService;
use App\Services\DonationService;
use App\Services\E2Service;
use App\Services\LiaaService;
use App\Services\PublicVerificationService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class Phase5E2AndLiaaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function createAllocationFixture()
    {
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();
        $district = District::where('regency_id', $regency->id)->firstOrFail();

        $school = School::create([
            'npsn' => '20500001',
            'academic_year' => '2026/2027',
            'name' => 'SDN Nusantara',
            'level' => 'SD',
            'province_id' => $province->id,
            'regency_id' => $regency->id,
            'district_id' => $district->id,
        ]);

        $student = Student::create([
            'school_id' => $school->id,
            'academic_year' => '2026/2027',
            'nisn' => '5511223344',
            'name' => 'Citra Dewi',
            'grade' => 3,
            'gender' => 'P',
            'religion' => 'Islam',
            'status' => 'bebas',
        ]);

        $donor = Donor::create([
            'code' => 'OTA-E2-01',
            'category' => 'Perorangan',
            'name' => 'Dewi Sartika',
        ]);

        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);
        app(DonationService::class)->verifyDonation($donation);

        return app(AllocationService::class)->allocate($donation, $school, [$student->id]);
    }

    public function test_liaa_is_locked_until_e2_is_returned(): void
    {
        $allocation = $this->createAllocationFixture();

        try {
            app(LiaaService::class)->generate($allocation);
            $this->fail('Expected LogicException because E-2 is not returned');
        } catch (LogicException $e) {
            $this->assertStringContainsString('terkunci', $e->getMessage());
        }

        // Mark E-2 returned -> LIAA unlocks and can be publicly verified
        app(E2Service::class)->markReturned(app(E2Service::class)->attachAllocation($allocation), ['notes' => 'Lengkap dan sah']);
        $liaa = app(LiaaService::class)->generate($allocation);

        $this->assertSame('terbit', $liaa->status);
        $this->assertMatchesRegularExpression('/^\d{3}\/PP\/YLGN-OTA\/[IVX]+\/\d{4}$/', $liaa->document->document_number);

        $verify = app(PublicVerificationService::class)->verify('LIAA', $liaa->document->document_number);
        $this->assertNotNull($verify);
        $this->assertSame('LIAA', $verify['doc_type']);
    }

    public function test_e2_not_returned_blocks_school_and_super_admin_can_override(): void
    {
        $allocation = $this->createAllocationFixture();
        $e2Service = app(E2Service::class);

        $e2Service->markNotReturned($e2Service->attachAllocation($allocation), 'Melewati batas 30 hari');
        $this->assertTrue($allocation->school->fresh()->e2_blocked);

        $e2Service->overrideUnblock($allocation->school->fresh(), 'Surat susulan diterima');
        $this->assertFalse($allocation->school->fresh()->e2_blocked);
    }
}
