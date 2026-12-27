import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
  const { data, setData, post, processing, errors } = useForm({ password: '' });

  return (
    <div className="min-h-screen bg-gnota-bg flex items-center justify-center px-4">
      <Head title="Konfirmasi Kata Sandi" />
      <div className="card w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gnota-navy">Konfirmasi kata sandi</h1>
          <p className="text-sm text-gnota-muted mt-1">Masukkan lagi kata sandi Anda sebelum mengubah pengaturan keamanan.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            post('/user/confirm-password');
          }}
          className="space-y-4"
        >
          <label className="block text-sm font-semibold">
            Kata sandi
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              className="field"
            />
          </label>
          {errors.password && <p role="alert" className="text-xs text-gnota-danger">{errors.password}</p>}
          <button type="submit" disabled={processing} className="btn-primary w-full">Lanjut</button>
        </form>
      </div>
    </div>
  );
}
