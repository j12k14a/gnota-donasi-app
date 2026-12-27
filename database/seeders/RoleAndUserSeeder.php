<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndUserSeeder extends Seeder
{
    public const ROLES = [
        'Super Admin',
        'Fundraising',
        'Program',
        'Keuangan',
        'Pusat Data',
        'Ketua',
        'Bendahara',
    ];

    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (self::ROLES as $roleName) {
            Role::firstOrCreate(['name' => $roleName]);
        }

        $demoUsers = [
            ['name' => 'Admin Contoh', 'email' => 'admin@gnota.example', 'role' => 'Super Admin'],
            ['name' => 'Staf Fundraising', 'email' => 'fundraising@gnota.example', 'role' => 'Fundraising'],
            ['name' => 'Staf Program', 'email' => 'program@gnota.example', 'role' => 'Program'],
            ['name' => 'Staf Keuangan', 'email' => 'keuangan@gnota.example', 'role' => 'Keuangan'],
            ['name' => 'Staf Pusat Data', 'email' => 'pusatdata@gnota.example', 'role' => 'Pusat Data'],
            ['name' => 'Ketua Yayasan', 'email' => 'ketua@gnota.example', 'role' => 'Ketua'],
            ['name' => 'Bendahara Yayasan', 'email' => 'bendahara@gnota.example', 'role' => 'Bendahara'],
        ];

        foreach ($demoUsers as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ]
            );
            $user->syncRoles([$data['role']]);
        }
    }
}
