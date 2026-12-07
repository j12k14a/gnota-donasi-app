import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { validateStudentRow, aggregateFormASummary, formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import FormA1Modal from '../modals/FormA1Modal';
import {
  Plus,
  FileSpreadsheet,
  Download,
  Lock,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  X,
  Edit3,
} from 'lucide-react';

const SIMULATED_EXCEL_BATCH = [
  {
    nisn: '0094128899',
    nama: 'Ahmad Maulana',
    gender: 'L',
    kelas: 'Kelas 4',
    usia: 10,
    agama: 'Islam',
    pekerjaanOrtu: 'Buruh Bangunan',
    isAlm: false,
    hasPipPkh: false,
  },
  {
    nisn: '0094128810', // Intentional duplicate of Siti Aminah
    nama: 'Siti Aminah (Duplikat)',
    gender: 'P',
    kelas: 'Kelas 5',
    usia: 11,
    agama: 'Islam',
    pekerjaanOrtu: 'Buruh Tani',
    isAlm: false,
    hasPipPkh: false,
  },
  {
    nisn: '0094128901',
    nama: 'Rina Marlina',
    gender: 'P',
    kelas: 'Kelas 6',
    usia: 15, // Age outlier for SD
    agama: 'Islam',
    pekerjaanOrtu: 'Almarhum',
    isAlm: true,
    hasPipPkh: false,
  },
  {
    nisn: '0094128902',
    nama: 'Dedi Kurniawan',
    gender: 'L',
    kelas: 'Kelas 3',
    usia: 9,
    agama: 'Islam',
    pekerjaanOrtu: 'Nelayan',
    isAlm: false,
    hasPipPkh: true, // PIP/PKH blocker
  },
];

export default function FormA1Intake() {
  const { schools, students, setStudents, tahunAjaran, showToast, logAuditEvent } = useApp();
  const [selectedNpsn, setSelectedNpsn] = useState(schools[0]?.npsn || '20300412');
  const [excelModalOpen, setExcelModalOpen] = useState(false);
  const [formModal, setFormModal] = useState({ open: false, mode: 'create' });

  const activeSchool = schools.find((s) => s.npsn === selectedNpsn) || schools[0];
  const schoolRows = useMemo(
    () => students.filter((s) => s.schoolNpsn === activeSchool.npsn && s.tahunAjaran === tahunAjaran),
    [students, activeSchool.npsn, tahunAjaran]
  );

  // SOP Rule: Formulir A summary is 100% read-only auto-aggregated from Form A-1 rows
  const formASummary = useMemo(
    () => aggregateFormASummary(schoolRows, activeSchool.jenjang, tahunAjaran),
    [schoolRows, activeSchool.jenjang, tahunAjaran]
  );

  const handleUpdateRow = (rowId, field, value) => {
    setStudents((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        const updated = { ...r, [field]: value };
        // SOP Guardrail: Checking Alm auto-locks parent occupation to "Almarhum"
        if (field === 'isAlm') {
          updated.pekerjaanOrtu = value ? 'Almarhum' : '';
        }
        return updated;
      })
    );
  };

  const handleAddRow = () => {
    const newId = `AA-${Date.now().toString().slice(-5)}`;
    const defaultGrade =
      activeSchool.jenjang === 'SD' ? 'Kelas 4' : activeSchool.jenjang === 'SMP' ? 'Kelas 7' : 'Kelas 10';
    const defaultAge = activeSchool.jenjang === 'SD' ? 10 : activeSchool.jenjang === 'SMP' ? 13 : 16;

    setStudents((prev) => [
      ...prev,
      {
        id: newId,
        schoolNpsn: activeSchool.npsn,
        tahunAjaran,
        nisn: '',
        nama: '',
        gender: 'L',
        kelas: defaultGrade,
        usia: defaultAge,
        agama: 'Islam',
        pekerjaanOrtu: '',
        isAlm: false,
        hasPipPkh: false,
        allocatedCode: null,
        e2Status: 'Menunggu',
      },
    ]);
  };

  const handleDeleteRow = (rowId) => {
    setStudents((prev) => prev.filter((r) => r.id !== rowId));
  };

  const handleImportSimulatedExcel = () => {
    const imported = SIMULATED_EXCEL_BATCH.map((item, idx) => ({
      ...item,
      id: `AA-XLS-${Date.now().toString().slice(-4)}-${idx}`,
      schoolNpsn: activeSchool.npsn,
      tahunAjaran,
      allocatedCode: null,
      e2Status: 'Menunggu',
    }));
    setStudents((prev) => [...prev, ...imported]);
    logAuditEvent(
      'IMPORT_FORM_A1_EXCEL',
      `${activeSchool.nama} (${activeSchool.npsn})`,
      { count: schoolRows.length },
      { count: schoolRows.length + imported.length }
    );
    setExcelModalOpen(false);
    showToast(`${imported.length} baris dari Excel berhasil dimuat ke tabel validasi SOP.`, 'info');
  };

  const handleSubmitFormA = () => {
    if (formASummary.blockedCount > 0) return;
    logAuditEvent(
      'SUBMIT_FORM_A_A1',
      `${activeSchool.nama} (${activeSchool.npsn})`,
      { statusFormA: activeSchool.statusFormA },
      { statusFormA: 'Terverifikasi', eligibleCount: formASummary.eligibleCount }
    );
    showToast(
      `Formulir A & A-1 ${activeSchool.nama} (${formASummary.eligibleCount} AA layak) tersimpan & terverifikasi.`,
      'success'
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Stage 1 — Pengajuan Formulir A &amp; A-1 (Usulan Program Sekolah)
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Validasi otomatis duplikat NISN/NIK, blokir penerima PIP/PKH, kunci pekerjaan &ldquo;Almarhum&rdquo;, dan deteksi anomali usia.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GnotaButton
            variant="secondary"
            size="sm"
            onClick={() => setFormModal({ open: true, mode: 'edit' })}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Sekolah (Modal)
          </GnotaButton>
          <GnotaButton
            variant="secondary"
            size="sm"
            onClick={() => setFormModal({ open: true, mode: 'create' })}
          >
            <Plus className="w-3.5 h-3.5" />
            Input Baru (Modal)
          </GnotaButton>
          <GnotaButton
            variant="secondary"
            size="sm"
            onClick={() => showToast('Simulasi unduh: Template_Form_A1_GNOTA.xlsx', 'info')}
          >
            <Download className="w-3.5 h-3.5" />
            Unduh Template .xlsx
          </GnotaButton>
          <GnotaButton variant="primary" size="sm" onClick={() => setExcelModalOpen(true)}>
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Simulasi Unggah Excel (.xlsx)
          </GnotaButton>
        </div>
      </div>

      {/* 70% / 30% Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 70% (8 cols): School Identity + Form A-1 Roster */}
        <div className="xl:col-span-8 space-y-4">
          {/* School Identity Card */}
          <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 grid grid-cols-1 sm:grid-cols-4 gap-3 text-[12px]">
            <div className="sm:col-span-2">
              <label htmlFor="school-select" className="block text-[11px] font-semibold text-[#64748b] mb-1">
                Pilih Sekolah Mitra (NPSN)
              </label>
              <select
                id="school-select"
                value={selectedNpsn}
                onChange={(e) => setSelectedNpsn(e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12px] font-semibold bg-white border border-[#e2e8f0] rounded-[4px] text-[#1e293b]"
              >
                {schools.map((s) => (
                  <option key={s.npsn} value={s.npsn}>
                    {s.npsn} — {s.nama} ({s.jenjang})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#64748b]">Wilayah &amp; Jenjang</div>
              <div className="font-bold text-[#1e293b] mt-1">
                {activeSchool.kabupaten}, {activeSchool.provinsi}
              </div>
              <div className="text-[11px] text-[#0059a4] font-semibold">Jenjang {activeSchool.jenjang}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#64748b]">Rekening Sekolah</div>
              <div className="font-semibold text-[#1e293b] tabular-nums mt-1">{activeSchool.rekening}</div>
              <div className="text-[11px] text-[#64748b]">KS: {activeSchool.kepalaSekolah}</div>
            </div>
          </div>

          {/* Inline Form A-1 Table */}
          <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#e5e7eb] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-[14px] font-bold text-[#1e293b]">
                  Daftar Calon Anak Asuh (`Formulir A-1`)
                </h2>
                <StatusBadge status="info">{schoolRows.length} Baris</StatusBadge>
              </div>
              <GnotaButton variant="secondary" size="xs" onClick={handleAddRow}>
                <Plus className="w-3.5 h-3.5" />
                Tambah Baris Siswa
              </GnotaButton>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
                    <th className="py-2 px-2.5 font-semibold">NISN / NIK</th>
                    <th className="py-2 px-2.5 font-semibold">Nama Siswa</th>
                    <th className="py-2 px-2.5 font-semibold">L/P</th>
                    <th className="py-2 px-2.5 font-semibold">Kelas</th>
                    <th className="py-2 px-2.5 font-semibold">Usia</th>
                    <th className="py-2 px-2.5 font-semibold">Pekerjaan Ortu</th>
                    <th className="py-2 px-2.5 font-semibold text-center">Alm</th>
                    <th className="py-2 px-2.5 font-semibold text-center">PIP/PKH</th>
                    <th className="py-2 px-2.5 font-semibold">Validasi SOP</th>
                    <th className="py-2 px-2.5 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  {schoolRows.map((row) => {
                    const check = validateStudentRow(row, students, activeSchool.jenjang, tahunAjaran);
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors duration-150 ${
                          check.status === 'ERROR'
                            ? 'bg-[#fef2f2]'
                            : check.status === 'WARNING'
                              ? 'bg-[#fffbeb]'
                              : 'hover:bg-[#f0f7ff]'
                        }`}
                      >
                        <td className="py-2 px-2.5">
                          <input
                            type="text"
                            aria-label="NISN Siswa"
                            value={row.nisn}
                            onChange={(e) => handleUpdateRow(row.id, 'nisn', e.target.value)}
                            placeholder="10 digit NISN"
                            className="w-28 px-2 py-1 text-[12px] tabular-nums bg-white border border-[#e2e8f0] rounded-[4px]"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          <input
                            type="text"
                            aria-label="Nama Siswa"
                            value={row.nama}
                            onChange={(e) => handleUpdateRow(row.id, 'nama', e.target.value)}
                            placeholder="Nama lengkap"
                            className="w-36 px-2 py-1 text-[12px] bg-white border border-[#e2e8f0] rounded-[4px]"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          <select
                            aria-label="Jenis Kelamin"
                            value={row.gender}
                            onChange={(e) => handleUpdateRow(row.id, 'gender', e.target.value)}
                            className="px-1.5 py-1 text-[12px] bg-white border border-[#e2e8f0] rounded-[4px]"
                          >
                            <option value="L">L</option>
                            <option value="P">P</option>
                          </select>
                        </td>
                        <td className="py-2 px-2.5">
                          <input
                            type="text"
                            aria-label="Kelas"
                            value={row.kelas}
                            onChange={(e) => handleUpdateRow(row.id, 'kelas', e.target.value)}
                            className="w-20 px-2 py-1 text-[12px] bg-white border border-[#e2e8f0] rounded-[4px]"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          <input
                            type="number"
                            aria-label="Usia"
                            value={row.usia}
                            onChange={(e) => handleUpdateRow(row.id, 'usia', Number(e.target.value))}
                            className="w-14 px-2 py-1 text-[12px] tabular-nums bg-white border border-[#e2e8f0] rounded-[4px]"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          <input
                            type="text"
                            aria-label="Pekerjaan Orang Tua"
                            value={row.isAlm ? 'Almarhum' : row.pekerjaanOrtu}
                            disabled={row.isAlm}
                            onChange={(e) => handleUpdateRow(row.id, 'pekerjaanOrtu', e.target.value)}
                            className={`w-32 px-2 py-1 text-[12px] border rounded-[4px] ${
                              row.isAlm
                                ? 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0] cursor-not-allowed font-semibold'
                                : 'bg-white border-[#e2e8f0]'
                            }`}
                          />
                        </td>
                        <td className="py-2 px-2.5 text-center">
                          <input
                            type="checkbox"
                            aria-label="Almarhum"
                            checked={row.isAlm}
                            onChange={(e) => handleUpdateRow(row.id, 'isAlm', e.target.checked)}
                            className="w-4 h-4 accent-[#0059a4]"
                          />
                        </td>
                        <td className="py-2 px-2.5 text-center">
                          <input
                            type="checkbox"
                            aria-label="Penerima PIP atau PKH"
                            checked={row.hasPipPkh}
                            onChange={(e) => handleUpdateRow(row.id, 'hasPipPkh', e.target.checked)}
                            className="w-4 h-4 accent-[#b91c1c]"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          {check.status === 'VERIFIED' && (
                            <StatusBadge status="verified">
                              <CheckCircle2 className="w-3 h-3" /> Layak
                            </StatusBadge>
                          )}
                          {check.status === 'WARNING' && (
                            <div className="space-y-0.5">
                              <StatusBadge status="warning">
                                <AlertTriangle className="w-3 h-3" /> Anomali Usia
                              </StatusBadge>
                              <div className="text-[10px] text-[#b45309]">{check.warnings[0]}</div>
                            </div>
                          )}
                          {check.status === 'ERROR' && (
                            <div className="space-y-0.5">
                              <StatusBadge status="error">
                                <AlertCircle className="w-3 h-3" /> Diblokir SOP
                              </StatusBadge>
                              <div className="text-[10px] text-[#b91c1c] font-medium">{check.errors[0]}</div>
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.id)}
                            aria-label={`Hapus ${row.nama || 'baris'}`}
                            className="p-1 text-[#64748b] hover:text-[#b91c1c] rounded-[4px]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 30% (4 cols): Sticky Read-Only Formulir A Summary */}
        <aside className="xl:col-span-4 bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-4 sticky top-20">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
            <div>
              <h2 className="text-[14px] font-bold text-[#1e293b]">
                Ringkasan `Formulir A` (Read-Only)
              </h2>
              <p className="text-[11px] text-[#64748b]">
                Diagregasi otomatis 100% dari baris Form A-1.
              </p>
            </div>
            <Lock className="w-4 h-4 text-[#0059a4]" aria-label="Terkunci Otomatis" />
          </div>

          <table className="w-full text-[12px] border-collapse">
            <thead>
              <tr className="border-b border-[#e5e7eb] text-[#64748b]">
                <th className="py-1.5 text-left font-semibold">Kelas</th>
                <th className="py-1.5 text-right font-semibold">L</th>
                <th className="py-1.5 text-right font-semibold">P</th>
                <th className="py-1.5 text-right font-semibold">Total</th>
                <th className="py-1.5 text-right font-semibold">Layak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
              {formASummary.byGrade.map((g) => (
                <tr key={g.kelas}>
                  <td className="py-1.5 font-medium text-[#1e293b]">{g.kelas}</td>
                  <td className="py-1.5 text-right">{g.L}</td>
                  <td className="py-1.5 text-right">{g.P}</td>
                  <td className="py-1.5 text-right">{g.total}</td>
                  <td className="py-1.5 text-right font-bold text-[#15803d]">{g.eligible}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-3 rounded-[8px] bg-[#f8fafc] border border-[#e2e8f0] space-y-1.5 text-[12px]">
            <div className="flex justify-between">
              <span className="text-[#64748b]">Total Layak Disalurkan:</span>
              <span className="font-bold text-[#15803d] tabular-nums">{formASummary.eligibleCount} Anak</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">Diblokir SOP (Duplikat/PIP):</span>
              <span className="font-bold text-[#b91c1c] tabular-nums">{formASummary.blockedCount} Anak</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">Peringatan Anomali Usia:</span>
              <span className="font-bold text-[#b45309] tabular-nums">{formASummary.warningCount} Anak</span>
            </div>
          </div>

          <div className="p-3 rounded-[8px] bg-[#f0f7ff] border border-[#b9dffe] space-y-1.5 text-[12px]">
            <div className="font-bold text-[#0059a4]">
              Kalkulator Kebutuhan Dana ({activeSchool.jenjang} · {tahunAjaran})
            </div>
            <div className="flex justify-between tabular-nums">
              <span>Net Aid Anak Asuh:</span>
              <span className="font-bold">{formatRupiah(formASummary.netAidTotal)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>Biaya Operasional (25rb/AA):</span>
              <span className="font-bold">{formatRupiah(formASummary.opsFeeTotal)}</span>
            </div>
            <div className="pt-1.5 border-t border-[#b9dffe] flex justify-between font-bold text-[#0059a4] tabular-nums">
              <span>Total Kebutuhan Bruto:</span>
              <span>{formatRupiah(formASummary.grossTotal)}</span>
            </div>
          </div>

          {formASummary.blockedCount > 0 && (
            <div className="p-2.5 rounded-[4px] bg-[#fee2e2] text-[#b91c1c] text-[11px] font-semibold flex items-center gap-2" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Perbaiki atau hapus {formASummary.blockedCount} baris yang diblokir SOP sebelum verifikasi.</span>
            </div>
          )}

          <GnotaButton
            variant="primary"
            size="md"
            className="w-full"
            disabled={formASummary.blockedCount > 0 || formASummary.eligibleCount === 0}
            onClick={handleSubmitFormA}
          >
            Verifikasi &amp; Kunci Formulir A/A-1
          </GnotaButton>
        </aside>
      </div>

      {/* Simulated Excel (.xlsx) Bulk Upload Preview Modal */}
      {excelModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="excel-modal-title"
        >
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-3xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 id="excel-modal-title" className="text-[16px] font-bold text-[#1e293b]">
                  Pratinjau Impor Massal Excel (`Formulir_A1_Batch.xlsx`)
                </h3>
                <p className="text-[12px] text-[#64748b]">
                  Simulasi parsing `.xlsx` dengan pemeriksaan pagar pengaman SOP sebelum masuk ke roster.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExcelModalOpen(false)}
                className="p-1 text-[#64748b] hover:bg-[#f0f7ff] rounded-[4px]"
                aria-label="Tutup pratinjau Excel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto border border-[#e5e7eb] rounded-[8px]">
              <table className="w-full text-left text-[12px] border-collapse">
                <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
                  <tr>
                    <th className="py-2 px-3">NISN</th>
                    <th className="py-2 px-3">Nama Siswa</th>
                    <th className="py-2 px-3">Kelas / Usia</th>
                    <th className="py-2 px-3">Hasil Validasi SOP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  {SIMULATED_EXCEL_BATCH.map((r, i) => {
                    const chk = validateStudentRow(
                      { ...r, id: `preview-${i}`, tahunAjaran },
                      students,
                      activeSchool.jenjang,
                      tahunAjaran
                    );
                    return (
                      <tr key={r.nisn + i}>
                        <td className="py-2 px-3 tabular-nums">{r.nisn}</td>
                        <td className="py-2 px-3 font-medium">{r.nama}</td>
                        <td className="py-2 px-3 tabular-nums">
                          {r.kelas} ({r.usia} thn)
                        </td>
                        <td className="py-2 px-3">
                          {chk.status === 'VERIFIED' && <StatusBadge status="verified">Layak Impor</StatusBadge>}
                          {chk.status === 'WARNING' && (
                            <StatusBadge status="warning">{chk.warnings[0]}</StatusBadge>
                          )}
                          {chk.status === 'ERROR' && (
                            <StatusBadge status="error">{chk.errors[0]}</StatusBadge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2">
              <GnotaButton variant="secondary" onClick={() => setExcelModalOpen(false)}>
                Batal
              </GnotaButton>
              <GnotaButton variant="primary" onClick={handleImportSimulatedExcel}>
                Muat 4 Baris ke Tabel Form A-1
              </GnotaButton>
            </div>
          </div>
        </div>
      )}

      <FormA1Modal
        isOpen={formModal.open}
        mode={formModal.mode}
        initialSchool={formModal.mode === 'edit' ? activeSchool : null}
        onClose={() => setFormModal({ open: false, mode: 'create' })}
      />
    </div>
  );
}
