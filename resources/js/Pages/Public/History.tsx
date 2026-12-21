import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

interface HistoryRow {
  id: number;
  academic_year: string;
  stage: number;
  level: string;
  school_count: number;
  student_count: number;
  total_amount: number;
  province: { name: string };
}

interface ProvinceOpt {
  id: number;
  name: string;
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function PublicHistory({
  histories,
  provinces,
  summary,
  filters,
}: {
  histories: HistoryRow[];
  provinces: ProvinceOpt[];
  summary: { schools: number; students: number; amount: number };
  filters: { academic_year: string; level: string; province_id: string };
}) {
  const [level, setLevel] = useState(filters?.level ?? '');
  const [provinceId, setProvinceId] = useState(filters?.province_id ?? '');

  const applyFilters = (nextLevel: string, nextProvince: string) => {
    setLevel(nextLevel);
    setProvinceId(nextProvince);
    const params: Record<string, string> = {};
    if (nextLevel) params.level = nextLevel;
    if (nextProvince) params.province_id = nextProvince;
    router.get('/penyaluran', params, { preserveState: true });
  };

  return (
    <PublicLayout>
      <Head title="History Penyaluran" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gnota-navy">History Penyaluran</h1>
          <p className="text-sm text-gnota-muted mt-1">Hanya menampilkan data agregat yang sudah dikunci tanpa identitas anak.</p>
        </div>

        <div className="card flex flex-wrap gap-4 items-end">
          <div>
            <label htmlFor="filter-level" className="block text-xs font-semibold text-gnota-muted mb-1">Jenjang</label>
            <select
              id="filter-level"
              value={level}
              onChange={(e) => applyFilters(e.target.value, provinceId)}
              className="rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
            >
              <option value="">Semua jenjang</option>
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
            </select>
          </div>
          <div>
            <label htmlFor="filter-province" className="block text-xs font-semibold text-gnota-muted mb-1">Provinsi</label>
            <select
              id="filter-province"
              value={provinceId}
              onChange={(e) => applyFilters(level, e.target.value)}
              className="rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
            >
              <option value="">Semua provinsi</option>
              {provinces.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="card"><p className="text-xs text-gnota-muted">Sekolah mitra</p><p className="text-3xl font-extrabold text-gnota-navy tabular-nums mt-1">{summary.schools}</p></div>
          <div className="card"><p className="text-xs text-gnota-muted">Anak dibantu</p><p className="text-3xl font-extrabold text-gnota-navy tabular-nums mt-1">{summary.students}</p></div>
          <div className="card"><p className="text-xs text-gnota-muted">Total dana</p><p className="text-2xl font-extrabold text-gnota-blue tabular-nums mt-1">{rp(summary.amount)}</p></div>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">Tahun Ajaran</th>
                <th scope="col" className="py-2 pr-3">Tahap</th>
                <th scope="col" className="py-2 pr-3">Provinsi</th>
                <th scope="col" className="py-2 pr-3">Jenjang</th>
                <th scope="col" className="py-2 pr-3 text-right">Sekolah</th>
                <th scope="col" className="py-2 pr-3 text-right">Anak</th>
                <th scope="col" className="py-2 text-right">Dana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {histories.map((h) => (
                <tr key={h.id}>
                  <td className="py-3 pr-3">{h.academic_year}</td>
                  <td className="py-3 pr-3 tabular-nums">{h.stage}</td>
                  <td className="py-3 pr-3 font-semibold">{h.province.name}</td>
                  <td className="py-3 pr-3">{h.level}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{h.school_count}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{h.student_count}</td>
                  <td className="py-3 text-right tabular-nums font-semibold">{rp(h.total_amount)}</td>
                </tr>
              ))}
              {histories.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-gnota-muted">Belum ada history penyaluran yang dikunci.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PublicLayout>
  );
}
