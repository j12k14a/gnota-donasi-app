import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface SchoolDetail {
  id: number;
  npsn: string;
  name: string;
  level: string;
  academic_year: string;
  province: { name: string };
  regency: { name: string };
  district: { name: string };
}

interface StudentRow {
  id: number;
  nisn: string;
  name: string;
  grade: number;
  gender: string;
  religion: string | null;
  father_name: string | null;
  mother_name: string | null;
  is_pip_pkh: boolean;
  status: string;
}

interface ImportReport {
  imported: number;
  rejected: number;
  errors: Array<{ row: number; nisn: string; reason: string }>;
}

export default function SchoolShow({
  school,
  students,
  importReport,
}: {
  school: SchoolDetail;
  students: StudentRow[];
  importReport?: ImportReport | null;
}) {
  const maxGrade = school.level === 'SD' ? 6 : 3;

  const studentForm = useForm({
    nisn: '',
    name: '',
    grade: 1,
    gender: 'L',
    religion: 'Islam',
    father_name: '',
    mother_name: '',
    is_pip_pkh: false,
  });

  const importForm = useForm({
    file: null as File | null,
  });

  const submitStudent = (e: React.FormEvent) => {
    e.preventDefault();
    studentForm.post(`/staff/sekolah/${school.id}/siswa`, {
      onSuccess: () => studentForm.reset('nisn', 'name', 'father_name', 'mother_name', 'is_pip_pkh'),
    });
  };

  const submitImport = (e: React.FormEvent) => {
    e.preventDefault();
    importForm.post(`/staff/sekolah/${school.id}/siswa/import`, { forceFormData: true });
  };

  return (
    <StaffLayout title={school.name}>
      <Head title={school.name} />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gnota-muted">
            NPSN: <strong className="text-gnota-text font-mono">{school.npsn}</strong> &bull; Jenjang <strong>{school.level}</strong> &bull; {school.district.name}, {school.regency.name}, {school.province.name}
          </div>
          <Link href="/staff/sekolah" className="btn-secondary py-1.5 px-4 text-xs">Kembali</Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 card overflow-x-auto">
            <h2 className="font-extrabold text-gnota-navy mb-3">Daftar Siswa (Form A-1) — {students.length} anak</h2>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gnota-border text-gnota-muted">
                  <th scope="col" className="py-2 pr-3">NISN</th>
                  <th scope="col" className="py-2 pr-3">Nama</th>
                  <th scope="col" className="py-2 pr-3">Kelas</th>
                  <th scope="col" className="py-2 pr-3">L/P</th>
                  <th scope="col" className="py-2 pr-3">Orang Tua</th>
                  <th scope="col" className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gnota-border">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono text-xs">{s.nisn}</td>
                    <td className="py-2.5 pr-3 font-semibold">
                      {s.name}
                      {s.is_pip_pkh && (
                        <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-gnota-warning">
                          PIP/PKH
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{s.grade}</td>
                    <td className="py-2.5 pr-3">{s.gender}</td>
                    <td className="py-2.5 pr-3 text-xs text-gnota-muted">{s.father_name || '-'} / {s.mother_name || '-'}</td>
                    <td className="py-2.5 text-xs font-semibold">{s.status}</td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr><td colSpan={6} className="py-6 text-center text-gnota-muted">Belum ada siswa terdaftar.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-4">
            <form onSubmit={submitStudent} className="card space-y-3">
              <h3 className="font-extrabold text-gnota-navy">Tambah Siswa</h3>
              <input type="text" placeholder="NISN" value={studentForm.data.nisn} onChange={(e) => studentForm.setData('nisn', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" required />
              {studentForm.errors.nisn && <p className="text-xs text-gnota-danger">{studentForm.errors.nisn}</p>}
              <input type="text" placeholder="Nama lengkap" value={studentForm.data.name} onChange={(e) => studentForm.setData('name', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" required />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min={1} max={maxGrade} value={studentForm.data.grade} onChange={(e) => studentForm.setData('grade', Number(e.target.value) || 1)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
                <select value={studentForm.data.gender} onChange={(e) => studentForm.setData('gender', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white">
                  <option value="L">L</option>
                  <option value="P">P</option>
                </select>
              </div>
              <input type="text" placeholder="Nama ayah" value={studentForm.data.father_name} onChange={(e) => studentForm.setData('father_name', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" />
              <input type="text" placeholder="Nama ibu" value={studentForm.data.mother_name} onChange={(e) => studentForm.setData('mother_name', e.target.value)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={studentForm.data.is_pip_pkh} onChange={(e) => studentForm.setData('is_pip_pkh', e.target.checked)} />
                Penerima PIP/PKH
              </label>
              <button type="submit" disabled={studentForm.processing} className="btn-primary w-full">Simpan Siswa</button>
            </form>

            <form onSubmit={submitImport} className="card space-y-3">
              <h3 className="font-extrabold text-gnota-navy">Impor CSV Siswa</h3>
              <p className="text-xs text-gnota-muted">Header: <code>nisn,name,grade,gender,religion,father_name,mother_name,is_pip_pkh</code></p>
              <input type="file" accept=".csv,.txt" onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)} className="w-full text-xs" required />
              <button type="submit" disabled={importForm.processing} className="btn-secondary w-full">Unggah & Impor</button>
              {importReport && importReport.errors.length > 0 && (
                <div className="rounded-xl border border-gnota-danger/30 bg-red-50 p-3 text-xs text-gnota-danger space-y-1">
                  <p className="font-semibold">Baris ditolak ({importReport.rejected}):</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {importReport.errors.map((err, i) => (
                      <li key={i}>Baris {err.row} ({err.nisn || '-'}): {err.reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
