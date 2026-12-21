import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function TwoFactorChallenge() {
  const { data, setData, post, processing, errors } = useForm({
    code: '',
    recovery_code: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/two-factor-challenge');
  };

  return (
    <div className="min-h-screen bg-gnota-bg flex items-center justify-center px-4">
      <Head title="Verifikasi 2FA" />
      <div className="card w-full max-w-md space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-gnota-navy">Verifikasi Dua Langkah (2FA)</h1>
          <p className="text-sm text-gnota-muted mt-1">
            Masukkan 6 digit kode dari aplikasi authenticator Anda.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="code" className="block text-sm font-semibold mb-1">Kode TOTP</label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              value={data.code}
              onChange={(e) => setData('code', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-gnota-blue"
              placeholder="123456"
            />
            {errors.code && <p className="text-xs text-gnota-danger mt-1">{errors.code}</p>}
          </div>

          <button type="submit" disabled={processing} className="btn-primary w-full">
            Verifikasi
          </button>
        </form>
      </div>
    </div>
  );
}
