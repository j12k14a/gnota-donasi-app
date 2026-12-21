import React from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface HistoryRow {
  id: number;
  academic_year: string;
  stage: number;
  level: string;
  school_count: number;
  student_count: number;
  total_amount: number;
  is_locked: boolean;
  province: { name: string };
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function StaffHistoryIndex({ histories, activeYear }: { histories: HistoryRow[]; activeYear: string }) {
  return (
    <StaffLayout title="History Penyaluran">
      <Head title="History Penyaluran" />
      <div className="space-y-4">
        <div className="flex gap-3">
          <button type="button" onClick={() => router.post('/staff/history/generate', { academic_year: activeYear, stage: 1 })} className="btn-secondary">
            Generate TA {activeYear} Tahap 1
          </button>
          <button type="button" onClick={() => router.post('/staff/history/lock', { academic_year: activeYear, stage: 1 })} className="btn-primary">
            Kunci & Publikasikan
          </button>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">TA</th>
                <th scope="col" className="py-2 pr-3">Tahap</th>
                <th scope="col" className="py-2 pr-3">Provinsi</th>
                <th scope="col" className="py-2 pr-3">Jenjang</th>
                <th scope="col" className="py-2 pr-3 text-right">Anak</th>
                <th scope="col" className="py-2 pr-3 text-right">Dana</th>
                <th scope="col" className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {histories.map((h) => (
                <tr key={h.id}>
                  <td className="py-3 pr-3">{h.academic_year}</td>
                  <td className="py-3 pr-3 tabular-nums">{h.stage}</td>
                  <td className="py-3 pr-3 font-semibold">{h.province.name}</td>
                  <td className="py-3 pr-3">{h.level}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{h.student_count}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{rp(h.total_amount)}</td>
                  <td className="py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${h.is_locked ? 'bg-green-50 text-gnota-success' : 'bg-amber-50 text-gnota-warning'}`}>
                      {h.is_locked ? 'Terkunci' : 'Draf'}
                    </span>
                  </td>
                </tr>
              ))}
              {histories.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-gnota-muted">Belum ada history.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
