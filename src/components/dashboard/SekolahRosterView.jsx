import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import FormA1Modal from '../modals/FormA1Modal';
import { Search, Plus, Edit3 } from 'lucide-react';

export default function SekolahRosterView() {
  const { schools, students } = useApp();
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [modalState, setModalState] = useState({ open: false, mode: 'create', school: null });

  const filteredStudents = students.filter((st) => {
    const school = schools.find((s) => s.npsn === st.schoolNpsn);
    const matchTier = tierFilter === 'ALL' || school?.jenjang === tierFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      st.nama.toLowerCase().includes(q) ||
      st.nisn.includes(q) ||
      (school?.nama || '').toLowerCase().includes(q);
    return matchTier && matchQ;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Direktori Sekolah Mitra &amp; Roster Anak Asuh
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Daftar sekolah terverifikasi beserta status alokasi Kode OTA dan penyaluran Form E-2.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', school: null })}
        >
          <Plus className="w-3.5 h-3.5" />
          Input Usulan Form A/A-1
        </GnotaButton>
      </div>

      {/* School Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {schools.map((s) => {
          const count = students.filter((st) => st.schoolNpsn === s.npsn).length;
          return (
            <div key={s.npsn} className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#0059a4] tabular-nums">NPSN {s.npsn}</span>
                <StatusBadge status="verified">{s.jenjang}</StatusBadge>
              </div>
              <div className="text-[14px] font-bold text-[#1e293b]">{s.nama}</div>
              <div className="text-[11px] text-[#64748b]">
                {s.kabupaten}, {s.provinsi}
              </div>
              <div className="pt-2 border-t border-[#e5e7eb] flex items-center justify-between text-[11px]">
                <span className="font-semibold tabular-nums">{count} Anak Asuh</span>
                <div className="flex items-center gap-1.5">
                  {s.muslimOnlyEligible && <StatusBadge status="info">Layak Zakat</StatusBadge>}
                  <button
                    type="button"
                    onClick={() => setModalState({ open: true, mode: 'edit', school: s })}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#e2e8f0] text-[#0059a4] font-semibold hover:bg-[#f0f7ff]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Student Roster Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e5e7eb] flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa, NISN, atau sekolah..."
              className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#e2e8f0] rounded-[4px]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {['ALL', 'SD', 'SMP', 'SMA'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTierFilter(t)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border transition-colors duration-150 ${
                  tierFilter === t
                    ? 'bg-[#0059a4] text-white border-[#0059a4]'
                    : 'bg-white text-[#64748b] border-[#e2e8f0] hover:bg-[#f0f7ff]'
                }`}
              >
                {t === 'ALL' ? 'Semua Jenjang' : t}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">NISN</th>
                <th className="py-2.5 px-4 font-semibold">Nama Anak Asuh</th>
                <th className="py-2.5 px-4 font-semibold">Sekolah (Jenjang)</th>
                <th className="py-2.5 px-4 font-semibold">Kelas / Usia</th>
                <th className="py-2.5 px-4 font-semibold">Kode Alokasi</th>
                <th className="py-2.5 px-4 font-semibold">Status E-2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {filteredStudents.map((st) => {
                const school = schools.find((s) => s.npsn === st.schoolNpsn);
                return (
                  <tr key={st.id} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                    <td className="py-2.5 px-4 tabular-nums font-medium">{st.nisn}</td>
                    <td className="py-2.5 px-4 font-semibold text-[#1e293b]">
                      {st.nama}{' '}
                      {st.isAlm && <span className="text-[10px] text-[#64748b]">(Yatim/Almarhum)</span>}
                    </td>
                    <td className="py-2.5 px-4">
                      {school?.nama} <span className="text-[#64748b]">({school?.jenjang})</span>
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {st.kelas} · {st.usia} thn
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {st.allocatedCode ? (
                        <StatusBadge status="info">{st.allocatedCode}</StatusBadge>
                      ) : (
                        <StatusBadge status="neutral">Belum Dialokasi</StatusBadge>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge
                        status={
                          st.e2Status === 'Diterima'
                            ? 'verified'
                            : st.e2Status === 'Belum Diambil'
                              ? 'error'
                              : 'warning'
                        }
                      >
                        {st.e2Status || 'Menunggu'}
                      </StatusBadge>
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
