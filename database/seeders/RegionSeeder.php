<?php

namespace Database\Seeders;

use App\Models\District;
use App\Models\Province;
use App\Models\Regency;
use Illuminate\Database\Seeder;

class RegionSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            [
                'code' => '31',
                'name' => 'DKI Jakarta',
                'is_3t' => false,
                'regencies' => [
                    [
                        'code' => '3171',
                        'name' => 'Kota Jakarta Selatan',
                        'is_3t' => false,
                        'districts' => [
                            ['code' => '317101', 'name' => 'Jagakarsa', 'is_3t' => false],
                            ['code' => '317102', 'name' => 'Pasar Minggu', 'is_3t' => false],
                        ],
                    ],
                ],
            ],
            [
                'code' => '32',
                'name' => 'Jawa Barat',
                'is_3t' => false,
                'regencies' => [
                    [
                        'code' => '3204',
                        'name' => 'Kabupaten Bandung',
                        'is_3t' => false,
                        'districts' => [
                            ['code' => '320405', 'name' => 'Cileunyi', 'is_3t' => false],
                            ['code' => '320408', 'name' => 'Soreang', 'is_3t' => false],
                        ],
                    ],
                ],
            ],
            [
                'code' => '53',
                'name' => 'Nusa Tenggara Timur',
                'is_3t' => true,
                'regencies' => [
                    [
                        'code' => '5301',
                        'name' => 'Kabupaten Kupang',
                        'is_3t' => true,
                        'districts' => [
                            ['code' => '530104', 'name' => 'Semau', 'is_3t' => true],
                            ['code' => '530108', 'name' => 'Amfoang Selatan', 'is_3t' => true],
                        ],
                    ],
                ],
            ],
        ];

        foreach ($data as $prov) {
            $province = Province::firstOrCreate(
                ['code' => $prov['code']],
                ['name' => $prov['name'], 'is_3t' => $prov['is_3t']]
            );

            foreach ($prov['regencies'] as $reg) {
                $regency = Regency::firstOrCreate(
                    ['code' => $reg['code']],
                    ['province_id' => $province->id, 'name' => $reg['name'], 'is_3t' => $reg['is_3t']]
                );

                foreach ($reg['districts'] as $dist) {
                    District::firstOrCreate(
                        ['code' => $dist['code']],
                        ['regency_id' => $regency->id, 'name' => $dist['name'], 'is_3t' => $dist['is_3t']]
                    );
                }
            }
        }
    }
}
