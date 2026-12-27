<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\PasswordUpdateResponse as PasswordUpdateResponseContract;

class PasswordUpdateResponse implements PasswordUpdateResponseContract
{
    public function toResponse($request)
    {
        $route = $request->user()->two_factor_confirmed_at ? 'staff.dashboard' : 'staff.security.two-factor';

        return redirect()->route($route)->with('success', 'Kata sandi berhasil diganti.');
    }
}
