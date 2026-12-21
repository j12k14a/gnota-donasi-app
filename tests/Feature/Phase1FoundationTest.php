<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\PackageRate;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase1FoundationTest extends TestCase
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

    public function test_public_home_page_loads(): void
    {
        $response = $this->get('/');
        $response->assertStatus(200);
    }

    public function test_staff_dashboard_requires_authentication(): void
    {
        $this->get('/staff')->assertRedirect('/login');
    }

    public function test_staff_without_confirmed_2fa_is_redirected_to_2fa_setup(): void
    {
        $user = User::where('email', 'admin@gnota.example')->firstOrFail();

        $this->actingAs($user)
            ->get('/staff')
            ->assertRedirect('/staff/security/two-factor');
    }

    public function test_staff_with_confirmed_2fa_can_access_dashboard(): void
    {
        $admin = $this->userWith2FA('admin@gnota.example');

        $this->actingAs($admin)
            ->get('/staff')
            ->assertStatus(200);
    }

    public function test_role_based_access_control_enforces_backend_boundaries(): void
    {
        $admin = $this->userWith2FA('admin@gnota.example');
        $fundraising = $this->userWith2FA('fundraising@gnota.example');
        $program = $this->userWith2FA('program@gnota.example');
        $keuangan = $this->userWith2FA('keuangan@gnota.example');
        $pusatData = $this->userWith2FA('pusatdata@gnota.example');
        $ketua = $this->userWith2FA('ketua@gnota.example');

        $this->actingAs($admin)->get('/staff/admin/settings')->assertOk();
        $this->actingAs($fundraising)->get('/staff/admin/settings')->assertForbidden();
        $this->actingAs($fundraising)->get('/staff/finance/check')->assertForbidden();
        $this->actingAs($keuangan)->get('/staff/finance/check')->assertOk();
        $this->actingAs($ketua)->get('/staff/ketua/memos')->assertOk();
        $this->actingAs($keuangan)->get('/staff/ketua/memos')->assertForbidden();
        $this->actingAs($pusatData)->get('/staff/data/regions')->assertOk();
        $this->actingAs($fundraising)->get('/staff/ops/allocations')->assertOk();
        $this->actingAs($program)->get('/staff/ops/allocations')->assertOk();
        $this->actingAs($pusatData)->get('/staff/ops/allocations')->assertForbidden();
    }

    public function test_audit_log_records_before_and_after_changes(): void
    {
        $admin = $this->userWith2FA('admin@gnota.example');
        $this->actingAs($admin);

        $setting = Setting::where('key', 'e2_return_deadline_days')->firstOrFail();
        $setting->update(['value' => '45']);

        $log = AuditLog::where('auditable_type', Setting::class)
            ->where('auditable_id', (string) $setting->id)
            ->where('action', 'updated')
            ->latest('id')
            ->first();

        $this->assertNotNull($log);
        $this->assertSame('30', $log->before['value']);
        $this->assertSame('45', $log->after['value']);
        $this->assertSame($admin->id, $log->user_id);
    }

    public function test_package_rates_use_integer_rupiah_values(): void
    {
        $sd = PackageRate::where('level', 'SD')->firstOrFail();
        $smp = PackageRate::where('level', 'SMP')->firstOrFail();
        $sma = PackageRate::where('level', 'SMA')->firstOrFail();

        $this->assertSame(225000, $sd->net_aid);
        $this->assertSame(25000, $sd->ops_fee);
        $this->assertSame(250000, $sd->total_price);

        $this->assertSame(275000, $smp->net_aid);
        $this->assertSame(300000, $smp->total_price);

        $this->assertSame(425000, $sma->net_aid);
        $this->assertSame(450000, $sma->total_price);
    }
}
