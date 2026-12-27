import React from 'react';
import { Head } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface SummaryProps {
  queue: {
    donationsPending: number;
    allocationsDraft: number;
    memosWaiting: number;
    fpdActive: number;
    e2Waiting: number;
    e2Overdue: number;
    schoolsBlocked: number;
  };
  stats: {
    provinces: number;
    rates: number;
    users: number;
    auditLogs: number;
  };
}

export default function Dashboard({ stats, queue }: SummaryProps) {
  const todo = [
    { label: 'Donasi menunggu verifikasi', value: queue.donationsPending, href: '/staff/donasi', alert: false },
    { label: 'Alokasi masih draf', value: queue.allocationsDraft, href: '/staff/alokasi', alert: false },
    { label: 'Memo menunggu Ketua/Bendahara', value: queue.memosWaiting, href: '/staff/alokasi', alert: false },
    { label: 'FPD berjalan', value: queue.fpdActive, href: '/staff/alokasi', alert: false },
    { label: 'E-2 menunggu kembali', value: queue.e2Waiting, href: '/staff/e2', alert: false },
    { label: 'E-2 lewat jatuh tempo', value: queue.e2Overdue, href: '/staff/e2', alert: queue.e2Overdue > 0 },
    { label: 'Sekolah diblokir', value: queue.schoolsBlocked, href: '/staff/sekolah', alert: queue.schoolsBlocked > 0 },
  ];

  const cards = [
    { label: 'Provinsi terdaftar', value: stats.provinces },
    { label: 'Tarif paket aktif', value: stats.rates },
    { label: 'Akun staf', value: stats.users },
    { label: 'Entri audit log', value: stats.auditLogs },
  ];

  return (
    <StaffLayout title="Dashboard">
      <Head title="Dashboard Staf" />
      <div className="card">
        <h2 className="font-extrabold text-gnota-navy">Antrian kerja</h2>
        <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {todo.map((t) => (
            <a key={t.label} href={t.href} className={`rounded-xl border p-3 ${t.alert ? 'border-gnota-danger bg-gnota-dangerContainer' : 'border-gnota-border bg-gnota-surface'}`}>
              <p className="text-xs font-semibold text-gnota-muted">{t.label}</p>
              <p className="text-2xl font-extrabold text-gnota-navy tabular-nums">{t.value}</p>
            </a>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-xs font-semibold text-gnota-muted">{c.label}</p>
            <p className="text-3xl font-extrabold text-gnota-navy mt-2 tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>
    </StaffLayout>
  );
}
