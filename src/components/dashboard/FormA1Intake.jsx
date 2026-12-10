import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { aggregateFormASummary, validateStudentRow, formatRupiah } from '../../utils/sopValidators';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import FormA1Modal from '../modals/FormA1Modal';
import {
  Plus,
  Edit3,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Lock,
  Upload,
} from 'lucide-react';

export default function FormA1Intake() {
  const { schools, students, tahunAjaran, commitFormA1, navigateTo, showToast } = useApp();
  const [selectedNpsn, setSelectedNpsn] = useState(schools[0]?.npsn || '20300412');
  const [modalState, setModalState] = useState({ open: false, mode: 'create', school: null });

  const activeSchool = schools.find((s) => s.npsn === selectedNpsn) || schools[0];
  const schoolStudents = useMemo(
    () => students.filter((st) => st.schoolNpsn === activeSchool?.npsn && st.tahunAjaran === tahunAjaran),
    [students, activeSchool, tahunAjaran]
  );

  const summary = useMemo(
    () =>
      aggregateFormASummary(
        schoolStudents,
        activeSchool?.jenjang || 'SD',
        tahunAjaran,
        Boolean(activeSchool?.isBlacklisted)
      ),
    [schoolStudents, activeSchool, tahunAjaran]
  );

  const handleSimulateImport = () => {
    if (!activeSchool) return;
    if (activeSchool.isBlacklisted) {
      showToast('Sekolah diblokir E-2! Tidak dapat menambah calon anak asuh.', 'warning');
      return;
    }
    const seq = students.length + 1;
    const isSd = activeSchool.jenjang === 'SD';
    const nextRow = {
      id: `AA-IMP-${seq}`,
      schoolNpsn: activeSchool.npsn,
      tahunAjaran,
      nisn: `019${String(4400000 + seq)}`,
      nama: `Siswa Impor ${seq} (Simulasi)`,
      gender: seq % 2 === 0 ? 'P' : 'L',
      kelas: isSd ? 'Kelas 3' : 'Kelas 2',
      usia: isSd ? 9 : activeSchool.jenjang === 'SMP' ? 14 : 17,
      tglLahir: isSd ? '2017-04-12' : '2012-06-15',
      agama: 'Islam',
      namaAyah: 'Hendri (Simulasi)',
      pekerjaanOrtu: 'Buruh Tani',
      namaIbu: 'Murni (Simulasi)',
      pekerjaanIbu: 'IRT',
      isAlm: false,
      hasPipPkh: false,
      allocatedCode: null,
      statusSiswa: 'Aktif',
      e2Status: 'Menunggu',
    };

    commitFormA1({
      mode: 'edit',
      schoolRecord: activeSchool,
      studentRows: [...schoolStudents, nextRow],
      diffSummary: { before: { students: schoolStudents.length }, after: { students: schoolStudents.length + 1 } },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Langkah 3 — Usulan Sekolah &amp; Input Form A-1 (Pusat Data)
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Pencatatan data sekolah dengan Referensi Master Wilayah tetap, validasi anti-duplikat NISN, pemblokiran penerima PIP/PKH, dan auto-agregasi Form A.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GnotaButton variant="secondary" size="sm" onClick={() => navigateTo('dashboard', 'master-wilayah')}>
            <MapPin className="w-3.5 h-3.5" /> Lihat Master Wilayah
          </GnotaButton>
          <GnotaButton
            variant="primary"
            size="sm"
            onClick={() => setModalState({ open: true, mode: 'create', school: null })}
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Sekolah Form A-1
          </GnotaButton>
        </div>
      </div>

      {/* Selector Sekolah */}
      <div className="flex flex-wrap items-center gap-2">
        {schools.map((sch) => {
          const active = sch.npsn === activeSchool?.npsn;
          return (
            <button
              key={sch.npsn}
              type="button"
              onClick={() => setSelectedNpsn(sch.npsn)}
              className={`px-3 py-2 rounded-[6px] border text-left text-[12px] transition-colors ${
                active
                  ? 'bg-[#0059a4] text-white border-[#0059a4]'
                  : sch.isBlacklisted
                  ? 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]'
                  : 'bg-white text-[#1e293b] border-[#e2e8f0] hover:bg-[#f0f7ff]'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {sch.nama}
                {sch.isBlacklisted && <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600 text-white">BLOKIR E-2</span>}
              </div>
              <div className={`text-[10.5px] ${active ? 'text-blue-100' : 'text-[#64748b]'}`}>
                {sch.jenjang} · Kec. {sch.kecamatan}, {sch.kabupaten}
              </div>
            </button>
          );
        })}
      </div>

      {activeSchool && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
          {/* Tabel Siswa Form A-1 */}
          <div className="xl:col-span-2 bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#e5e7eb] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-bold text-[#1e293b] flex items-center gap-2">
                  Formulir A-1: {activeSchool.nama}
                  {activeSchool.isBlacklisted && <StatusBadge status="danger">DIBLOKIR FORM E-2</StatusBadge>}
                </h2>
                <p className="text-[11px] text-[#64748b]">
                  {activeSchool.alamat} · Kec. {activeSchool.kecamatan}, {activeSchool.kabupaten}, {activeSchool.provinsi} · Telp: {activeSchool.telp}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <GnotaButton size="xs" variant="secondary" onClick={handleSimulateImport}>
                  <Upload className="w-3 h-3" /> Simulasi Baris Excel
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="primary"
                  onClick={() => setModalState({ open: true, mode: 'edit', school: activeSchool })}
                >
                  <Edit3 className="w-3 h-3" /> Edit Sekolah &amp; Siswa
                </GnotaButton>
              </div>
            </div>

            {activeSchool.isBlacklisted && (
              <div className="m-3 p-3 bg-[#fef2f2] border border-[#fecaca] rounded-[6px] text-[#991b1b] text-[12px] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Sekolah Diblokir dari Usulan Bantuan Tahun Ini</div>
                  <div>{activeSchool.blacklistReason}</div>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11.5px]">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b] text-[11px] font-bold">
                    <th className="py-2 px-3">NISN &amp; Nama Anak</th>
                    <th className="py-2 px-3">Kelas / Usia</th>
                    <th className="py-2 px-3">Tgl Lahir &amp; Agama</th>
                    <th className="py-2 px-3">Orang Tua (Ayah / Ibu)</th>
                    <th className="py-2 px-3">Alokasi / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  {schoolStudents.map((st) => {
                    const check = validateStudentRow(
                      st,
                      students,
                      activeSchool.jenjang,
                      tahunAjaran,
                      Boolean(activeSchool.isBlacklisted)
                    );
                    return (
                      <tr key={st.id} className={check.status === 'ERROR' ? 'bg-red-50/50' : 'hover:bg-[#f0f7ff]/40'}>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#1e293b]">{st.nama}</div>
                          <div className="text-[10.5px] text-[#64748b] tabular-nums">NISN: {st.nisn} ({st.gender})</div>
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">
                          <div className="font-semibold">{st.kelas}</div>
                          <div className="text-[10.5px] text-[#64748b]">{st.usia} thn · {st.statusSiswa || 'Aktif'}</div>
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">
                          <div>{st.tglLahir || '—'}</div>
                          <div className="text-[10.5px] text-[#64748b]">{st.agama}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div>Ayah: {st.namaAyah || '—'} ({st.isAlm ? 'Almarhum' : st.pekerjaanOrtu})</div>
                          <div className="text-[10.5px] text-[#64748b]">Ibu: {st.namaIbu || '—'} ({st.pekerjaanIbu || 'IRT'})</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge
                              status={check.status === 'ERROR' ? 'danger' : check.status === 'WARNING' ? 'warning' : 'verified'}
                            >
                              {check.status === 'VERIFIED' ? (
                                <><CheckCircle2 className="w-3 h-3" /> Lolos SOP</>
                              ) : (
                                check.status
                              )}
                            </StatusBadge>
                            {check.errors.map((er, i) => (
                              <span key={i} className="text-[10px] text-[#dc2626] font-medium">{er}</span>
                            ))}
                            {st.allocatedCode ? (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#0059a4] font-bold">
                                Dialokasi: {st.allocatedCode}
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#64748b]">Bebas / Belum Dialokasi</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Panel Ringkasan Form A (Read-Only) */}
          <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-3">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-2.5">
              <div>
                <h3 className="text-[13px] font-bold text-[#1e293b]">Cover Formulir A (Read-Only)</h3>
                <p className="text-[11px] text-[#64748b]">Auto-agregasi dari baris Form A-1</p>
              </div>
              <Lock className="w-4 h-4 text-[#64748b]" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px]">
              <div className="p-2.5 rounded bg-[#f8fafc] border border-[#e2e8f0]">
                <div className="text-[10.5px] text-[#64748b]">Lolos Validasi SOP</div>
                <div className="text-[18px] font-extrabold text-[#15803d] tabular-nums">{summary.eligibleCount} Anak</div>
              </div>
              <div className="p-2.5 rounded bg-[#f8fafc] border border-[#e2e8f0]">
                <div className="text-[10.5px] text-[#64748b]">Diblokir (PIP/Duplikat/E2)</div>
                <div className="text-[18px] font-extrabold text-[#dc2626] tabular-nums">{summary.blockedCount} Anak</div>
              </div>
            </div>

            <table className="w-full text-[11.5px] border-collapse">
              <thead>
                <tr className="border-b border-[#e2e8f0] text-[#64748b] text-[10.5px]">
                  <th className="py-1.5 text-left">Kelas</th>
                  <th className="py-1.5 text-right">L</th>
                  <th className="py-1.5 text-right">P</th>
                  <th className="py-1.5 text-right">Lolos SOP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                {summary.byGrade.map((g) => (
                  <tr key={g.kelas}>
                    <td className="py-1.5 font-semibold">{g.kelas}</td>
                    <td className="py-1.5 text-right">{g.L}</td>
                    <td className="py-1.5 text-right">{g.P}</td>
                    <td className="py-1.5 text-right font-bold text-[#0059a4]">{g.eligible}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pt-2 border-t border-[#e5e7eb] space-y-1 text-[11.5px] tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Dana Bersih Anak Asuh:</span>
                <span className="font-bold">{formatRupiah(summary.netAidTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Biaya Operasional (n×25rb):</span>
                <span className="font-bold">{formatRupiah(summary.opsFeeTotal)}</span>
              </div>
              <div className="flex justify-between text-[13px] pt-1 border-t border-dashed border-[#e2e8f0]">
                <span className="font-bold text-[#1e293b]">Total Kebutuhan Form A:</span>
                <span className="font-extrabold text-[#0059a4]">{formatRupiah(summary.grossTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <FormA1Modal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialSchool={modalState.school}
        onClose={() => setModalState({ open: false, mode: 'create', school: null })}
      />
    </div>
  );
}
