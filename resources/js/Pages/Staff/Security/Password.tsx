import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

export default function Password() {
  const form = useForm({ current_password: '', password: '', password_confirmation: '' });
  const fields = [
    { key: 'current_password', label: 'Kata sandi saat ini', autoComplete: 'current-password' },
    { key: 'password', label: 'Kata sandi baru (minimal 8 karakter)', autoComplete: 'new-password' },
    { key: 'password_confirmation', label: 'Ulangi kata sandi baru', autoComplete: 'new-password' },
  ] as const;

  return (
    <StaffLayout title="Kata Sandi">
      <Head title="Kata Sandi" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.put('/user/password', { onError: () => form.reset() });
        }}
        className="card max-w-xl space-y-4"
      >
        <h2 className="text-lg font-extrabold text-gnota-navy">Ganti kata sandi</h2>
        {fields.map((f) => (
          <label key={f.key} className="block text-sm font-semibold">
            {f.label}
            <input
              type="password"
              required
              autoComplete={f.autoComplete}
              className="field"
              value={form.data[f.key]}
              onChange={(e) => form.setData(f.key, e.target.value)}
            />
          </label>
        ))}
        <button type="submit" disabled={form.processing} className="btn-primary">Simpan kata sandi</button>
      </form>
    </StaffLayout>
  );
}
