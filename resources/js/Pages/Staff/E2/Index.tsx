import React from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface E2Row {
  id: number;
  allocation_id: number;
  status: string;
  due_date: string | null;
  received_date: string | null;
  school: { id: number; name: string; npsn: string; e2_blocked: boolean };
  allocation: { id: number; donation: { donor: { name: string } } };
}

export default function E2Index({ returns, filterStatus }: { returns: E2Row[]; filterStatus: string }) {
  const filters = [
    { label: 'Semua', value: '' },
    { label: 'Menunggu', value: 'menunggu' },
    { label: 'Kembali', value: 'kembali' },
    { label: 'Tidak kembali', value: 'tidak_kembali' },
  ];

  return (
    <StaffLayout title="Pengembalian E-2 & LIAA">
      <Head title="Pengembalian E-2" />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => router.get('/staff/e2', f.value ? { status: f.value } : {}, { preserveState: true })}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                filterStatus === f.value
                  ? 'bg-gnota-blue text-white border-gnota-blue'
                  : 'bg-white text-gnota-text border-gnota-border'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">Alokasi</th>
                <th scope="col" className="py-2 pr-3">Sekolah</th>
                <th scope="col" className="py-2 pr-3">OTA</th>
                <th scope="col" className="py-2 pr-3">Batas</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {returns.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-3 tabular-nums">#{r.allocation_id}</td>
                  <td className="py-3 pr-3 font-semibold">
                    {r.school.name}
                    {r.school.e2_blocked && (
                      <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-gnota-danger">
                        Diblokir
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-3">{r.allocation.donation.donor.name}</td>
                  <td className="py-3 pr-3 tabular-nums text-xs">{r.due_date?.slice(0, 10) ?? '-'}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      r.status === 'kembali'
                        ? 'bg-green-50 text-gnota-success'
                        : r.status === 'tidak_kembali'
                        ? 'bg-red-50 text-gnota-danger'
                        : 'bg-amber-50 text-gnota-warning'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    {r.status !== 'kembali' && (
                      <button
                        type="button"
                        onClick={() => router.post(`/staff/e2/${r.allocation_id}/kembali`)}
                        className="btn-secondary py-1 px-2.5 text-xs"
                      >
                        Tandai kembali
                      </button>
                    )}
                    {r.status === 'kembali' && (
                      <button
                        type="button"
                        onClick={() => router.post(`/staff/e2/${r.allocation_id}/liaa`)}
                        className="btn-primary py-1 px-2.5 text-xs"
                      >
                        Terbitkan LIAA
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {returns.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-gnota-muted">Belum ada catatan pengembalian E-2.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
