<?php

namespace Tests\Feature;

use App\Models\Allocation;
use App\Services\E2Service;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** Tanpa RefreshDatabase: perubahan tabel harus diuji di luar transaksi, seperti `php artisan migrate`. */
class E2MigrationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_migration_merges_and_restores_old_records(): void
    {
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
        $this->seed(DemoDataSeeder::class);
        $service = app(E2Service::class);

        // Jadikan dua alokasi demo berada di sekolah dan tahap yang sama
        [$a, $b] = Allocation::orderBy('id')->take(2)->get()->all();
        $old = $b->e2Return;
        $b->update(['school_id' => $a->school_id, 'e2_return_id' => null]);
        $old->delete();
        $service->attachAllocation($b->fresh());
        $students = DB::table('allocation_students')->count();

        $migration = require database_path('migrations/2026_12_26_110001_make_e2_per_school_per_stage.php');
        $migration->down();
        $this->assertSame(3, DB::table('e2_returns')->count());
        DB::table('e2_returns')->where('allocation_id', $a->id)->update(['status' => 'kembali', 'e2_file_path' => 'e2/lama.pdf']);

        $migration->up();
        $this->assertSame(2, DB::table('e2_returns')->count());
        $merged = DB::table('e2_returns')->where('school_id', $a->school_id)->first();
        $this->assertSame('menunggu', $merged->status);
        $this->assertStringContainsString('e2/lama.pdf', $merged->notes);
        $this->assertSame([$merged->id, $merged->id], Allocation::whereIn('id', [$a->id, $b->id])->pluck('e2_return_id')->all());
        $this->assertSame($students, DB::table('allocation_students')->count());
    }
}
