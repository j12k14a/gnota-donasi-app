import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, getTierRates, parseNormalizedGradeNumber } from '../../utils/gnotaMath';
import { printFormMkd } from '../../utils/documentExport';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import MemoKetuaModal from '../modals/MemoKetuaModal';
import {
  GitCompare,
  ShieldAlert,
  Lock,
  Printer,
  FileText,
  CheckSquare,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function MatchingOtaWorkspace() {
  const {
    donors,
    donations,
    schools,
    students,
    tahunAjaran,
    commitStudentAllocation,
    showToast,
  } = useApp();

  const [selectedDonId, setSelectedDonId] = useState(donations[0]?.id || '');
  const [selectedSchoolNpsn, setSelectedSchoolNpsn] = useState(schools[0]?.npsn || '');
  const [checkedIds, setCheckedIds] = useState([]);
  const [memoModal, setMemoModal] = useState({ open: false, presetMatch: null });

  const activeDonation = donations.find((d) => d.id === selectedDonId) || donations[0];
  const activeDonor = donors.find((dn) => dn.canonicalId === activeDonation?.donorCanonicalId);
  const activeSchool = schools.find((s) => s.npsn === selectedSchoolNpsn) || schools[0];

  // Hitung jumlah siswa sudah teralokasi ke kodeAlokasi aktif
  const allocatedCountForCode = useMemo(
    () =>
      students.filter(
        (st) => st.tahunAjaran === tahunAjaran && st.allocatedCode === activeDonation?.kodeAlokasi
      ).length,
    [students, tahunAjaran, activeDonation]
  );

  // Siswa di sekolah terpilih yang aktif & lolos aturan dasar
  const schoolStudents = useMemo(
    () =>
      students.filter(
        (st) => st.schoolNpsn === activeSchool?.npsn && st.tahunAjaran === tahunAjaran && st.statusSiswa !== 'Lulus'
      ),
    [students, activeSchool, tahunAjaran]
  );

  // Sinkronkan default checked IDs dengan siswa yang sudah teralokasi ke kode OTA ini
  useEffect(() => {
    if (!activeDonation || !activeSchool) return;
    const alreadyAllocated = schoolStudents
      .filter((st) => st.allocatedCode === activeDonation.kodeAlokasi)
      .map((st) => st.id);
    setCheckedIds(alreadyAllocated);
  }, [selectedDonId, selectedSchoolNpsn, schoolStudents.length]);

  const isZakat = activeDonation?.bucket === 'ZAKAT';
  const isFinanceVerified = activeDonation?.verifikasiKeuangan === 'Terverifikasi Keuangan';
  const isSchoolBlocked = Boolean(activeSchool?.isBlacklisted);
  const zakatMismatch = isZakat && activeSchool && !activeSchool.muslimOnlyEligible;

  // Rekap per kelas (Kelas 1-6 SD atau 1-3 SMP/SMA) sesuai Lampiran Daftar Sekolah & OTA
  const classBreakdown = useMemo(() => {
    const map = {};
    const targetIds = new Set(checkedIds);
    schoolStudents.forEach((st) => {
      if (!targetIds.has(st.id) && st.allocatedCode !== activeDonation?.kodeAlokasi) return;
      const num = parseNormalizedGradeNumber(st.kelas, activeSchool?.jenjang || 'SD');
      const key = `Kelas ${num}`;
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [schoolStudents, checkedIds, activeDonation, activeSchool]);

  const toggleStudent = (id) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectEligibleFree = () => {
    const freeIds = schoolStudents
      .filter(
        (st) =>
          !st.hasPipPkh &&
          (!st.allocatedCode || st.allocatedCode === activeDonation?.kodeAlokasi) &&
          (!isZakat || st.agama === 'Islam')
      )
      .map((st) => st.id);
    setCheckedIds(freeIds);
  };

  const handleSaveAllocation = () => {
    if (!activeDonation || !activeSchool) return;
    if (isSchoolBlocked) {
      showToast('Sekolah diblokir E-2! Tidak dapat dialokasikan.', 'warning');
      return;
    }
    if (checkedIds.length === 0) {
      showToast('Pilih minimal 1 anak asuh terlebih dahulu.', 'warning');
      return;
    }
    commitStudentAllocation({
      kodeAlokasi: activeDonation.kodeAlokasi,
      donorCanonicalId: activeDonation.donorCanonicalId,
      schoolNpsn: activeSchool.npsn,
      studentIds: checkedIds,
    });
  };

  const selectedStudentsList = useMemo(() => {
    const idSet = new Set(checkedIds);
    return schoolStudents.filter((st) => idSet.has(st.id) || st.allocatedCode === activeDonation?.kodeAlokasi);
  }, [schoolStudents, checkedIds, activeDonation]);

  const handlePrintMkd = async () => {
    if (!activeDonation || !activeSchool) return;
    await printFormMkd({
      memoOrAlloc: {
        kodeAlokasi: activeDonation.kodeAlokasi,
        donorNama: activeDonation.donorNama,
        mkdNo: `MKD/${new Date().getFullYear()}/${activeDonation.kodeAlokasi}`,
        studentCount: selectedStudentsList.length,
      },
      school: activeSchool,
      donor: activeDonor,
      students: selectedStudentsList,
    });
    showToast(`Membuka cetak Formulir MKD (${selectedStudentsList.length} anak asuh).`, 'info');
  };

  const handleOpenMemoAndFpd = () => {
    if (!activeDonation || !activeSchool) return;
    if (!isFinanceVerified) {
      showToast('Verifikasi Tim Keuangan diperlukan sebelum pencairan FPD, Memo dibuat sebagai Draft/Menunggu.', 'info');
    }
    const tier = activeSchool.jenjang || activeDonation.tier || 'SD';
    const rates = getTierRates(tier, tahunAjaran);
    const count = selectedStudentsList.length || 1;
    setMemoModal({
      open: true,
      presetMatch: {
        kodeAlokasi: activeDonation.kodeAlokasi,
        donorCategory: activeDonor?.kategori || 'INDIVIDU',
        donorNama: activeDonation.donorNama,
        schoolNpsn: activeSchool.npsn,
        schoolNama: activeSchool.nama,
        tier,
        bucket: activeDonation.bucket,
        studentCount: count,
        studentIds: selectedStudentsList.map((s) => s.id),
        netAidAmount: count * rates.netAid,
        opsFeeAmount: isZakat ? 0 : count * rates.opsFee,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Alokasi Anak Asuh, Form MKD &amp; Pengajuan Memo/FPD
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Cocokkan saldo donasi OTA yang telah diverifikasi Keuangan ke siswa bebas di sekolah non-blokir, cetak Formulir MKD, lalu ajukan Memo &amp; FPD.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-[6px] bg-[#FCF0F0] border border-[#F0C2C2] text-[#9F2B2B] text-[11px] font-semibold flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          Data anak asuh &amp; donatur bersifat rahasia internal (tidak dipublikasikan ke luar)
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* KOLOM KIRI: KANTONG DONASI OTA */}
        <div className="lg:col-span-4 bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
          <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6E2D8] font-bold text-[13px] text-[#1C1917]">
            Pilih Kantong Donasi OTA ({donations.length})
          </div>
          <div className="divide-y divide-[#ECE8DF] max-h-[540px] overflow-y-auto">
            {donations.map((don) => {
              const active = don.id === activeDonation?.id;
              const verified = don.verifikasiKeuangan === 'Terverifikasi Keuangan';
              return (
                <button
                  key={don.id}
                  type="button"
                  onClick={() => setSelectedDonId(don.id)}
                  className={`w-full p-3.5 text-left transition-colors ${
                    active ? 'bg-[#EEF4FA] border-l-4 border-[#0E4172]' : 'hover:bg-[#FAF8F3]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[#0E4172] text-white font-bold text-[10px] tabular-nums">
                      {don.kodeAlokasi}
                    </span>
                    <StatusBadge status={verified ? 'verified' : 'warning'}>
                      {verified ? 'Dana Sah Keuangan' : 'Belum Verif Keuangan'}
                    </StatusBadge>
                  </div>
                  <div className="font-bold text-[12.5px] text-[#1C1917] mt-1.5">{don.donorNama}</div>
                  <div className="text-[11px] text-[#78716C] tabular-nums mt-0.5">
                    Jenjang {don.tier} · {don.unitCount} unit AA · {formatRupiah(don.netAid)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN: SEKOLAH & PEMILIHAN SISWA + CETAK MKD */}
        <div className="lg:col-span-8 space-y-4">
          {/* Pemilihan Sekolah */}
          <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-[13px] text-[#1C1917]">
                Pilih Sekolah Terverifikasi Form A-1 ({tahunAjaran})
              </div>
              {activeDonation && (
                <div className="text-[11.5px] text-[#0E4172] font-semibold tabular-nums">
                  Teralokasi Sistem: {allocatedCountForCode} / Kuota {activeDonation.unitCount} AA
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {schools.map((sch) => {
                const active = sch.npsn === activeSchool?.npsn;
                const schFreeCount = students.filter(
                  (st) => st.schoolNpsn === sch.npsn && st.tahunAjaran === tahunAjaran && !st.allocatedCode && !st.hasPipPkh && st.statusSiswa !== 'Lulus'
                ).length;
                return (
                  <button
                    key={sch.npsn}
                    type="button"
                    onClick={() => setSelectedSchoolNpsn(sch.npsn)}
                    className={`p-3 rounded-[6px] border text-left transition-all ${
                      active
                        ? 'border-[#0E4172] bg-[#EEF4FA]/70 ring-1 ring-[#0E4172]'
                        : sch.isBlacklisted
                        ? 'border-[#F0C2C2] bg-[#FCF0F0]'
                        : 'border-[#ECE8DF] hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-[12.5px] text-[#1C1917]">{sch.nama}</span>
                      {sch.isBlacklisted ? (
                        <StatusBadge status="danger">BLOKIR E-2</StatusBadge>
                      ) : (
                        <StatusBadge status="info">{sch.jenjang}</StatusBadge>
                      )}
                    </div>
                    <div className="text-[11px] text-[#78716C] mt-0.5">
                      Kec. {sch.kecamatan}, {sch.kabupaten} · {schFreeCount} siswa siap dibantu
                    </div>
                  </button>
                );
              })}
            </div>

            {(isSchoolBlocked || zakatMismatch) && (
              <div className="p-3 rounded-[6px] bg-[#FCF0F0] border border-[#F0C2C2] text-[#9F2B2B] text-[12px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  {isSchoolBlocked
                    ? `Sekolah ${activeSchool?.nama} diblokir karena Form E-2 tahun sebelumnya tidak dikembalikan.`
                    : `Kantong ZAKAT hanya boleh disalurkan ke sekolah/penerima Muslim yang memenuhi syarat.`}
                </div>
              </div>
            )}
          </div>

          {/* Checklist Siswa + Cetak Form MKD + Buat Memo & FPD */}
          {activeSchool && (
            <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F3]">
                <div>
                  <h3 className="text-[13px] font-bold text-[#1C1917]">
                    Daftar Anak Asuh {activeSchool.nama} ({checkedIds.length} dipilih)
                  </h3>
                  <p className="text-[11px] text-[#78716C]">
                    Centang siswa untuk dialokasikan ke <strong>{activeDonation?.kodeAlokasi}</strong> lalu cetak Form MKD sebagai dasar Memo &amp; FPD.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <GnotaButton size="xs" variant="secondary" onClick={handleSelectEligibleFree} disabled={isSchoolBlocked}>
                    <CheckSquare className="w-3 h-3" /> Pilih Siswa Bebas
                  </GnotaButton>
                  <GnotaButton size="xs" variant="primary" onClick={handleSaveAllocation} disabled={isSchoolBlocked}>
                    <CheckCircle2 className="w-3 h-3" /> Simpan Alokasi ({checkedIds.length})
                  </GnotaButton>
                </div>
              </div>

              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-left border-collapse text-[11.5px]">
                  <thead>
                    <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[10.5px] font-bold">
                      <th className="py-2 px-3 w-8">Pilih</th>
                      <th className="py-2 px-3">Nama Anak &amp; NISN</th>
                      <th className="py-2 px-3">Kelas &amp; Umur</th>
                      <th className="py-2 px-3">Ayah / Ibu</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8DF]">
                    {schoolStudents.map((st) => {
                      const blockedRow = st.hasPipPkh || isSchoolBlocked || (isZakat && st.agama !== 'Islam');
                      const isChecked = checkedIds.includes(st.id);
                      return (
                        <tr key={st.id} className={blockedRow ? 'bg-red-50/40 opacity-75' : 'hover:bg-[#EEF4FA]/40'}>
                          <td className="py-2 px-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={blockedRow}
                              onChange={() => toggleStudent(st.id)}
                            />
                          </td>
                          <td className="py-2 px-3">
                            <div className="font-bold text-[#1C1917]">{st.nama}</div>
                            <div className="text-[10px] text-[#78716C] tabular-nums">{st.nisn} · {st.gender} · {st.agama}</div>
                          </td>
                          <td className="py-2 px-3 tabular-nums">{st.kelas} · {st.usia} thn</td>
                          <td className="py-2 px-3 text-[11px] text-[#57534E]">
                            {st.namaAyah || '—'} / {st.namaIbu || '—'}
                          </td>
                          <td className="py-2 px-3">
                            {st.hasPipPkh ? (
                              <StatusBadge status="danger">PIP/PKH</StatusBadge>
                            ) : st.allocatedCode ? (
                              <StatusBadge status="verified">{st.allocatedCode}</StatusBadge>
                            ) : (
                              <StatusBadge status="neutral">Bebas</StatusBadge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Footer: Rekap Kelas + Tombol Cetak Form MKD + Buat Memo & FPD */}
              <div className="px-4 py-3 bg-[#FAF8F3] border-t border-[#E6E2D8] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold text-[#57534E]">Rekap Kelas Dialokasikan:</span>
                  {classBreakdown.length === 0 ? (
                    <span className="text-[#78716C]">Belum ada pilihan</span>
                  ) : (
                    classBreakdown.map(([cls, cnt]) => (
                      <span key={cls} className="px-2 py-0.5 rounded bg-white border border-[#DFDBD0] font-bold tabular-nums">
                        {cls}: {cnt} AA
                      </span>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <GnotaButton
                    size="sm"
                    variant="secondary"
                    onClick={handlePrintMkd}
                    disabled={selectedStudentsList.length === 0 || isSchoolBlocked}
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak Form MKD
                  </GnotaButton>
                  <GnotaButton
                    size="sm"
                    variant="primary"
                    onClick={handleOpenMemoAndFpd}
                    disabled={selectedStudentsList.length === 0 || isSchoolBlocked || zakatMismatch}
                  >
                    <FileText className="w-3.5 h-3.5" /> Buat Memo &amp; FPD Keuangan
                  </GnotaButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <MemoKetuaModal
        isOpen={memoModal.open}
        mode="create"
        presetMatch={memoModal.presetMatch}
        onClose={() => setMemoModal({ open: false, presetMatch: null })}
      />
    </div>
  );
}
