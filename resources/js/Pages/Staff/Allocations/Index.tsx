import React from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface AllocationRow {
  id: number;
  level: string;
  bucket: string;
  child_count: number;
  total_amount: number;
  status: string;
  school: { name: string };
  donation: { donor: { name: string } };
  memo?: { id: number; memo_number: string; status: string; fpd?: { fpd_number: string; status: string } } | null;
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function AllocationsIndex({ allocations }: { allocations: AllocationRow[] }) {
  return (
    <StaffLayout title="Alokasi & Dokumen Penyaluran">
      <Head title="Alokasi" />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-gnota-border text-gnota-muted">
              <th scope="col" className="py-2 pr-3">ID</th>
              <th scope="col" className="py-2 pr-3">OTA</th>
              <th scope="col" className="py-2 pr-3">Sekolah</th>
              <th scope="col" className="py-2 pr-3">Kantong</th>
              <th scope="col" className="py-2 pr-3 text-right">Anak</th>
              <th scope="col" className="py-2 pr-3 text-right">Total</th>
              <th scope="col" className="py-2 pr-3">Status</th>
              <th scope="col" className="py-2 text-right">Dokumen & Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gnota-border">
            {allocations.map((a) => (
              <tr key={a.id}>
                <td className="py-3 pr-3 tabular-nums">#{a.id}</td>
                <td className="py-3 pr-3 font-semibold">{a.donation.donor.name}</td>
                <td className="py-3 pr-3">{a.school.name} ({a.level})</td>
                <td className="py-3 pr-3 text-xs">{a.bucket}</td>
                <td className="py-3 pr-3 text-right tabular-nums">{a.child_count}</td>
                <td className="py-3 pr-3 text-right tabular-nums font-semibold">{rp(a.total_amount)}</td>
                <td className="py-3 pr-3">
                  <span className="rounded-full bg-gnota-chip px-2.5 py-0.5 text-xs font-semibold text-gnota-navy">
                    {a.status}
                  </span>
                </td>
                <td className="py-3 text-right space-x-2">
                  <a href={`/staff/alokasi/${a.id}/mkd`} className="text-xs font-semibold text-gnota-blue underline">MKD</a>
                  <a href={`/staff/alokasi/${a.id}/e2`} className="text-xs font-semibold text-gnota-blue underline">E-2</a>
                  {!a.memo && (
                    <button type="button" onClick={() => router.post(`/staff/alokasi/${a.id}/memo`)} className="btn-secondary py-1 px-2.5 text-xs">
                      Buat Memo
                    </button>
                  )}
                  {a.memo && a.memo.status === 'menunggu_persetujuan' && (
                    <button type="button" onClick={() => router.post(`/staff/memo/${a.memo!.id}/setujui`)} className="btn-primary py-1 px-2.5 text-xs">
                      Setujui Memo
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {allocations.length === 0 && (
              <tr><td colSpan={8} className="py-6 text-center text-gnota-muted">Belum ada alokasi.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </StaffLayout>
  );
}
