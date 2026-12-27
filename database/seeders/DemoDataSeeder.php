<?php

namespace Database\Seeders;

use App\Models\AssistanceHistory;
use App\Models\District;
use App\Models\Donor;
use App\Models\Province;
use App\Models\Regency;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use App\Services\AllocationService;
use App\Services\DonationService;
use App\Services\E2Service;
use App\Services\HistoryService;
use App\Services\LiaaService;
use Illuminate\Database\Seeder;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        if (School::exists()) {
            return;
        }

        $provinces = Province::with('regencies.districts')->get();
        if ($provinces->isEmpty()) {
            return;
        }

        $schoolsData = [
            ['npsn' => '20100101', 'name' => 'SDN Harapan Nusantara (Fiktif)', 'level' => 'SD', 'prov_idx' => 0],
            ['npsn' => '32040202', 'name' => 'SMPN Bina Bangsa (Fiktif)', 'level' => 'SMP', 'prov_idx' => 1],
            ['npsn' => '53010303', 'name' => 'SMAN Pelita Timur (Fiktif)', 'level' => 'SMA', 'prov_idx' => 2],
        ];

        $schools = [];
        foreach ($schoolsData as $idx => $sd) {
            $prov = $provinces->get($sd['prov_idx']) ?? $provinces->first();
            $reg = $prov->regencies->first() ?? Regency::where('province_id', $prov->id)->firstOrFail();
            $dist = $reg->districts->first() ?? District::where('regency_id', $reg->id)->firstOrFail();

            $school = School::create([
                'npsn' => $sd['npsn'],
                'academic_year' => '2026/2027',
                'name' => $sd['name'],
                'level' => $sd['level'],
                'province_id' => $prov->id,
                'regency_id' => $reg->id,
                'district_id' => $dist->id,
                'form_a1_status' => 'terverifikasi',
                'muslim_only_eligible' => true,
            ]);

            $schools[$sd['level']] = $school;

            for ($i = 1; $i <= 3; $i++) {
                Student::create([
                    'school_id' => $school->id,
                    'academic_year' => '2026/2027',
                    'nisn' => '0099' . ($idx + 1) . str_pad((string) $i, 5, '0', STR_PAD_LEFT),
                    'name' => "Siswa {$sd['level']} {$i} (Fiktif)",
                    'grade' => min($i + 1, $sd['level'] === 'SD' ? 5 : 3),
                    'gender' => $i % 2 === 0 ? 'P' : 'L',
                    'religion' => 'Islam',
                    'father_name' => "Ayah {$i} (Fiktif)",
                    'mother_name' => "Ibu {$i} (Fiktif)",
                    'is_pip_pkh' => false,
                    'status' => 'bebas',
                ]);
            }
        }

        // Seed 1 donor, verified donation, allocation, E-2 return, LIAA, and locked History
        $donor = Donor::firstOrCreate(
            ['code' => 'OTA-DEMO-001'],
            [
                'category' => 'Perusahaan',
                'name' => 'PT Nusantara Peduli (Fiktif)',
                'email' => 'csr@nusantara.example',
                'whatsapp' => '081100001111',
                'address' => 'Jakarta Selatan (Fiktif)',
            ]
        );

        $ketua = User::role('Ketua')->firstOrFail();
        $bendahara = User::role('Bendahara')->firstOrFail();

        $donationService = app(DonationService::class);
        $allocationService = app(AllocationService::class);

        $donation = $donationService->createDonation([
            'donor_id' => $donor->id,
            'received_date' => '2026-12-01',
            'packages' => [
                ['level' => 'SD', 'child_count' => 2],
                ['level' => 'SMP', 'child_count' => 2],
                ['level' => 'SMA', 'child_count' => 1],
            ],
            'notes' => 'Data demo fiktif',
        ]);
        $donationService->verifyDonation($donation, 'DEMO-REF-001');

        foreach (['SD' => 2, 'SMP' => 2, 'SMA' => 1] as $level => $qty) {
            $school = $schools[$level];
            $studentIds = $school->students()->take($qty)->pluck('id')->all();
            $alloc = $allocationService->allocate($donation, $school, $studentIds);
            $memo = $allocationService->createMemo($alloc);
            $allocationService->approveMemo($memo, $ketua);
            $allocationService->approveMemo($memo, $bendahara);
            $e2 = app(E2Service::class)->attachAllocation($alloc);
            app(E2Service::class)->markReturned($e2, ['notes' => 'Demo E-2 sah']);
            app(LiaaService::class)->generate($alloc);
        }

        $history = app(HistoryService::class);
        $history->generate('2026/2027', 1);
        $history->lock('2026/2027', 1);
    }
}
