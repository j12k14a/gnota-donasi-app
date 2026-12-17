import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import FormA1Modal from '../modals/FormA1Modal';
import { Building2, Search, Plus, Edit3, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function SekolahRosterView() {
  const { schools, students, tahunAjaran } = useApp();
  const [selectedNpsn, setSelectedNpsn] = useState('ALL');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalState, setModalState] = useState({ open: false, mode: 'create', school: null });

  const filteredStudents = students.filter((st) => {
    const matchSchool = selectedNpsn === 'ALL' || st.schoolNpsn === selectedNpsn;
    const matchStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'FREE' && !st.allocatedCode && st.statusSiswa !== 'Lulus') ||
      (statusFilter === 'ALLOCATED' && Boolean(st.allocatedCode)) ||
      (statusFilter === 'GRADUATED' && st.statusSiswa === 'Lulus');
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      st.nama.toLowerCase().includes(q) ||
      st.nisn.toLowerCase().includes(q) ||
      (st.namaAyah || '').toLowerCase().includes(q);
    return matchSchool && matchStatus && matchQ;
  });

  const schoolMap = Object.fromEntries(schools.map((s) => [s.npsn, s]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Data Sekolah &amp; Roster Anak Asuh Nasional
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Daftar sekolah mitra per Provinsi/Kabupaten/Kecamatan beserta status kelayakan E-2 dan histori kelas anak asuh ({tahunAjaran}).
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', school: null })}
        >
          <Plus className="w-3.5 h-3.5" /> Tambah Sekolah Form A-1
        </GnotaButton>
      </div>

      {/* Kartu Sekolah */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {schools.map((sch) => {
          const count = students.filter((st) => st.schoolNpsn === sch.npsn).length;
          const active = selectedNpsn === sch.npsn;
          return (
            <div
              key={sch.npsn}
              onClick={() => setSelectedNpsn(active ? 'ALL' : sch.npsn)}
              className={`bg-white border rounded-[8px] p-4 shadow-1 cursor-pointer transition-all ${
                active
                  ? 'border-[#0E4172] ring-2 ring-[#C6DAEC]'
                  : sch.isBlacklisted
                  ? 'border-[#F0C2C2] bg-[#FCF0F0]/40'
                  : 'border-[#E6E2D8] hover:border-[#0E4172]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-[#0E4172]">{sch.jenjang} · NPSN {sch.npsn}</div>
                  <div className="text-[13px] font-bold text-[#1C1917] mt-0.5">{sch.nama}</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setModalState({ open: true, mode: 'edit', school: sch });
                  }}
                  className="p-1 text-[#78716C] hover:text-[#0E4172]"
                  title="Edit Sekolah"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-[11px] text-[#78716C] mt-1.5">
                Kec. {sch.kecamatan}, {sch.kabupaten}, {sch.provinsi}
              </div>
              <div className="text-[10.5px] text-[#78716C]">Kepsek: {sch.kepalaSekolah} · Telp: {sch.telp || '—'}</div>
              <div className="mt-3 flex items-center justify-between">
                {sch.isBlacklisted ? (
                  <StatusBadge status="danger">
                    <AlertTriangle className="w-3 h-3" /> Diblokir E-2
                  </StatusBadge>
                ) : (
                  <StatusBadge status="verified">
                    <CheckCircle2 className="w-3 h-3" /> {sch.statusFormA}
                  </StatusBadge>
                )}
                <span className="text-[11px] font-bold text-[#1C1917] tabular-nums">{count} Siswa</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabel Roster Siswa */}
      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa, NISN, nama ayah..."
              className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#ECE8DF] rounded-[4px]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'Semua Siswa' },
              { id: 'FREE', label: 'Bebas / Siap Dibantu' },
              { id: 'ALLOCATED', label: 'Sudah Dialokasi OTA' },
              { id: 'GRADUATED', label: 'Lulus' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border ${
                  statusFilter === t.id
                    ? 'bg-[#0E4172] text-white border-[#0E4172]'
                    : 'bg-white text-[#78716C] border-[#ECE8DF]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] font-bold">
                <th className="py-2.5 px-4">Nama Anak Asuh</th>
                <th className="py-2.5 px-4">Sekolah &amp; Wilayah</th>
                <th className="py-2.5 px-4">Kelas &amp; Tahun Ajaran</th>
                <th className="py-2.5 px-4">Orang Tua (Ayah / Ibu)</th>
                <th className="py-2.5 px-4">Status Alokasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {filteredStudents.map((st) => {
                const sch = schoolMap[st.schoolNpsn];
                return (
                  <tr key={st.id} className="hover:bg-[#EEF4FA]/40">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-[#1C1917]">{st.nama}</div>
                      <div className="text-[10.5px] text-[#78716C] tabular-nums">
                        NISN: {st.nisn} · {st.gender} · {st.usia} thn · {st.tglLahir || '—'}
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#1C1917] flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#0E4172]" />
                        {sch?.nama || st.schoolNpsn}
                      </div>
                      <div className="text-[10.5px] text-[#78716C]">
                        Kec. {sch?.kecamatan}, {sch?.kabupaten}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">
                      <div className="font-bold text-[#0E4172]">{st.kelas}</div>
                      <div className="text-[10.5px] text-[#78716C]">{st.tahunAjaran} · {st.statusSiswa || 'Aktif'}</div>
                    </td>
                    <td className="py-2.5 px-4 text-[11px] text-[#57534E]">
                      <div>Ayah: {st.namaAyah || '—'} ({st.isAlm ? 'Almarhum' : st.pekerjaanOrtu})</div>
                      <div>Ibu: {st.namaIbu || '—'} ({st.pekerjaanIbu || 'IRT'})</div>
                    </td>
                    <td className="py-2.5 px-4">
                      {st.statusSiswa === 'Lulus' ? (
                        <StatusBadge status="neutral">Sudah Lulus</StatusBadge>
                      ) : st.allocatedCode ? (
                        <StatusBadge status="verified">OTA: {st.allocatedCode}</StatusBadge>
                      ) : (
                        <StatusBadge status="info">Bebas (Siap Dibantu)</StatusBadge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <FormA1Modal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialSchool={modalState.school}
        onClose={() => setModalState({ open: false, mode: 'create', school: null })}
      />
    </div>
  );
}
