<?php

namespace Tests\Feature;

use App\Models\District;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use App\Services\ImportService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase3SchoolAndStudentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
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

    private function makeSchool(string $npsn = '20100001', string $level = 'SD'): School
    {
        $province = Province::firstOrFail();
        $regency = Regency::where('province_id', $province->id)->firstOrFail();
        $district = District::where('regency_id', $regency->id)->firstOrFail();

        return School::create([
            'npsn' => $npsn,
            'academic_year' => '2026/2027',
            'name' => 'SDN Contoh 01',
            'level' => $level,
            'province_id' => $province->id,
            'regency_id' => $regency->id,
            'district_id' => $district->id,
        ]);
    }

    public function test_pusat_data_can_create_school_and_student_with_duplicate_nisn_rejected(): void
    {
        $pusatData = $this->userWith2FA('pusatdata@gnota.example');
        $fundraising = $this->userWith2FA('fundraising@gnota.example');
        $school = $this->makeSchool();

        // Fundraising cannot create school
        $this->actingAs($fundraising)
            ->post('/staff/sekolah', ['npsn' => '99999999'])
            ->assertForbidden();

        // Pusat Data creates first student
        $this->actingAs($pusatData)
            ->post("/staff/sekolah/{$school->id}/siswa", [
                'nisn' => '0012345678',
                'name' => 'Raka Pratama',
                'grade' => 3,
                'gender' => 'L',
                'father_name' => 'Alm. Hadi',
                'is_pip_pkh' => true,
            ])
            ->assertRedirect("/staff/sekolah/{$school->id}");

        $student = Student::where('nisn', '0012345678')->firstOrFail();
        $this->assertTrue($student->is_pip_pkh);
        $this->assertSame('Almarhum Hadi', $student->father_name);

        // Duplicate NISN in same academic year is rejected
        $this->actingAs($pusatData)
            ->post("/staff/sekolah/{$school->id}/siswa", [
                'nisn' => '0012345678',
                'name' => 'Siswa Duplikat',
                'grade' => 4,
                'gender' => 'P',
            ])
            ->assertSessionHasErrors('nisn');
    }

    public function test_import_service_reports_invalid_and_duplicate_rows_clearly(): void
    {
        $school = $this->makeSchool('20100002', 'SMP');

        $rows = [
            ['nisn' => '1000000001', 'name' => 'Ayu Lestari', 'grade' => '2', 'gender' => 'P', 'father_name' => 'Alm Budi', 'is_pip_pkh' => 'false'],
            ['nisn' => '1000000001', 'name' => 'Duplikat Batch', 'grade' => '1', 'gender' => 'L'],
            ['nisn' => '1000000002', 'name' => 'Kelas Salah', 'grade' => '5', 'gender' => 'L'], // invalid for SMP (max 3)
            ['nisn' => '', 'name' => 'Tanpa NISN', 'grade' => '1', 'gender' => 'P'],
            ['nisn' => '1000000003', 'name' => 'Bima Putra', 'grade' => '3', 'gender' => 'X'], // invalid gender
        ];

        $report = app(ImportService::class)->importStudentsForSchool($school, $rows);

        $this->assertSame(1, $report['imported']);
        $this->assertSame(4, $report['rejected']);
        $this->assertCount(4, $report['errors']);
        $this->assertDatabaseHas('students', [
            'nisn' => '1000000001',
            'father_name' => 'Almarhum Budi',
        ]);
    }
}
