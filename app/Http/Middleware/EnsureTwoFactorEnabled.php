<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTwoFactorEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->two_factor_confirmed_at === null) {
            if ($request->routeIs('staff.security.*') || $request->routeIs('logout') || $request->is('user/*')) {
                return $next($request);
            }

            return redirect()->route('staff.security.two-factor')
                ->with('warning', 'Aktifkan verifikasi dua langkah (2FA) sebelum mengakses dashboard staf.');
        }

        return $next($request);
    }
}
