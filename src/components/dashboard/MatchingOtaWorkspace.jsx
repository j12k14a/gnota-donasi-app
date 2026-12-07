import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getTariffsForYear, formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import MemoKetuaModal from '../modals/MemoKetuaModal';
import { GitMerge, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export default function MatchingOtaWorkspace() {
  const {
    donations,
    donors,
    schools,
    students,
    memos,
    setMemos,
    tahunAjaran,
    navigateTo,
    showToast,
    logAuditEvent,
  } = useApp();

  const [selectedDonationId, setSelectedDonationId] = useState(donations[0]?.id || '');
  const [selectedNpsn, setSelectedNpsn] = useState(schools[0]?.npsn || '');
  const [allocCount, setAllocCount] = useState(10);
  const [memoModalOpen, setMemoModalOpen] = useState(false);

  const selectedDonation = donations.find((d) => d.id === selectedDonationId) || donations[0];
  const selectedSchool = schools.find((s) => s.npsn === selectedNpsn) || schools[0];
  const schoolStudentCount = students.filter((st) => st.schoolNpsn === selectedSchool?.npsn).length;

  const tariff = getTariffsForYear(tahunAjaran).tiers[selectedSchool?.jenjang || 'SD'];
  const isZakatViolation =
    selectedDonation?.bucket === 'ZAKAT' && !selectedSchool?.muslimOnlyEligible;

  const netAidTotal = allocCount * tariff.netAid;
  const opsFeeTotal = selectedDonation?.bucket === 'ZAKAT' ? 0 : allocCount * tariff.opsFee;

  const handleCreateMemo = () => {
    if (isZakatViolation) return;
    const donor = donors.find((dn) => dn.canonicalId === selectedDonation.donorCanonicalId);
    const nextNum = String(14 + memos.length).padStart(3, '0');
    const newMemo = {
      id: `MM-${nextNum}`,
      memoNo: `MEMO/GNOTA/2026/${nextNum}`,
      kodeAlokasi: selectedDonation.kodeAlokasi,
      donorCategory: donor?.kategori || 'INDIVIDU',
      donorNama: selectedDonation.donorNama,
      schoolNpsn: selectedSchool.npsn,
      schoolNama: selectedSchool.nama,
      tier: selectedSchool.jenjang,
      bucket: selectedDonation.bucket,
      studentCount: Number(allocCount),
      netAidAmount: netAidTotal,
      opsFeeAmount: opsFeeTotal,
      signatories: {
        ketua: 'Dra. Ratna Kusumawardhani, M.Si.',
        bendahara: 'Drs. Bambang Sutrisno, Ak., CA.',
        sekretaris: 'Hendra Wijaya, S.Sos.',
      },
      signedPdfName: null,
      status: 'Menunggu TTD & Scan',
    };

    setMemos((prev) => [newMemo, ...prev]);
    logAuditEvent('CREATE_MEMO_KETUA_MATCH', newMemo.memoNo, null, {
      kodeAlokasi: newMemo.kodeAlokasi,
      schoolNpsn: newMemo.schoolNpsn,
      studentCount: newMemo.studentCount,
      netAidAmount: newMemo.netAidAmount,
    });
    showToast(`Draft ${newMemo.memoNo} dibuat. Lanjutkan otorisasi 3 pejabat & unggah scan PDF.`, 'success');
    navigateTo('dashboard', 'memo-ketua');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold text-[#1e293b]">
          Stage 3 — Matching OTA ↔ Sekolah (`Daftar OTA Reservasi`)
        </h1>
        <p className="text-[12px] text-[#64748b]">
          Workspace 3-panel untuk menghubungkan Kode Alokasi saldo OTA ke sekolah Form A-1 terverifikasi.
        </p>
      </div>

      {/* 3-Pane Matching Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Pane 1: Available OTA Balances */}
        <div className="lg:col-span-4 bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-3">
          <div className="text-[13px] font-bold text-[#1e293b] border-b border-[#e5e7eb] pb-2">
            1. Saldo OTA Tersedia (`Kode Alokasi`)
          </div>
          <div className="space-y-2">
            {donations.map((d) => {
              const active = d.id === selectedDonation?.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDonationId(d.id)}
                  className={`w-full text-left p-3 rounded-[8px] border transition-all duration-150 ${
                    active
                      ? 'bg-[#f0f7ff] border-[#0059a4] ring-1 ring-[#7cc3fd]'
                      : 'bg-white border-[#e2e8f0] hover:border-[#7cc3fd]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#0059a4] tabular-nums">{d.kodeAlokasi}</span>
                    <StatusBadge status={d.bucket === 'ZAKAT' ? 'verified' : 'info'}>
                      {d.bucket === 'ZAKAT' ? 'Zakat (Muslim)' : d.tier}
                    </StatusBadge>
                  </div>
                  <div className="text-[12px] font-semibold text-[#1e293b] mt-1 truncate">{d.donorNama}</div>
                  <div className="text-[11px] text-[#64748b] tabular-nums mt-0.5">
                    Net Aid: {formatRupiah(d.netAid)} ({d.unitCount} unit)
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pane 2: Center Staging & SOP Guardrails */}
        <div className="lg:col-span-4 bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="text-[13px] font-bold text-[#1e293b] border-b border-[#e5e7eb] pb-2 flex items-center gap-2">
              <GitMerge className="w-4 h-4 text-[#0059a4]" />
              <span>2. Kalkulator Staging Alokasi</span>
            </div>

            <div className="p-3 rounded-[8px] bg-[#f8fafc] border border-[#e2e8f0] text-[12px] space-y-1.5">
              <div>
                <span className="text-[#64748b]">Sumber OTA:</span>{' '}
                <strong className="text-[#0059a4]">{selectedDonation?.kodeAlokasi}</strong>
              </div>
              <div>
                <span className="text-[#64748b]">Sekolah Tujuan:</span>{' '}
                <strong>{selectedSchool?.nama}</strong> ({selectedSchool?.jenjang})
              </div>
            </div>

            <div>
              <label htmlFor="alloc-count" className="block text-[12px] font-semibold text-[#1e293b] mb-1">
                Jumlah Anak Asuh Dialokasikan
              </label>
              <input
                id="alloc-count"
                type="number"
                min={1}
                max={200}
                value={allocCount}
                onChange={(e) => setAllocCount(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-1.5 text-[12px] font-bold tabular-nums border border-[#e2e8f0] rounded-[4px]"
              />
            </div>

            <div className="p-3 rounded-[8px] bg-[#f0f7ff] border border-[#b9dffe] text-[12px] space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>Net Aid ({allocCount} × {formatRupiah(tariff.netAid)}):</span>
                <span className="font-bold text-[#15803d]">{formatRupiah(netAidTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Ops ({selectedDonation?.bucket === 'ZAKAT' ? '0% Zakat' : '25rb/AA'}):</span>
                <span className="font-bold">{formatRupiah(opsFeeTotal)}</span>
              </div>
              <div className="pt-1.5 border-t border-[#b9dffe] flex justify-between font-bold text-[#0059a4]">
                <span>Total Otorisasi Memo:</span>
                <span>{formatRupiah(netAidTotal + opsFeeTotal)}</span>
              </div>
            </div>

            {isZakatViolation ? (
              <div className="p-3 rounded-[8px] bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] text-[11px] font-semibold flex items-start gap-2" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Blokir SOP Zakat: Kantong Zakat hanya dapat dialokasikan ke sekolah dengan penerima Muslim terverifikasi.
                </span>
              </div>
            ) : (
              <div className="p-2.5 rounded-[8px] bg-[#dcfce7] text-[#15803d] text-[11px] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Memenuhi syarat alokasi {selectedDonation?.bucket}.</span>
              </div>
            )}
          </div>

          <GnotaButton
            variant="primary"
            size="md"
            className="w-full"
            disabled={isZakatViolation}
            onClick={() => setMemoModalOpen(true)}
          >
            <span>Buat Draft Memo Ketua (Konfirmasi 2-Langkah)</span>
            <ArrowRight className="w-4 h-4" />
          </GnotaButton>
        </div>

        {/* Pane 3: Verified Form A-1 Schools */}
        <div className="lg:col-span-4 bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-3">
          <div className="text-[13px] font-bold text-[#1e293b] border-b border-[#e5e7eb] pb-2">
            3. Sekolah Terverifikasi (`Form A-1`)
          </div>
          <div className="space-y-2">
            {schools.map((s) => {
              const active = s.npsn === selectedSchool?.npsn;
              const cnt = students.filter((st) => st.schoolNpsn === s.npsn).length;
              return (
                <button
                  key={s.npsn}
                  type="button"
                  onClick={() => setSelectedNpsn(s.npsn)}
                  className={`w-full text-left p-3 rounded-[8px] border transition-all duration-150 ${
                    active
                      ? 'bg-[#f0f7ff] border-[#0059a4] ring-1 ring-[#7cc3fd]'
                      : 'bg-white border-[#e2e8f0] hover:border-[#7cc3fd]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#64748b] tabular-nums">NPSN {s.npsn}</span>
                    <div className="flex items-center gap-1">
                      <StatusBadge status="neutral">{s.jenjang}</StatusBadge>
                      {s.muslimOnlyEligible && <StatusBadge status="verified">Muslim</StatusBadge>}
                    </div>
                  </div>
                  <div className="text-[12px] font-bold text-[#1e293b] mt-1">{s.nama}</div>
                  <div className="text-[11px] text-[#64748b] mt-0.5 tabular-nums">
                    {s.kabupaten} · {cnt} Siswa Form A-1
                  </div>
                </button>
              );
            })}
          </div>
          <div className="text-[11px] text-[#64748b] pt-1">
            Sekolah terpilih memiliki {schoolStudentCount} baris siswa terdaftar di TA {tahunAjaran}.
          </div>
        </div>
      </div>

      <MemoKetuaModal
        isOpen={memoModalOpen}
        mode="create"
        presetMatch={{
          kodeAlokasi: selectedDonation?.kodeAlokasi,
          schoolNpsn: selectedSchool?.npsn,
          studentCount: allocCount,
        }}
        onClose={() => setMemoModalOpen(false)}
      />
    </div>
  );
}
