<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\StaffAccountService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;

class StaffAccountController extends Controller
{
    public function __construct(private StaffAccountService $accounts) {}

    public function index(Request $request)
    {
        return Inertia::render('Staff/Users/Index', [
            'users' => User::with('roles')->orderByRaw('deactivated_at is not null')->orderBy('name')->get()->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->roles->first()?->name,
                'active' => $u->deactivated_at === null,
                'two_factor' => $u->two_factor_confirmed_at !== null,
                'must_change_password' => $u->must_change_password,
            ]),
            'roles' => Role::orderBy('id')->pluck('name'),
            // Hanya tampil sekali, tepat setelah dibuat.
            'issued' => $request->session()->get('issued'),
        ]);
    }

    public function store(Request $request)
    {
        [$user, $password] = $this->accounts->create($this->validated($request));

        return $this->back("Akun {$user->name} berhasil dibuat.")
            ->with('issued', ['email' => $user->email, 'password' => $password]);
    }

    public function update(Request $request, User $user)
    {
        $this->accounts->update($user, $this->validated($request, $user));

        return $this->back("Akun {$user->name} berhasil diubah.");
    }

    public function resetPassword(User $user)
    {
        $password = $this->accounts->resetPassword($user);

        return $this->back("Kata sandi {$user->name} berhasil direset.")
            ->with('issued', ['email' => $user->email, 'password' => $password]);
    }

    public function resetTwoFactor(User $user)
    {
        $this->accounts->resetTwoFactor($user);

        return $this->back("2FA {$user->name} direset. Aktivasi ulang diminta saat masuk berikutnya.");
    }

    public function setStatus(Request $request, User $user)
    {
        $active = (bool) $request->validate(['active' => 'required|boolean'])['active'];
        $this->accounts->setActive($user, $active);

        return $this->back("Akun {$user->name} ".($active ? 'diaktifkan lagi.' : 'dinonaktifkan.'));
    }

    private function back(string $message)
    {
        return redirect()->route('staff.users.index')->with('success', $message);
    }

    private function validated(Request $request, ?User $user = null): array
    {
        // Login memakai huruf kecil (fortify.lowercase_usernames).
        $request->merge(['email' => Str::lower(trim((string) $request->input('email')))]);

        return $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user)],
            'role' => ['required', 'string', Rule::exists('roles', 'name')],
        ], [
            'email.unique' => 'Email ini sudah dipakai akun lain.',
            'email.email' => 'Format email tidak valid.',
            'required' => 'Nama, email, dan peran wajib diisi.',
        ]);
    }
}
