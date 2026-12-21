import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface Props {
  enabled: boolean;
  qrCodeSvg: string | null;
}

export default function TwoFactor({ enabled, qrCodeSvg }: Props) {
  const [code, setCode] = useState('');

  const enable = () => router.post('/user/two-factor-authentication');
  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    router.post('/user/confirmed-two-factor-authentication', { code });
  };
  const disable = () => router.delete('/user/two-factor-authentication');

  return (
    <StaffLayout title="Keamanan 2FA">
      <Head title="Keamanan 2FA" />
      <div className="card max-w-xl space-y-4">
        <h2 className="font-extrabold text-lg text-gnota-navy">Autentikasi Dua Langkah (TOTP)</h2>
        <p className="text-sm text-gnota-muted">
          Semua staf wajib mengaktifkan 2FA untuk mengakses modul operasional GNOTA.
        </p>

        {!enabled && !qrCodeSvg && (
          <button type="button" onClick={enable} className="btn-primary">
            Aktifkan 2FA
          </button>
        )}

        {qrCodeSvg && !enabled && (
          <div className="space-y-4">
            <div className="inline-block p-3 bg-white border border-gnota-border rounded-xl" dangerouslySetInnerHTML={{ __html: qrCodeSvg }} />
            <form onSubmit={confirm} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Kode 6 digit"
                className="flex-1 rounded-xl border border-gnota-border px-4 py-2 text-sm tabular-nums"
                required
              />
              <button type="submit" className="btn-primary">Konfirmasi</button>
            </form>
          </div>
        )}

        {enabled && (
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 border border-gnota-success/30 px-3 py-1 text-xs font-semibold text-gnota-success">
              2FA sudah aktif dan terkonfirmasi
            </span>
            <div>
              <button type="button" onClick={disable} className="btn-secondary">
                Nonaktifkan 2FA
              </button>
            </div>
          </div>
        )}
      </div>
    </StaffLayout>
  );
}
