<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DeploySetupTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        putenv('ADMIN_EMAIL');
        putenv('ADMIN_PASSWORD');
        parent::tearDown();
    }

    public function test_production_gets_one_admin_and_no_demo_accounts(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        putenv('ADMIN_EMAIL=Pengurus@Example.com');
        putenv('ADMIN_PASSWORD=sandi-awal-panjang');

        $this->artisan('gnota:siapkan-database')->assertSuccessful();
        $admin = User::sole();
        $this->assertSame('pengurus@example.com', $admin->email);
        $this->assertTrue($admin->must_change_password);
        $this->assertTrue($admin->hasRole('Super Admin'));

        // Deploy berikutnya tidak menimpa kata sandi yang sudah diganti.
        $admin->forceFill(['password' => 'sandi-pilihan-sendiri'])->save();
        $this->artisan('gnota:siapkan-database')->assertSuccessful();
        $this->assertTrue(Hash::check('sandi-pilihan-sendiri', User::sole()->password));
    }

    public function test_production_refuses_to_start_without_admin_credentials(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        $this->expectException(\RuntimeException::class);
        $this->artisan('gnota:siapkan-database')->run();
    }
}
