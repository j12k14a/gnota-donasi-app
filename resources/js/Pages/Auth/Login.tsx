import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/login');
  };

  return (
    <div className="min-h-screen bg-gnota-bg flex items-center justify-center px-4">
      <Head title="Masuk Staf" />
      <div className="card w-full max-w-md space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gnota-blue">Yayasan GNOTA</p>
          <h1 className="text-2xl font-extrabold text-gnota-navy mt-1">Masuk Dashboard Staf</h1>
          <p className="text-sm text-gnota-muted mt-1">Gunakan akun staf Anda. Verifikasi 2FA wajib diaktifkan.</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gnota-blue"
              required
            />
            {errors.email && <p className="text-xs text-gnota-danger mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold mb-1">Kata sandi</label>
            <input
              id="password"
              type="password"
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gnota-blue"
              required
            />
            {errors.password && <p className="text-xs text-gnota-danger mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={processing} className="btn-primary w-full">
            {processing ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
