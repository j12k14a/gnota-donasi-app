import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MASTER_PROVINCES,
  getRegenciesByProvince,
  getDistrictsByRegency,
  resolveWilayahNames,
  findWilayahIdsByNames,
} from '../../data/masterWilayah';
import { aggregateFormASummary, validateStudentRow, formatRupiah } from '../../utils/sopValidators';
import GnotaFormModal, { NestedRowModal } from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Plus, Edit3, Trash2, AlertTriangle } from 'lucide-react';

const getClassOptions = (tier) =>
  tier === 'SD' ? ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'] : ['Kelas 1', 'Kelas 2', 'Kelas 3'];

export default function FormA1Modal({ isOpen, mode = 'create', initialSchool = null, onClose }) {
  const { students, tahunAjaran, tahap, commitFormA1 } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialSchool) {
      const ids =
        initialSchool.provinceId && initialSchool.regencyId
          ? {
              provinceId: initialSchool.provinceId,
              regencyId: initialSchool.regencyId,
              districtId: initialSchool.districtId || getDistrictsByRegency(initialSchool.regencyId)[0]?.id || '',
            }
          : findWilayahIdsByNames(initialSchool);

      const schoolStudents = students
        .filter((st) => st.schoolNpsn === initialSchool.npsn && st.tahunAjaran === (initialSchool.tahunAjaran || tahunAjaran))
        .map((st) => ({ ...st }));

      return {
        npsn: initialSchool.npsn,
        nama: initialSchool.nama,
        jenjang: initialSchool.jenjang,
        ...ids,
        alamat: initialSchool.alamat || '',
        dusun: initialSchool.dusun || '',
        rtRw: initialSchool.rtRw || '',
        desa: initialSchool.desa || '',
        kodePos: initialSchool.kodePos || '',
        telp: initialSchool.telp || '',
        emailSekolah: initialSchool.emailSekolah || '',
        statusSekolah: initialSchool.statusSekolah || 'Negeri',
        kepalaSekolah: initialSchool.kepalaSekolah,
        rekening: initialSchool.rekening,
        kantorPosTerdekat: initialSchool.kantorPosTerdekat || '',
        jumlahLembarA1: initialSchool.jumlahLembarA1 || 1,
        tanggalPendataan: initialSchool.tanggalPendataan || initialSchool.submittedAt || new Date().toISOString().split('T')[0],
        signedFormAFile: initialSchool.signedFormAFile || '',
        totalRegisteredStudents: initialSchool.totalRegisteredStudents || schoolStudents.length,
        muslimOnlyEligible: Boolean(initialSchool.muslimOnlyEligible),
        statusFormA: initialSchool.statusFormA || 'Terverifikasi',
        isBlacklisted: Boolean(initialSchool.isBlacklisted),
        blacklistReason: initialSchool.blacklistReason || null,
        submittedAt: initialSchool.submittedAt || new Date().toISOString().split('T')[0],
        studentRows: schoolStudents,
      };
    }

    const defProv = MASTER_PROVINCES[6].id; // Jawa Tengah
    const defReg = getRegenciesByProvince(defProv)[0]?.id || '3301';
    const defDist = getDistrictsByRegency(defReg)[0]?.id || '330101';
    return {
      npsn: '',
      nama: '',
      jenjang: 'SD',
      provinceId: defProv,
      regencyId: defReg,
      districtId: defDist,
      alamat: '',
      dusun: '',
      rtRw: '',
      desa: '',
      kodePos: '',
      telp: '',
      emailSekolah: '',
      statusSekolah: 'Negeri',
      kepalaSekolah: '',
      rekening: '',
      kantorPosTerdekat: '',
      jumlahLembarA1: 1,
      tanggalPendataan: new Date().toISOString().split('T')[0],
      signedFormAFile: '',
      totalRegisteredStudents: 0,
      muslimOnlyEligible: false,
      statusFormA: 'Terverifikasi',
      isBlacklisted: false,
      blacklistReason: null,
      submittedAt: new Date().toISOString().split('T')[0],
      studentRows: [],
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
      setEditingStudent(null);
    }
  }, [isOpen, mode, initialSchool]);

  const regencies = getRegenciesByProvince(form.provinceId);
  const districts = getDistrictsByRegency(form.regencyId);
  const wilayahNames = resolveWilayahNames(form);

  const summary = useMemo(
    () => aggregateFormASummary(form.studentRows, form.jenjang, tahunAjaran, form.isBlacklisted),
    [form.studentRows, form.jenjang, tahunAjaran, form.isBlacklisted]
  );

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const canProceed = Boolean(form.npsn.trim() && form.nama.trim() && form.provinceId && form.regencyId && !form.isBlacklisted);

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'nama', label: 'Nama Sekolah' },
        { key: 'jenjang', label: 'Jenjang' },
        { key: 'alamat', label: 'Alamat Sekolah' },
        { key: 'telp', label: 'Telp Sekolah' },
        { key: 'kepalaSekolah', label: 'Kepala Sekolah' },
        { key: 'rekening', label: 'Rekening Sekolah' },
        { key: 'studentRows', label: 'Daftar Anak Asuh Form A-1', itemNoun: 'siswa' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const names = resolveWilayahNames(form);
    const schoolRecord = {
      npsn: form.npsn.trim(),
      nama: form.nama.trim(),
      jenjang: form.jenjang,
      provinceId: form.provinceId,
      provinsi: names.provinsi,
      regencyId: form.regencyId,
      kabupaten: names.kabupaten,
      districtId: form.districtId,
      kecamatan: names.kecamatan,
      alamat: form.alamat.trim() || '—',
      dusun: form.dusun.trim(),
      rtRw: form.rtRw.trim(),
      desa: form.desa.trim(),
      kodePos: form.kodePos.trim() || '—',
      telp: form.telp.trim() || '—',
      emailSekolah: form.emailSekolah.trim(),
      statusSekolah: form.statusSekolah,
      kepalaSekolah: form.kepalaSekolah.trim() || 'Kepala Sekolah',
      rekening: form.rekening.trim() || 'Belum diisi',
      kantorPosTerdekat: form.kantorPosTerdekat.trim(),
      jumlahLembarA1: Number(form.jumlahLembarA1) || 1,
      tanggalPendataan: form.tanggalPendataan,
      signedFormAFile: form.signedFormAFile.trim(),
      totalRegisteredStudents: Number(form.totalRegisteredStudents) || normalizedStudents.length,
      tahunAjaran,
      tahap,
      statusFormA: form.isBlacklisted ? 'Diblokir E-2' : form.statusFormA,
      muslimOnlyEligible: form.muslimOnlyEligible,
      isBlacklisted: form.isBlacklisted,
      blacklistReason: form.blacklistReason,
      submittedAt: form.submittedAt,
    };

    const normalizedStudents = form.studentRows.map((st) => ({
      ...st,
      schoolNpsn: schoolRecord.npsn,
      tahunAjaran,
      statusSiswa: st.statusSiswa || 'Aktif',
    }));

    commitFormA1({
      mode,
      schoolRecord,
      studentRows: normalizedStudents,
      diffSummary: {
        before: mode === 'edit' ? { nama: initialSnap.nama, students: initialSnap.studentRows.length } : null,
        after: { nama: schoolRecord.nama, students: normalizedStudents.length, wilayah: `${names.kecamatan}, ${names.kabupaten}` },
      },
    });
    onClose();
  };

  return (
    <>
      <GnotaFormModal
        isOpen={isOpen}
        mode={mode}
        title={mode === 'edit' ? `Edit Sekolah & Form A-1 — ${form.nama}` : 'Input Sekolah & Calon Anak Asuh (Form A / A-1)'}
        subtitle="Tim Pusat Data memilih Wilayah dari Master Wilayah tetap dan menginput biodata siswa Form A-1 (Tanggal Lahir, Nama Ayah/Ibu, Pekerjaan, Kelas)."
        isDirty={isDirty}
        isPaused={Boolean(editingStudent)}
        canProceedToStep2={canProceed}
        onClose={onClose}
        onConfirmSave={handleSave}
        diffRows={diffRows}
        impactSummary={
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
            <div>
              <div className="text-[#78716C]">Sekolah &amp; Master Wilayah</div>
              <div className="font-bold text-[#1C1917]">{form.nama} ({form.npsn})</div>
              <div className="text-[11px] text-[#0E4172]">
                Kec. {wilayahNames.kecamatan}, {wilayahNames.kabupaten}, {wilayahNames.provinsi}
              </div>
            </div>
            <div>
              <div className="text-[#78716C]">Agregasi Otomatis Form A</div>
              <div className="font-bold text-[#166534] tabular-nums">
                {summary.eligibleCount} Lolos SOP / {summary.totalSubmitted} Diusulkan
              </div>
            </div>
            <div>
              <div className="text-[#78716C]">Kebutuhan Dana Form A</div>
              <div className="font-bold text-[#0E4172] tabular-nums">{formatRupiah(summary.grossTotal)}</div>
            </div>
          </div>
        }
      >
        {form.isBlacklisted && (
          <div className="p-3 bg-[#FCF0F0] border border-[#F0C2C2] rounded-[6px] text-[#9F2B2B] text-[12px] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Sekolah Diblokir SOP (Form E-2 Tidak Kembali)</div>
              <div>{form.blacklistReason || 'Sekolah ini ditandai tidak mengembalikan Form E-2 tahun lalu dan tidak dapat diusulkan.'}</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput
            label="NPSN Sekolah"
            value={form.npsn}
            disabled={mode === 'edit'}
            onChange={(e) => setForm({ ...form, npsn: e.target.value })}
            placeholder="2030xxxx"
            tabular
          />
          <GnotaInput
            label={<span>Nama Sekolah <ModifiedTag visible={form.nama !== initialSnap.nama} /></span>}
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="SDN / SMPN / SMAN ..."
          />
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">Jenjang Pendidikan</label>
            <select
              value={form.jenjang}
              onChange={(e) => setForm({ ...form, jenjang: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              <option value="SD">SD / MI (Kelas 1–6)</option>
              <option value="SMP">SMP / MTs (Kelas 1–3)</option>
              <option value="SMA">SMA / SMK / MA (Kelas 1–3)</option>
            </select>
          </div>
        </div>

        {/* MASTER WILAYAH FIXED DROPDOWN */}
        <div className="p-3 bg-[#EEF4FA] border border-[#C6DAEC] rounded-[6px] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-bold text-[#0E4172]">
              Lokasi Administratif (Wajib Pilih dari Tabel Master Wilayah Tetap)
            </span>
            {wilayahNames.is3T && <StatusBadge status="warning">Wilayah Prioritas 3T</StatusBadge>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">Provinsi (Dati I)</label>
              <select
                value={form.provinceId}
                onChange={(e) => {
                  const nextProv = e.target.value;
                  const nextRegs = getRegenciesByProvince(nextProv);
                  const firstReg = nextRegs[0]?.id || '';
                  const firstDist = getDistrictsByRegency(firstReg)[0]?.id || '';
                  setForm({ ...form, provinceId: nextProv, regencyId: firstReg, districtId: firstDist });
                }}
                className="w-full px-2 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white text-[12px]"
              >
                {MASTER_PROVINCES.map((p) => (
                  <option key={p.id} value={p.id}>{p.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">Kabupaten / Kota (Dati II)</label>
              <select
                value={form.regencyId}
                onChange={(e) => {
                  const nextReg = e.target.value;
                  const firstDist = getDistrictsByRegency(nextReg)[0]?.id || '';
                  setForm({ ...form, regencyId: nextReg, districtId: firstDist });
                }}
                className="w-full px-2 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white text-[12px]"
              >
                {regencies.map((r) => (
                  <option key={r.id} value={r.id}>{r.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">Kecamatan</label>
              <select
                value={form.districtId}
                onChange={(e) => setForm({ ...form, districtId: e.target.value })}
                className="w-full px-2 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white text-[12px]"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>{d.nama}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <GnotaInput
            label="Alamat Jalan / Nomor Sekolah"
            value={form.alamat}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
            placeholder="Jl. Pendidikan..."
          />
          <GnotaInput
            label="Dusun / RT / RW / Desa"
            value={form.desa}
            onChange={(e) => setForm({ ...form, desa: e.target.value })}
            placeholder="Ds. Sukamaju, RT 02/01"
          />
          <GnotaInput
            label="Nomor Telepon / HP Sekolah"
            value={form.telp}
            onChange={(e) => setForm({ ...form, telp: e.target.value })}
            placeholder="0812-xxxx-xxxx"
            tabular
          />
          <GnotaInput
            label="Email Sekolah & Kode Pos"
            value={form.emailSekolah}
            onChange={(e) => setForm({ ...form, emailSekolah: e.target.value })}
            placeholder="sdn@sekolah.sch.id"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">Status Sekolah</label>
            <select
              value={form.statusSekolah}
              onChange={(e) => setForm({ ...form, statusSekolah: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              <option value="Negeri">Negeri</option>
              <option value="Swasta">Swasta</option>
            </select>
          </div>
          <GnotaInput
            label="Kantor Pos Terdekat"
            value={form.kantorPosTerdekat}
            onChange={(e) => setForm({ ...form, kantorPosTerdekat: e.target.value })}
            placeholder="Kantor Pos Kec..."
          />
          <GnotaInput
            label="Jumlah Lembar A-1 & Total Siswa Terdaftar"
            type="number"
            value={form.jumlahLembarA1}
            onChange={(e) => setForm({ ...form, jumlahLembarA1: Number(e.target.value) })}
            tabular
          />
          <GnotaInput
            label="Tanggal Pendataan & Scan Form A/A-1"
            value={form.signedFormAFile}
            onChange={(e) => setForm({ ...form, signedFormAFile: e.target.value })}
            placeholder="SCAN_FORM_A_A1.pdf"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <GnotaInput
            label="Nama Kepala Sekolah"
            value={form.kepalaSekolah}
            onChange={(e) => setForm({ ...form, kepalaSekolah: e.target.value })}
          />
          <GnotaInput
            label="No. Rekening Resmi Sekolah"
            value={form.rekening}
            onChange={(e) => setForm({ ...form, rekening: e.target.value })}
            tabular
          />
          <GnotaInput
            label="Kode Pos"
            value={form.kodePos}
            onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
            placeholder="53255"
            tabular
          />
          <label className="flex items-center gap-2 text-[11.5px] font-semibold text-[#1C1917] pb-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.muslimOnlyEligible}
              onChange={(e) => setForm({ ...form, muslimOnlyEligible: e.target.checked })}
            />
            Layak Penyaluran Zakat (Muslim)
          </label>
        </div>

        {/* Daftar Siswa Form A-1 */}
        <div className="border border-[#E6E2D8] rounded-[6px] overflow-hidden">
          <div className="px-3 py-2 bg-[#FAF8F3] border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[#1C1917] text-[12px]">
              Daftar Siswa Form A-1 ({form.studentRows.length} siswa · {summary.eligibleCount} lolos SOP)
            </span>
            <GnotaButton
              size="xs"
              variant="secondary"
              onClick={() =>
                setEditingStudent({
                  isNew: true,
                  id: `AA-${Date.now().toString().slice(-4)}`,
                  schoolNpsn: form.npsn,
                  tahunAjaran,
                  nisn: '',
                  nama: '',
                  gender: 'L',
                  kelas: 'Kelas 1',
                  usia: form.jenjang === 'SD' ? 7 : form.jenjang === 'SMP' ? 13 : 16,
                  tglLahir: '2019-05-10',
                  agama: 'Islam',
                  namaAyah: '',
                  pekerjaanOrtu: 'Buruh',
                  namaIbu: '',
                  pekerjaanIbu: 'IRT',
                  isAlm: false,
                  hasPipPkh: false,
                  allocatedCode: null,
                  statusSiswa: 'Aktif',
                  e2Status: 'Menunggu',
                })
              }
            >
              <Plus className="w-3 h-3" /> Tambah Siswa Form A-1
            </GnotaButton>
          </div>
          <div className="overflow-x-auto max-h-56">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] font-bold">
                  <th className="py-1.5 px-2.5">Nama Anak</th>
                  <th className="py-1.5 px-2.5">Kelas &amp; Usia</th>
                  <th className="py-1.5 px-2.5">Orang Tua</th>
                  <th className="py-1.5 px-2.5">Validasi SOP</th>
                  <th className="py-1.5 px-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF]">
                {form.studentRows.map((st) => {
                  const check = validateStudentRow(st, form.studentRows, form.jenjang, tahunAjaran, form.isBlacklisted);
                  return (
                    <tr key={st.id}>
                      <td className="py-1.5 px-2.5">
                        <div className="font-bold text-[#1C1917]">{st.nama}</div>
                        <div className="text-[10px] text-[#78716C] tabular-nums">NISN: {st.nisn} · Lhr: {st.tglLahir || '—'}</div>
                      </td>
                      <td className="py-1.5 px-2.5 tabular-nums">{st.kelas} · {st.usia} thn ({st.gender})</td>
                      <td className="py-1.5 px-2.5 text-[#57534E]">
                        Ayah: {st.namaAyah || '—'} ({st.isAlm ? 'Almarhum' : st.pekerjaanOrtu}) · Ibu: {st.namaIbu || '—'}
                      </td>
                      <td className="py-1.5 px-2.5">
                        <StatusBadge status={check.status === 'ERROR' ? 'danger' : check.status === 'WARNING' ? 'warning' : 'verified'}>
                          {check.status}
                        </StatusBadge>
                      </td>
                      <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                        <button type="button" onClick={() => setEditingStudent({ ...st, isNew: false })} className="text-[#0E4172] p-1">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              studentRows: prev.studentRows.filter((r) => r.id !== st.id),
                            }))
                          }
                          className="text-[#9F2B2B] p-1"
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
      </GnotaFormModal>

      <NestedRowModal
        isOpen={Boolean(editingStudent)}
        title="Input / Edit Biodata Siswa Form A-1"
        onClose={() => setEditingStudent(null)}
        onSave={() => {
          const { isNew, ...clean } = editingStudent;
          setForm((prev) => ({
            ...prev,
            studentRows: isNew ? [...prev.studentRows, clean] : prev.studentRows.map((r) => (r.id === clean.id ? clean : r)),
          }));
          setEditingStudent(null);
        }}
      >
        {editingStudent && (
          <div className="space-y-3 text-[12px]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <GnotaInput
                label="Nama Lengkap Anak Asuh"
                value={editingStudent.nama}
                onChange={(e) => setEditingStudent({ ...editingStudent, nama: e.target.value })}
              />
              <GnotaInput
                label="Nama Panggilan"
                value={editingStudent.namaPanggilan || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, namaPanggilan: e.target.value })}
                placeholder="Nama panggilan"
              />
              <GnotaInput
                label="NISN / NIK Siswa"
                value={editingStudent.nisn}
                onChange={(e) => setEditingStudent({ ...editingStudent, nisn: e.target.value })}
                tabular
              />
            </div>
            <GnotaInput
              label="Tempat Lahir"
              value={editingStudent.tempatLahir || ''}
              onChange={(e) => setEditingStudent({ ...editingStudent, tempatLahir: e.target.value })}
              placeholder="Kota / Kabupaten kelahiran"
            />
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block font-semibold mb-1">Kelas ({form.jenjang})</label>
                <select
                  value={editingStudent.kelas}
                  onChange={(e) => setEditingStudent({ ...editingStudent, kelas: e.target.value })}
                  className="w-full px-2 py-1.5 border border-[#ECE8DF] rounded-[4px]"
                >
                  {getClassOptions(form.jenjang).map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
              <GnotaInput
                label="Usia (Thn)"
                type="number"
                value={editingStudent.usia}
                onChange={(e) => setEditingStudent({ ...editingStudent, usia: Number(e.target.value) })}
                tabular
              />
              <GnotaInput
                label="Tgl Lahir"
                type="date"
                value={editingStudent.tglLahir || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, tglLahir: e.target.value })}
              />
              <div>
                <label className="block font-semibold mb-1">JK &amp; Agama</label>
                <div className="grid grid-cols-2 gap-1">
                  <select
                    value={editingStudent.gender}
                    onChange={(e) => setEditingStudent({ ...editingStudent, gender: e.target.value })}
                    className="px-1 py-1.5 border border-[#ECE8DF] rounded-[4px]"
                  >
                    <option value="L">L</option>
                    <option value="P">P</option>
                  </select>
                  <select
                    value={editingStudent.agama}
                    onChange={(e) => setEditingStudent({ ...editingStudent, agama: e.target.value })}
                    className="px-1 py-1.5 border border-[#ECE8DF] rounded-[4px]"
                  >
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <GnotaInput
                label="Nama Ayah"
                value={editingStudent.namaAyah || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, namaAyah: e.target.value })}
              />
              <GnotaInput
                label="Umur Ayah"
                type="number"
                value={editingStudent.umurAyah || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, umurAyah: e.target.value })}
                tabular
              />
              <GnotaInput
                label="Pekerjaan Ayah / Ortu"
                value={editingStudent.isAlm ? 'Almarhum' : editingStudent.pekerjaanOrtu}
                disabled={editingStudent.isAlm}
                onChange={(e) => setEditingStudent({ ...editingStudent, pekerjaanOrtu: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <GnotaInput
                label="Nama Ibu"
                value={editingStudent.namaIbu || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, namaIbu: e.target.value })}
              />
              <GnotaInput
                label="Umur Ibu"
                type="number"
                value={editingStudent.umurIbu || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, umurIbu: e.target.value })}
                tabular
              />
              <GnotaInput
                label="Pekerjaan Ibu"
                value={editingStudent.pekerjaanIbu || 'IRT'}
                onChange={(e) => setEditingStudent({ ...editingStudent, pekerjaanIbu: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GnotaInput
                label="Alamat Orang Tua (No/RT/RW/Desa/Kec)"
                value={editingStudent.alamatOrtu || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, alamatOrtu: e.target.value })}
                placeholder="RT 01/RW 02, Desa..."
              />
              <GnotaInput
                label="Catatan Tambahan Form A-1"
                value={editingStudent.catatan || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, catatan: e.target.value })}
                placeholder="Catatan kondisi keluarga / yatim"
              />
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingStudent.isAlm)}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      isAlm: e.target.checked,
                      pekerjaanOrtu: e.target.checked ? 'Almarhum' : 'Buruh',
                    })
                  }
                />
                Ayah Almarhum (Yatim)
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-[#9F2B2B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingStudent.hasPipPkh)}
                  onChange={(e) => setEditingStudent({ ...editingStudent, hasPipPkh: e.target.checked })}
                />
                Penerima Beasiswa Sumber Lain (PIP / PKH / Lainnya — Blokir SOP)
              </label>
            </div>
          </div>
        )}
      </NestedRowModal>
    </>
  );
}
