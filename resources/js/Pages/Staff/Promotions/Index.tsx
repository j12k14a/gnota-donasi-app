import React from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface Preview {
  academic_year: string;
  promoted_count: number;
  graduated_count: number;
  total_count: number;
  history_locked: boolean;
}

interface PromotionRow {
  id: number;
  academic_year: string;
  promoted_count: number;
  graduated_count: number;
  status: string;
}

export default function PromotionsIndex({ preview, promotions }: { preview: Preview; promotions: PromotionRow[] }) {
  return (
    <StaffLayout title="Naik Kelas Tahunan">
      <Head title="Naik Kelas" />
      <div className="space-y-6">
        <div className="card space-y-4">
          <h2 className="font-extrabold text-gnota-navy">Pratinjau TA {preview.academic_year}</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-gnota-surface p-4"><p className="text-xs text-gnota-muted">Akan naik kelas</p><p className="text-2xl font-extrabold tabular-nums">{preview.promoted_count}</p></div>
            <div className="rounded-xl bg-gnota-surface p-4"><p className="text-xs text-gnota-muted">Akan lulus</p><p className="text-2xl font-extrabold tabular-nums">{preview.graduated_count}</p></div>
            <div className="rounded-xl bg-gnota-surface p-4"><p className="text-xs text-gnota-muted">History terkunci</p><p className="text-lg font-extrabold">{preview.history_locked ? 'Ya' : 'Belum'}</p></div>
          </div>
          <button
            type="button"
            disabled={!preview.history_locked}
            onClick={() => router.post('/staff/naik-kelas/jalankan', { academic_year: preview.academic_year })}
            className="btn-primary"
          >
            Jalankan Naik Kelas
          </button>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">TA</th>
                <th scope="col" className="py-2 pr-3 text-right">Naik</th>
                <th scope="col" className="py-2 pr-3 text-right">Lulus</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {promotions.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-3">{p.academic_year}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{p.promoted_count}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{p.graduated_count}</td>
                  <td className="py-3 pr-3 text-xs font-semibold">{p.status}</td>
                  <td className="py-3 text-right">
                    {p.status === 'applied' && (
                      <button type="button" onClick={() => router.post(`/staff/naik-kelas/${p.id}/batalkan`)} className="btn-secondary py-1 px-3 text-xs">
                        Batalkan
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {promotions.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-gnota-muted">Belum ada riwayat naik kelas.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
