<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/** Dijalankan setiap kali server online menyala; aman diulang. */
class PrepareDatabase extends Command
{
    protected $signature = 'gnota:siapkan-database';

    protected $description = 'Buat schema, jalankan migrasi, dan isi data awal bila database masih kosong';

    public function handle(): int
    {
        if (DB::getDriverName() === 'pgsql') {
            $schema = (string) DB::getConfig('search_path');
            if (! preg_match('/^[a-z_][a-z0-9_]*$/', $schema)) {
                $this->error('DB_SCHEMA hanya boleh berisi huruf kecil, angka, dan garis bawah.');

                return self::FAILURE;
            }
            // Kalau beberapa server menyala bersamaan, mereka antre; kuncinya lepas saat proses ini selesai.
            DB::statement("set lock_timeout = '60s'");
            DB::select('select pg_advisory_lock(715517)');
            DB::statement('set lock_timeout = 0');
            DB::statement("create schema if not exists \"{$schema}\"");
        }

        if ($this->call('migrate', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }

        return User::exists() ? self::SUCCESS : $this->call('db:seed', ['--force' => true]);
    }
}
