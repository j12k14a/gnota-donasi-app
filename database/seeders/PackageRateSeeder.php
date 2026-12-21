<?php

namespace Database\Seeders;

use App\Models\PackageRate;
use Illuminate\Database\Seeder;

class PackageRateSeeder extends Seeder
{
    public function run(): void
    {
        $rates = [
            ['academic_year' => '2026/2027', 'level' => 'SD', 'net_aid' => 225000, 'ops_fee' => 25000, 'total_price' => 250000, 'is_locked' => false],
            ['academic_year' => '2026/2027', 'level' => 'SMP', 'net_aid' => 275000, 'ops_fee' => 25000, 'total_price' => 300000, 'is_locked' => false],
            ['academic_year' => '2026/2027', 'level' => 'SMA', 'net_aid' => 425000, 'ops_fee' => 25000, 'total_price' => 450000, 'is_locked' => false],
        ];

        foreach ($rates as $rate) {
            PackageRate::firstOrCreate(
                ['academic_year' => $rate['academic_year'], 'level' => $rate['level']],
                $rate
            );
        }
    }
}
