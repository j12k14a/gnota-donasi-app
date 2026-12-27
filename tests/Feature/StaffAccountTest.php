<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class StaffAccountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function staff(string $name): User
    {
        $user = User::where('email', "{$name}@gnota.example")->firstOrFail();
        $user->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();

        return $user;
    }

    public function test_public_registration_is_closed(): void
    {
        $this->get('/register')->assertNotFound();
        $this->post('/register', ['name' => 'X', 'email' => 'x@example.com', 'password' => 'rahasia-123', 'password_confirmation' => 'rahasia-123'])->assertNotFound();
        $this->assertDatabaseMissing('users', ['email' => 'x@example.com']);
    }

    public function test_only_super_admin_can_manage_accounts(): void
    {
        $target = $this->staff('program');
        foreach (['fundraising', 'keuangan', 'pusatdata', 'ketua', 'bendahara'] as $name) {
            $this->actingAs($this->staff($name));
            $this->get('/staff/akun')->assertForbidden();
            $this->post('/staff/akun', ['name' => 'X', 'email' => 'x@example.com', 'role' => 'Super Admin'])->assertForbidden();
            $this->put("/staff/akun/{$target->id}", ['name' => 'X', 'email' => 'x@example.com', 'role' => 'Super Admin'])->assertForbidden();
            $this->post("/staff/akun/{$target->id}/reset-sandi")->assertForbidden();
            $this->post("/staff/akun/{$target->id}/reset-2fa")->assertForbidden();
            $this->post("/staff/akun/{$target->id}/status", ['active' => false])->assertForbidden();
        }
    }

    public function test_new_account_must_change_temporary_password_first(): void
    {
        $this->actingAs($this->staff('admin'))
            ->post('/staff/akun', ['name' => 'Staf Baru', 'email' => 'Baru@Example.com', 'role' => 'Keuangan'])
            ->assertRedirect('/staff/akun');
        $issued = session('issued');
        $this->get('/staff/akun')->assertInertia(fn ($p) => $p->where('issued.password', $issued['password']));
        $this->get('/staff/akun')->assertInertia(fn ($p) => $p->where('issued', null));
        $this->assertStringNotContainsString($issued['password'], AuditLog::all()->toJson());
        $this->post('/logout');

        $this->post('/login', ['email' => 'baru@example.com', 'password' => $issued['password']])->assertRedirect('/staff');
        $user = User::where('email', 'baru@example.com')->firstOrFail();
        $this->assertAuthenticatedAs($user);
        $this->assertTrue($user->hasRole('Keuangan'));
        $this->get('/staff')->assertRedirect('/staff/security/password');
        $this->get('/staff/security/two-factor')->assertRedirect('/staff/security/password');
        $this->get('/staff/security/password')->assertOk();

        $same = ['current_password' => $issued['password'], 'password' => $issued['password'], 'password_confirmation' => $issued['password']];
        $this->put('/user/password', $same)->assertSessionHasErrorsIn('updatePassword', 'password');
        $this->put('/user/password', [...$same, 'password' => 'sandi-baru-1', 'password_confirmation' => 'sandi-baru-1'])
            ->assertRedirect('/staff/security/two-factor');
        $this->assertFalse($user->fresh()->must_change_password);
        $this->assertTrue(Hash::check('sandi-baru-1', $user->fresh()->password));
    }

    public function test_deactivated_account_is_logged_out_and_cannot_return(): void
    {
        $target = $this->staff('program');
        DB::table('sessions')->insert(['id' => 'lama', 'user_id' => $target->id, 'payload' => '', 'last_activity' => time()]);
        config(['session.driver' => 'database']);
        $this->actingAs($this->staff('admin'))->post("/staff/akun/{$target->id}/status", ['active' => false])->assertRedirect('/staff/akun');
        config(['session.driver' => 'array']);
        $this->assertDatabaseMissing('sessions', ['id' => 'lama']);

        $this->actingAs($target->fresh())->get('/staff')->assertRedirect('/login');
        $this->assertGuest();

        $this->actingAs($this->staff('admin'))->post("/staff/akun/{$target->id}/status", ['active' => true]);
        $this->actingAs($target->fresh())->get('/staff')->assertOk();
    }

    public function test_resets_and_edit_work_and_are_audited(): void
    {
        $target = $this->staff('program');
        $this->actingAs($this->staff('admin'));

        $this->post("/staff/akun/{$target->id}/reset-sandi");
        $this->assertTrue(Hash::check(session('issued.password'), $target->fresh()->password));
        $this->assertFalse(Hash::check('password', $target->fresh()->password));
        $this->assertTrue($target->fresh()->must_change_password);

        $this->post("/staff/akun/{$target->id}/reset-2fa");
        $this->assertNull($target->fresh()->two_factor_secret);

        $this->put("/staff/akun/{$target->id}", ['name' => 'Nama Baru', 'email' => $target->email, 'role' => 'Pusat Data'])->assertSessionHasNoErrors();
        $this->assertSame(['Pusat Data'], $target->fresh()->getRoleNames()->all());

        $this->put("/staff/akun/{$target->id}", ['name' => 'X', 'email' => 'ketua@gnota.example', 'role' => 'Program'])->assertSessionHasErrors('email');
        foreach (['staff_password_reset', 'staff_2fa_reset', 'staff_updated'] as $action) {
            $this->assertDatabaseHas('audit_logs', ['action' => $action, 'auditable_id' => (string) $target->id]);
        }
    }

    public function test_admin_cannot_lock_themselves_out(): void
    {
        $admin = $this->staff('admin');
        $this->actingAs($admin);
        $this->post("/staff/akun/{$admin->id}/status", ['active' => false])->assertSessionHas('error');
        $this->post("/staff/akun/{$admin->id}/reset-sandi")->assertSessionHas('error');
        $this->post("/staff/akun/{$admin->id}/reset-2fa")->assertSessionHas('error');
        $this->put("/staff/akun/{$admin->id}", ['name' => 'A', 'email' => $admin->email, 'role' => 'Program'])->assertSessionHas('error');
        $this->assertNull($admin->fresh()->deactivated_at);
        $this->assertTrue($admin->fresh()->hasRole('Super Admin'));
    }
}
