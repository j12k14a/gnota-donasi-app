import React from 'react';
import { Head } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface SummaryProps {
  stats: {
    provinces: number;
    rates: number;
    users: number;
    auditLogs: number;
  };
}

export default function Dashboard({ stats }: SummaryProps) {
  const cards = [
    { label: 'Provinsi terdaftar', value: stats.provinces },
    { label: 'Tarif paket aktif', value: stats.rates },
    { label: 'Akun staf', value: stats.users },
    { label: 'Entri audit log', value: stats.auditLogs },
  ];

  return (
    <StaffLayout title="Dashboard">
      <Head title="Dashboard Staf" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-xs font-semibold text-gnota-muted">{c.label}</p>
            <p className="text-3xl font-extrabold text-gnota-navy mt-2 tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="font-extrabold text-gnota-navy">Status Fondasi (Fase 1)</h2>
        <p className="text-sm text-gnota-muted mt-1">
          Autentikasi 2FA, peran dan hak akses (6 peran), audit log append-only, master wilayah, pengaturan, dan tarif paket per tahun ajaran sudah aktif.
        </p>
      </div>
    </StaffLayout>
  );
}
