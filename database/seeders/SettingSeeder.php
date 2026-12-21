<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'active_academic_year', 'value' => '2026/2027', 'type' => 'string', 'group' => 'general', 'label' => 'Tahun Ajaran Aktif'],
            ['key' => 'foundation_name', 'value' => 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh', 'type' => 'string', 'group' => 'general', 'label' => 'Nama Yayasan'],
            ['key' => 'pub_number', 'value' => 'PUB-CONTOH-001/2026', 'type' => 'string', 'group' => 'legal', 'label' => 'Nomor Izin PUB'],
            ['key' => 'pse_number', 'value' => 'PSE-CONTOH-001/2026', 'type' => 'string', 'group' => 'legal', 'label' => 'Nomor Terdaftar PSE'],
            ['key' => 'bank_name', 'value' => 'Bank Contoh Nusantara', 'type' => 'string', 'group' => 'donation', 'label' => 'Nama Bank Donasi'],
            ['key' => 'bank_account_number', 'value' => '1234567890', 'type' => 'string', 'group' => 'donation', 'label' => 'Nomor Rekening'],
            ['key' => 'bank_account_name', 'value' => 'Yayasan GNOTA (Contoh)', 'type' => 'string', 'group' => 'donation', 'label' => 'Atas Nama Rekening'],
            ['key' => 'e2_return_deadline_days', 'value' => '30', 'type' => 'integer', 'group' => 'sop', 'label' => 'Batas Waktu Pengembalian Form E-2 (Hari)'],
            ['key' => 'issue_docs_on_submit', 'value' => 'false', 'type' => 'boolean', 'group' => 'sop', 'label' => 'Terbitkan UTK/Kuitansi Saat Submit Publik'],
        ];

        foreach ($settings as $item) {
            Setting::firstOrCreate(['key' => $item['key']], $item);
        }
    }
}
