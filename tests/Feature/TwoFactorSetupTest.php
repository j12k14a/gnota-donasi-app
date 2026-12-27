<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorSetupTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_staff_can_turn_on_2fa_and_reach_dashboard(): void
    {
        $this->seed(DatabaseSeeder::class);
        $user = User::where('email', 'program@gnota.example')->firstOrFail();

        $this->actingAs($user)->post('/user/two-factor-authentication')->assertRedirect('/user/confirm-password');

        // Memastikan berkas halamannya benar-benar ada
        $this->get('/user/confirm-password')->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Auth/ConfirmPassword', false));
        $this->assertFileExists(resource_path('js/Pages/Auth/ConfirmPassword.tsx'));

        $this->post('/user/confirm-password', ['password' => 'password'])->assertRedirect();
        $this->from('/staff/security/two-factor')->post('/user/two-factor-authentication')->assertRedirect();

        $code = (new Google2FA)->getCurrentOtp(decrypt($user->fresh()->two_factor_secret));
        $this->post('/user/confirmed-two-factor-authentication', ['code' => $code])->assertSessionHasNoErrors();
        $this->actingAs($user->fresh())->get('/staff')->assertOk();
    }
}
