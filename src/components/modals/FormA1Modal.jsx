import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { validateStudentRow, aggregateFormASummary } from '../../utils/sopValidators';
import { formatRupiah, getTierRates } from '../../utils/gnotaMath';
import GnotaFormModal, { NestedRowModal } from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Plus, Edit3, Trash2, AlertCircle, Lock } from 'lucide-react';

const NPSN_DIRECTORY = {
  '20300412': { nama: 'SDN 02 Karanganyar', jenjang: 'SD', kabupaten: 'Kab. Cilacap', provinsi: 'Jawa Tengah' },
  '20518823': { nama: 'SMPN 3 Turen', jenjang: 'SMP', kabupaten: 'Kab. Malang', provinsi: 'Jawa Timur' },
  '50304918': { nama: 'SMAN 1 Soe (Daerah 3T)', jenjang: 'SMA', kabupaten: 'Kab. Timor Tengah Selatan', provinsi: 'Nusa Tenggara Timur' },
  '60710294': { nama: 'MI Al-Huda Cianjur', jenjang: 'SD', kabupaten: 'Kab. Cianjur', provinsi: 'Jawa Barat' },
};

export default function FormA1Modal({ isOpen, mode = 'create', initialSchool = null, onClose }) {
  const { students, memos, tahunAjaran, tahap, commitFormA1 } = useApp();

  const isLockedByMemo = useMemo(() => {
    if (mode !== 'edit' || !initialSchool) return false;
    return memos.some(
      (m) => m.schoolNpsn === initialSchool.npsn && (m.status === 'Siap Cair' || m.status === 'Terealisasi')
    );
  }, [mode, initialSchool, memos]);

  const buildInitialState = () => {
    if (mode === 'edit' && initialSchool) {
      const roster = students.filter(
        (st) => st.schoolNpsn === initialSchool.npsn && st.tahunAjaran === initialSchool.tahunAjaran
      );
      return {
        npsn: initialSchool.npsn,
        nama: initialSchool.nama,
        jenjang: initialSchool.jenjang,
        kabupaten: initialSchool.kabupaten,
        provinsi: initialSchool.provinsi,
        kepalaSekolah: initialSchool.kepalaSekolah,
        komiteSekolah: 'H. Sutarto',
        lurahDesa: 'Kepala Desa Karanganyar',
        rekening: initialSchool.rekening,
        pdfScan: 'FORM_A_A1_SIGNED_KEPSEK_LURAH.pdf',
        roster: roster.map((r) => ({ ...r })),
      };
    }
    return {
      npsn: '',
      nama: '',
      jenjang: 'SD',
      kabupaten: '',
      provinsi: '',
      kepalaSekolah: '',
      komiteSekolah: '',
      lurahDesa: '',
      rekening: '',
      pdfScan: 'FORM_A_A1_BARU.pdf',
      roster: [
        {
          id: `AA-NEW-${Date.now().toString().slice(-4)}`,
          schoolNpsn: '',
          tahunAjaran,
          nisn: '',
          nama: '',
          gender: 'L',
          kelas: 'Kelas 4',
          usia: 10,
          agama: 'Islam',
          pekerjaanOrtu: 'Buruh Harian',
          isAlm: false,
          hasPipPkh: false,
          allocatedCode: null,
          e2Status: 'Menunggu',
        },
      ],
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitialState);
  const [form, setForm] = useState(buildInitialState);
  const [editingRow, setEditingRow] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const snap = buildInitialState();
      setInitialSnap(snap);
      setForm(snap);
      setEditingRow(null);
    }
  }, [isOpen, mode, initialSchool]);

  const handleNpsnChange = (val) => {
    const match = NPSN_DIRECTORY[val.trim()];
    setForm((prev) => ({
      ...prev,
      npsn: val,
      ...(match ? match : {}),
    }));
  };

  const rates = getTierRates(form.jenjang, tahunAjaran);
  const allOtherStudents = useMemo(
    () => students.filter((s) => !(s.schoolNpsn === form.npsn && s.tahunAjaran === tahunAjaran)),
    [students, form.npsn, tahunAjaran]
  );

  const summary = useMemo(
    () => aggregateFormASummary(form.roster, form.jenjang, tahunAjaran),
    [form.roster, form.jenjang, tahunAjaran]
  );

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const canProceed =
    Boolean(form.npsn.trim() && form.nama.trim() && form.rekening.trim()) &&
    form.roster.length > 0 &&
    summary.blockedCount === 0 &&
    summary.eligibleCount > 0;

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'nama', label: 'Nama Sekolah' },
        { key: 'jenjang', label: 'Jenjang Pendidikan' },
        { key: 'rekening', label: 'Rekening Sekolah' },
        { key: 'kepalaSekolah', label: 'Kepala Sekolah' },
        { key: 'komiteSekolah', label: 'Ketua Komite' },
        { key: 'lurahDesa', label: 'Lurah / Kepala Desa' },
        { key: 'pdfScan', label: 'Scan PDF Form A/A-1' },
        { key: 'roster', label: 'Daftar Anak Asuh (Form A-1)', type: 'array', unitAmount: rates.grossUnit, itemNoun: 'siswa' },
      ]),
    [initialSnap, form, rates.grossUnit]
  );

  const handleSave = () => {
    const normalizedRoster = form.roster.map((r) => ({
      ...r,
      schoolNpsn: form.npsn,
      tahunAjaran,
    }));
    const schoolRecord = {
      npsn: form.npsn,
      nama: form.nama,
      jenjang: form.jenjang,
      kabupaten: form.kabupaten || 'Kab. Cilacap',
      provinsi: form.provinsi || 'Jawa Tengah',
      kepalaSekolah: form.kepalaSekolah,
      rekening: form.rekening,
      tahunAjaran,
      tahap,
      statusFormA: 'Terverifikasi',
      muslimOnlyEligible: initialSchool?.muslimOnlyEligible ?? true,
      submittedAt: '2026-08-12',
    };
    commitFormA1({
      mode,
      schoolRecord,
      studentRows: normalizedRoster,
      diffSummary: {
        before: mode === 'edit' ? { studentCount: initialSnap.roster.length } : null,
        after: { studentCount: normalizedRoster.length, netAidTotal: summary.netAidTotal },
      },
    });
    onClose();
  };

  return (
    <>
      <GnotaFormModal
        isOpen={isOpen}
        mode={mode}
        title={mode === 'edit' ? `Edit Formulir A & A-1 — ${form.nama || form.npsn}` : 'Input Usulan Baru Formulir A & A-1'}
        subtitle={`Tarif terkunci ${tahunAjaran}: ${form.jenjang} = ${formatRupiah(rates.netAid)} Net + ${formatRupiah(rates.opsFee)} Ops (${formatRupiah(rates.grossUnit)}/AA)`}
        isDirty={isDirty}
        isPaused={Boolean(editingRow)}
        canProceedToStep2={canProceed}
        onClose={onClose}
        onConfirmSave={handleSave}
        diffRows={diffRows}
        validationBanner={
          isLockedByMemo ? (
            <div className="p-3 rounded-[8px] bg-[#fef3c7] border border-[#fde68a] text-[#b45309] font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                Terkunci Finansial SOP: Sekolah ini sudah terhubung dengan Memo Ketua yang disahkan/dicairkan. Jenjang &amp; kuota finansial dikunci; perbaikan ejaan nama/alamat &amp; PDF tetap diizinkan.
              </span>
            </div>
          ) : summary.blockedCount > 0 ? (
            <div className="p-3 rounded-[8px] bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] font-semibold flex items-center gap-2" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Terdapat {summary.blockedCount} baris siswa yang diblokir SOP (duplikat NISN atau penerima PIP/PKH).</span>
            </div>
          ) : null
        }
        impactSummary={
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div>
              <div className="text-[#64748b]">Anak Asuh Layak</div>
              <div className="text-[14px] font-bold text-[#15803d]">{summary.eligibleCount} Anak</div>
            </div>
            <div>
              <div className="text-[#64748b]">Kantong 1: Net Aid</div>
              <div className="text-[14px] font-bold text-[#1e293b]">{formatRupiah(summary.netAidTotal)}</div>
            </div>
            <div>
              <div className="text-[#64748b]">Kantong 2: Operasional</div>
              <div className="text-[14px] font-bold text-[#1e293b]">{formatRupiah(summary.opsFeeTotal)}</div>
            </div>
            <div>
              <div className="text-[#64748b]">Total Bruto Form A</div>
              <div className="text-[14px] font-bold text-[#0059a4]">{formatRupiah(summary.grossTotal)}</div>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput
            label={<span>NPSN Sekolah (Auto-Fill) <ModifiedTag visible={form.npsn !== initialSnap.npsn} /></span>}
            value={form.npsn}
            disabled={mode === 'edit'}
            onChange={(e) => handleNpsnChange(e.target.value)}
            placeholder="Contoh: 20300412"
            tabular
          />
          <GnotaInput
            label={<span>Nama Sekolah <ModifiedTag visible={form.nama !== initialSnap.nama} /></span>}
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="SDN / SMPN / SMAN..."
          />
          <div>
            <label className="block text-[12px] font-semibold text-[#1e293b] mb-1">
              Jenjang (Terkunci Tarif) <ModifiedTag visible={form.jenjang !== initialSnap.jenjang} />
            </label>
            <select
              value={form.jenjang}
              disabled={isLockedByMemo}
              onChange={(e) => setForm({ ...form, jenjang: e.target.value })}
              className={`w-full px-2.5 py-1.5 text-[12px] border rounded-[4px] ${
                isLockedByMemo ? 'bg-[#f1f5f9] text-[#94a3b8] cursor-not-allowed' : 'bg-white border-[#e2e8f0]'
              }`}
            >
              <option value="SD">SD / Sederajat (225k + 25k)</option>
              <option value="SMP">SMP / Sederajat (275k + 25k)</option>
              <option value="SMA">SMA / SMK (425k + 25k)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput
            label={<span>Rekening Sekolah <ModifiedTag visible={form.rekening !== initialSnap.rekening} /></span>}
            value={form.rekening}
            disabled={isLockedByMemo}
            onChange={(e) => setForm({ ...form, rekening: e.target.value })}
            tabular
          />
          <GnotaInput
            label={<span>Kepala Sekolah <ModifiedTag visible={form.kepalaSekolah !== initialSnap.kepalaSekolah} /></span>}
            value={form.kepalaSekolah}
            onChange={(e) => setForm({ ...form, kepalaSekolah: e.target.value })}
          />
          <GnotaInput
            label={<span>Scan PDF Form A/A-1 <ModifiedTag visible={form.pdfScan !== initialSnap.pdfScan} /></span>}
            value={form.pdfScan}
            onChange={(e) => setForm({ ...form, pdfScan: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <GnotaInput
            label={<span>Ketua Komite Sekolah <ModifiedTag visible={form.komiteSekolah !== initialSnap.komiteSekolah} /></span>}
            value={form.komiteSekolah}
            onChange={(e) => setForm({ ...form, komiteSekolah: e.target.value })}
          />
          <GnotaInput
            label={<span>Lurah / Kepala Desa <ModifiedTag visible={form.lurahDesa !== initialSnap.lurahDesa} /></span>}
            value={form.lurahDesa}
            onChange={(e) => setForm({ ...form, lurahDesa: e.target.value })}
          />
        </div>

        {/* Inline Student Roster */}
        <div className="border border-[#e5e7eb] rounded-[8px] overflow-hidden">
          <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between">
            <span className="font-bold text-[#1e293b]">
              Roster Siswa Form A-1 ({form.roster.length} Baris)
            </span>
            <GnotaButton
              size="xs"
              variant="secondary"
              disabled={isLockedByMemo}
              onClick={() =>
                setEditingRow({
                  isNew: true,
                  id: `AA-${Date.now().toString().slice(-5)}`,
                  schoolNpsn: form.npsn,
                  tahunAjaran,
                  nisn: '',
                  nama: '',
                  gender: 'L',
                  kelas: form.jenjang === 'SD' ? 'Kelas 4' : form.jenjang === 'SMP' ? 'Kelas 7' : 'Kelas 10',
                  usia: form.jenjang === 'SD' ? 10 : form.jenjang === 'SMP' ? 13 : 16,
                  agama: 'Islam',
                  pekerjaanOrtu: '',
                  isAlm: false,
                  hasPipPkh: false,
                  allocatedCode: null,
                  e2Status: 'Menunggu',
                })
              }
            >
              <Plus className="w-3 h-3" /> Tambah Siswa
            </GnotaButton>
          </div>
          <div className="overflow-x-auto max-h-56">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
                <tr>
                  <th className="py-1.5 px-2.5">NISN</th>
                  <th className="py-1.5 px-2.5">Nama Siswa</th>
                  <th className="py-1.5 px-2.5">Kelas / Usia</th>
                  <th className="py-1.5 px-2.5">Ortu</th>
                  <th className="py-1.5 px-2.5">Validasi SOP</th>
                  <th className="py-1.5 px-2.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {form.roster.map((row) => {
                  const chk = validateStudentRow(row, [...allOtherStudents, ...form.roster], form.jenjang, tahunAjaran);
                  return (
                    <tr key={row.id} className="hover:bg-[#f0f7ff]">
                      <td className="py-1.5 px-2.5 tabular-nums">{row.nisn || '—'}</td>
                      <td className="py-1.5 px-2.5 font-semibold">{row.nama || '—'}</td>
                      <td className="py-1.5 px-2.5 tabular-nums">{row.kelas} ({row.usia} thn)</td>
                      <td className="py-1.5 px-2.5">{row.isAlm ? 'Almarhum (Terkunci)' : row.pekerjaanOrtu}</td>
                      <td className="py-1.5 px-2.5">
                        {chk.status === 'VERIFIED' && <StatusBadge status="verified">Layak</StatusBadge>}
                        {chk.status === 'WARNING' && <StatusBadge status="warning">{chk.warnings[0]}</StatusBadge>}
                        {chk.status === 'ERROR' && <StatusBadge status="error">{chk.errors[0]}</StatusBadge>}
                      </td>
                      <td className="py-1.5 px-2.5 text-center space-x-1">
                        <button
                          type="button"
                          onClick={() => setEditingRow({ ...row, isNew: false })}
                          className="p-1 text-[#0059a4] hover:bg-[#e0effe] rounded-[4px]"
                          aria-label={`Edit ${row.nama}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {!isLockedByMemo && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, roster: prev.roster.filter((r) => r.id !== row.id) }))
                            }
                            className="p-1 text-[#b91c1c] hover:bg-[#fee2e2] rounded-[4px]"
                            aria-label={`Hapus ${row.nama}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </GnotaFormModal>

      {/* Nested Row Sub-Modal for Single Student Row */}
      <NestedRowModal
        isOpen={Boolean(editingRow)}
        title={editingRow?.isNew ? 'Tambah Baris Siswa Form A-1' : `Edit Siswa — ${editingRow?.nama || ''}`}
        onClose={() => setEditingRow(null)}
        onSave={() => {
          const { isNew, ...cleanRow } = editingRow;
          setForm((prev) => ({
            ...prev,
            roster: isNew
              ? [...prev.roster, cleanRow]
              : prev.roster.map((r) => (r.id === cleanRow.id ? cleanRow : r)),
          }));
          setEditingRow(null);
        }}
      >
        {editingRow && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <GnotaInput
                label="NISN / NIK"
                value={editingRow.nisn}
                onChange={(e) => setEditingRow({ ...editingRow, nisn: e.target.value })}
                tabular
              />
              <GnotaInput
                label="Nama Lengkap Siswa"
                value={editingRow.nama}
                onChange={(e) => setEditingRow({ ...editingRow, nama: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">L/P</label>
                <select
                  value={editingRow.gender}
                  onChange={(e) => setEditingRow({ ...editingRow, gender: e.target.value })}
                  className="w-full px-2 py-1.5 border border-[#e2e8f0] rounded-[4px]"
                >
                  <option value="L">L</option>
                  <option value="P">P</option>
                </select>
              </div>
              <GnotaInput
                label="Kelas"
                value={editingRow.kelas}
                onChange={(e) => setEditingRow({ ...editingRow, kelas: e.target.value })}
              />
              <GnotaInput
                label="Usia (thn)"
                type="number"
                value={editingRow.usia}
                onChange={(e) => setEditingRow({ ...editingRow, usia: Number(e.target.value) })}
                tabular
              />
            </div>
            <GnotaInput
              label="Pekerjaan Orang Tua"
              value={editingRow.isAlm ? 'Almarhum' : editingRow.pekerjaanOrtu}
              disabled={editingRow.isAlm}
              onChange={(e) => setEditingRow({ ...editingRow, pekerjaanOrtu: e.target.value })}
            />
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={editingRow.isAlm}
                  onChange={(e) =>
                    setEditingRow({
                      ...editingRow,
                      isAlm: e.target.checked,
                      pekerjaanOrtu: e.target.checked ? 'Almarhum' : '',
                    })
                  }
                />
                <span>Orang Tua Almarhum (Kunci &ldquo;Almarhum&rdquo;)</span>
              </label>
              <label className="flex items-center gap-2 font-semibold text-[#b91c1c]">
                <input
                  type="checkbox"
                  checked={editingRow.hasPipPkh}
                  onChange={(e) => setEditingRow({ ...editingRow, hasPipPkh: e.target.checked })}
                />
                <span>Penerima PIP/PKH (Blokir SOP)</span>
              </label>
            </div>
          </div>
        )}
      </NestedRowModal>
    </>
  );
}
