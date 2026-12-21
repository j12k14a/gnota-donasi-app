import React, { useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface RegionOpt { id: number; name: string; is_3t?: boolean; province_id?: number; regency_id?: number; }
interface SchoolRow {
  id: number;
  npsn: string;
  name: string;
  level: string;
  form_a1_status: string;
  e2_blocked: boolean;
  students_count: number;
  province: { name: string };
  regency: { name: string };
  district: { name: string };
}

export default function SchoolsIndex({
  schools,
  provinces,
  regencies,
  districts,
}: {
  schools: { data: SchoolRow[] };
  provinces: RegionOpt[];
  regencies: RegionOpt[];
  districts: RegionOpt[];
}) {
  const { data, setData, post, processing, reset, errors } = useForm({
    npsn: '',
    name: '',
    level: 'SD',
    province_id: provinces[0]?.id ? String(provinces[0].id) : '',
    regency_id: '',
    district_id: '',
    address: '',
    principal_name: '',
    phone: '',
    muslim_only_eligible: false,
  });

  const filteredRegencies = useMemo(
    () => regencies.filter((r) => String(r.province_id) === data.province_id),
    [regencies, data.province_id]
  );

  const filteredDistricts = useMemo(
    () => districts.filter((d) => String(d.regency_id) === data.regency_id),
    [districts, data.regency_id]
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/staff/sekolah', { onSuccess: () => reset('npsn', 'name', 'address', 'principal_name', 'phone') });
  };

  return (
    <StaffLayout title="Sekolah & Siswa">
      <Head title="Sekolah & Siswa" />
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">NPSN</th>
                <th scope="col" className="py-2 pr-3">Sekolah</th>
                <th scope="col" className="py-2 pr-3">Jenjang</th>
                <th scope="col" className="py-2 pr-3">Wilayah</th>
                <th scope="col" className="py-2 pr-3">Form A-1</th>
                <th scope="col" className="py-2 text-right">Siswa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {schools.data.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-3 font-mono text-xs">{s.npsn}</td>
                  <td className="py-3 pr-3">
                    <Link href={`/staff/sekolah/${s.id}`} className="font-semibold text-gnota-blue hover:underline">
                      {s.name}
                    </Link>
                    {s.e2_blocked && (
                      <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-gnota-danger">
                        Blokir E-2
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-gnota-chip px-2.5 py-0.5 text-xs font-semibold text-gnota-navy">
                      {s.level}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-gnota-muted text-xs">
                    {s.district.name}, {s.regency.name}
                  </td>
                  <td className="py-3 pr-3 text-xs">{s.form_a1_status}</td>
                  <td className="py-3 text-right tabular-nums">{s.students_count}</td>
                </tr>
              ))}
              {schools.data.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-gnota-muted">Belum ada data sekolah.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="card space-y-3">
          <h2 className="font-extrabold text-gnota-navy">Tambah Sekolah</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">NPSN</label>
            <input type="text" value={data.npsn} onChange={(e) => setData('npsn', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" required />
            {errors.npsn && <p className="text-xs text-gnota-danger mt-1">{errors.npsn}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Sekolah</label>
            <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Jenjang</label>
            <select value={data.level} onChange={(e) => setData('level', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white">
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Provinsi</label>
            <select
              value={data.province_id}
              onChange={(e) => setData({ ...data, province_id: e.target.value, regency_id: '', district_id: '' })}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
              required
            >
              <option value="">Pilih Provinsi</option>
              {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Kabupaten/Kota</label>
            <select
              value={data.regency_id}
              onChange={(e) => setData({ ...data, regency_id: e.target.value, district_id: '' })}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
              required
            >
              <option value="">Pilih Kabupaten/Kota</option>
              {filteredRegencies.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Kecamatan</label>
            <select
              value={data.district_id}
              onChange={(e) => setData('district_id', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
              required
            >
              <option value="">Pilih Kecamatan</option>
              {filteredDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={data.muslim_only_eligible} onChange={(e) => setData('muslim_only_eligible', e.target.checked)} />
            Layak menerima alokasi Zakat
          </label>
          <button type="submit" disabled={processing} className="btn-primary w-full">Simpan Sekolah</button>
        </form>
      </div>
    </StaffLayout>
  );
}
