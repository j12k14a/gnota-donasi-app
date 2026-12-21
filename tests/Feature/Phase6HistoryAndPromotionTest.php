<?php

namespace Tests\Feature;

use App\Models\District;
use App\Models\Donor;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Services\AllocationService;
use App\Services\ClassPromotionService;
use App\Services\DonationService;
use App\Services\HistoryService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class Phase6HistoryAndPromotionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    public function test_history_lock_gates_promotion_and_rollback_restores_students(): void
    {
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();
        $district = District::where('regency_id', $regency->id)->firstOrFail();

        $school = School::create([
            'npsn' => '20600001',
            'academic_year' => '2026/2027',
            'name' => 'SDN Maju',
            'level' => 'SD',
            'province_id' => $province->id,
            'regency_id' => $regency->id,
            'district_id' => $district->id,
        ]);

        $sGrade5 = Student::create([
            'school_id' => $school->id,
            'academic_year' => '2026/2027',
            'nisn' => '6600000001',
            'name' => 'Naik Kelas',
            'grade' => 5,
            'gender' => 'L',
            'religion' => 'Islam',
            'status' => 'bebas',
        ]);

        $sGrade6 = Student::create([
            'school_id' => $school->id,
            'academic_year' => '2026/2027',
            'nisn' => '6600000002',
            'name' => 'Akan Lulus',
            'grade' => 6,
            'gender' => 'P',
            'religion' => 'Islam',
            'status' => 'bebas',
        ]);

        $donor = Donor::create(['code' => 'OTA-H1', 'category' => 'Perorangan', 'name' => 'Donatur History']);
        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 2]],
        ]);
        app(DonationService::class)->verifyDonation($donation);
        app(AllocationService::class)->allocate($donation, $school, [$sGrade5->id, $sGrade6->id]);

        $promoService = app(ClassPromotionService::class);
        $historyService = app(HistoryService::class);

        // Cannot promote before history is locked
        try {
            $promoService->execute('2026/2027');
            $this->fail('Expected LogicException before history lock');
        } catch (LogicException $e) {
            $this->assertStringContainsString('dikunci', $e->getMessage());
        }

        // Generate & lock history
        $this->assertSame(1, $historyService->generate('2026/2027', 1));
        $historyService->lock('2026/2027', 1);

        // Public pages load cleanly
        $this->get('/akuntabilitas')->assertOk();
        $this->get('/penyaluran')->assertOk();

        // Execute promotion
        $promotion = $promoService->execute('2026/2027');
        $this->assertSame(1, $promotion->promoted_count);
        $this->assertSame(1, $promotion->graduated_count);
        $this->assertSame(6, $sGrade5->fresh()->grade);
        $this->assertSame('bebas', $sGrade5->fresh()->status);
        $this->assertSame('lulus', $sGrade6->fresh()->status);

        // Rollback restores original grades & statuses
        $promoService->rollback($promotion);
        $this->assertSame(5, $sGrade5->fresh()->grade);
        $this->assertSame('dialokasikan', $sGrade5->fresh()->status);
        $this->assertSame('dialokasikan', $sGrade6->fresh()->status);
    }
}
