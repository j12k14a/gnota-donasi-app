<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StaffAccountService
{
    /** @return array{0: User, 1: string} akun baru dan kata sandi sementaranya */
    public function create(array $data): array
    {
        $password = $this->temporaryPassword();

        $user = DB::transaction(function () use ($data, $password) {
            $user = new User(['name' => $data['name'], 'email' => $data['email'], 'password' => $password]);
            $user->forceFill(['must_change_password' => true, 'email_verified_at' => now()])->save();
            $user->syncRoles([$data['role']]);
            AuditLog::record('staff_created', $user, null, $this->snapshot($user));

            return $user;
        });

        return [$user, $password];
    }

    public function update(User $user, array $data): void
    {
        if ($user->is(Auth::user()) && ! $user->hasRole($data['role'])) {
            throw new \LogicException('Peran akun Anda sendiri hanya bisa diubah oleh Super Admin lain.');
        }

        DB::transaction(function () use ($user, $data) {
            $before = $this->snapshot($user);
            $user->update(['name' => $data['name'], 'email' => $data['email']]);
            $user->syncRoles([$data['role']]);
            AuditLog::record('staff_updated', $user, $before, $this->snapshot($user));
        });
    }

    public function resetPassword(User $user): string
    {
        $this->forbidSelf($user, 'Ganti kata sandi Anda sendiri lewat menu Kata Sandi.');
        $password = $this->temporaryPassword();

        DB::transaction(function () use ($user, $password) {
            $user->forceFill(['password' => $password, 'must_change_password' => true])->save();
            $this->endSessions($user);
            AuditLog::record('staff_password_reset', $user);
        });

        return $password;
    }

    public function resetTwoFactor(User $user): void
    {
        $this->forbidSelf($user, 'Atur 2FA Anda sendiri lewat menu Keamanan 2FA.');

        DB::transaction(function () use ($user) {
            $user->forceFill([
                'two_factor_secret' => null,
                'two_factor_recovery_codes' => null,
                'two_factor_confirmed_at' => null,
            ])->save();
            $this->endSessions($user);
            AuditLog::record('staff_2fa_reset', $user);
        });
    }

    public function setActive(User $user, bool $active): void
    {
        // Karena tidak bisa menonaktifkan diri sendiri, selalu tersisa satu Super Admin aktif.
        $this->forbidSelf($user, 'Akun Anda sendiri tidak bisa dinonaktifkan.');

        DB::transaction(function () use ($user, $active) {
            $user->forceFill(['deactivated_at' => $active ? null : now()])->save();
            if (! $active) {
                $this->endSessions($user);
            }
            AuditLog::record($active ? 'staff_activated' : 'staff_deactivated', $user);
        });
    }

    private function forbidSelf(User $user, string $message): void
    {
        if ($user->is(Auth::user())) {
            throw new \LogicException($message);
        }
    }

    private function temporaryPassword(): string
    {
        return Str::password(14, symbols: false);
    }

    private function endSessions(User $user): void
    {
        $user->forceFill(['remember_token' => Str::random(60)])->save();

        if (config('session.driver') === 'database') {
            DB::connection(config('session.connection'))->table(config('session.table'))->where('user_id', $user->id)->delete();
        }
    }

    private function snapshot(User $user): array
    {
        return ['name' => $user->name, 'email' => $user->email, 'role' => $user->getRoleNames()->first()];
    }
}
