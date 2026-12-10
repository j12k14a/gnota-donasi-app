import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { OFFICIAL_SIGNATORIES } from '../../data/mockGnotaData';
import { getTierRates, formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { CheckCircle2, FileCheck2 } from 'lucide-react';

export default function MemoKetuaModal({ isOpen, mode = 'create', initialMemo = null, presetMatch = null, onClose }) {
  const { memos, schools, donors, tahunAjaran, commitMemoKetua } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialMemo) {
      return {
        id: initialMemo.id,
        memoNo: initialMemo.memoNo,
        fpdNo: initialMemo.fpdNo || `FPD/2026/${initialMemo.id}`,
        mkdNo: initialMemo.mkdNo || `MKD/2026/${initialMemo.id}`,
        fpdStatus: initialMemo.fpdStatus || 'Diajukan ke Keuangan',
        tglMemo: initialMemo.tglMemo || '2026-07-20',
        kodeAlokasi: initialMemo.kodeAlokasi,
        donorCategory: initialMemo.donorCategory,
        donorNama: initialMemo.donorNama,
        schoolNpsn: initialMemo.schoolNpsn,
        schoolNama: initialMemo.schoolNama,
        tier: initialMemo.tier,
        bucket: initialMemo.bucket,
        studentCount: initialMemo.studentCount,
        studentIds: initialMemo.studentIds || [],
        ketuaSigned: Boolean(initialMemo.signatories?.ketua),
        bendaharaSigned: Boolean(initialMemo.signatories?.bendahara),
        sekretarisSigned: Boolean(initialMemo.signatories?.sekretaris),
        signedPdfName: initialMemo.signedPdfName || '',
        status: initialMemo.status,
        bankRef: initialMemo.bankRef || '',
        disbursedAt: initialMemo.disbursedAt || new Date().toISOString().split('T')[0],
      };
    }

    const seq = 14 + memos.length;
    const baseSch = schools.find((s) => !s.isBlacklisted) || schools[0];
    const baseDonor = donors[0];
    const match = presetMatch || {
      kodeAlokasi: baseDonor?.kodeAlokasi || 'GFSL26',
      donorCategory: baseDonor?.kategori || 'PAYROLL_UMBRELLA',
      donorNama: baseDonor?.nama || '',
      schoolNpsn: baseSch?.npsn || '',
      schoolNama: baseSch?.nama || '',
      tier: baseSch?.jenjang || 'SD',
      bucket: 'RESTRICTED_AID',
      studentCount: 10,
      studentIds: [],
    };

    return {
      id: `MM-0${seq}`,
      memoNo: `0${seq}/Ket/VII/2026`,
      fpdNo: `FPD/2026/07/0${seq}`,
      mkdNo: `MKD/2026/0${seq}`,
      fpdStatus: 'Diajukan ke Keuangan',
      tglMemo: new Date().toISOString().split('T')[0],
      ...match,
      ketuaSigned: true,
      bendaharaSigned: false,
      sekretarisSigned: false,
      signedPdfName: '',
      status: 'Menunggu TTD & Scan',
      bankRef: '',
      disbursedAt: new Date().toISOString().split('T')[0],
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);

  useEffect(() => {
    if (isOpen) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
    }
  }, [isOpen, mode, initialMemo, presetMatch]);

  const rates = getTierRates(form.tier, tahunAjaran);
  const netAidAmount = (Number(form.studentCount) || 0) * rates.netAid;
  const opsFeeAmount = form.bucket === 'ZAKAT' ? 0 : (Number(form.studentCount) || 0) * rates.opsFee;
  const totalFpdAmount = netAidAmount + opsFeeAmount;

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form) || mode === 'create';
  const allThreeSigned = form.ketuaSigned && form.bendaharaSigned && form.sekretarisSigned;
  const canProceed = Boolean(form.memoNo.trim() && form.fpdNo.trim() && Number(form.studentCount) > 0);

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'memoNo', label: 'No. Memorandum' },
        { key: 'fpdNo', label: 'No. FPD Keuangan' },
        { key: 'fpdStatus', label: 'Status FPD Keuangan' },
        { key: 'status', label: 'Status Pencairan Memo' },
        { key: 'studentCount', label: 'Jumlah Anak Asuh' },
        { key: 'bankRef', label: 'Ref Pencairan Bank' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const record = {
      id: form.id,
      memoNo: form.memoNo.trim(),
      fpdNo: form.fpdNo.trim(),
      mkdNo: form.mkdNo.trim(),
      fpdStatus: form.fpdStatus,
      tglMemo: form.tglMemo,
      kodeAlokasi: form.kodeAlokasi,
      donorCategory: form.donorCategory,
      donorNama: form.donorNama,
      schoolNpsn: form.schoolNpsn,
      schoolNama: form.schoolNama,
      tier: form.tier,
      bucket: form.bucket,
      studentCount: Number(form.studentCount) || 1,
      studentIds: form.studentIds || [],
      netAidAmount,
      opsFeeAmount,
      signatories: {
        ketua: form.ketuaSigned ? OFFICIAL_SIGNATORIES.ketua.name : '',
        bendahara: form.bendaharaSigned ? OFFICIAL_SIGNATORIES.bendahara.name : '',
        sekretaris: form.sekretarisSigned ? OFFICIAL_SIGNATORIES.sekretaris.name : '',
      },
      signedPdfName: form.signedPdfName.trim() || (form.status === 'Terealisasi' ? `MEMO_${form.id}_SIGNED.pdf` : null),
      status: form.status,
      bankRef: form.bankRef.trim() || undefined,
      disbursedAt: form.status === 'Terealisasi' || form.status === 'Siap Cair' ? form.disbursedAt : undefined,
    };

    commitMemoKetua({
      mode,
      memoRecord: record,
      diffSummary: {
        before: mode === 'edit' ? { status: initialSnap.status, fpdStatus: initialSnap.fpdStatus } : null,
        after: { status: record.status, fpdStatus: record.fpdStatus, fpdNo: record.fpdNo, totalFpdAmount },
      },
    });
    onClose();
  };

  return (
    <GnotaFormModal
      isOpen={isOpen}
      mode={mode}
      title={mode === 'edit' ? `Kelola Memo, Form MKD & FPD — ${form.memoNo}` : 'Langkah 5 — Terbitkan Memo Ketua & FPD Pengajuan Dana'}
      subtitle="Berdasarkan Form MKD alokasi anak asuh, ajukan FPD ke Keuangan dan kelola persetujuan 3 pimpinan (Ketua, Bendahara, Sekretaris) untuk membuka Form E-2."
      isDirty={isDirty}
      canProceedToStep2={canProceed}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      impactSummary={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
          <div>
            <div className="text-[#64748b]">Memo · MKD · FPD</div>
            <div className="font-bold text-[#0059a4] tabular-nums">{form.memoNo}</div>
            <div className="text-[11px] text-[#64748b]">{form.fpdNo} · {form.mkdNo}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Sekolah Tujuan &amp; Volume</div>
            <div className="font-bold text-[#1e293b]">{form.schoolNama}</div>
            <div className="text-[11px] text-[#475569]">{form.studentCount} Anak Asuh ({form.tier})</div>
          </div>
          <div>
            <div className="text-[#64748b]">Total Nilai FPD (Bersih + Ops)</div>
            <div className="font-extrabold text-[#15803d] tabular-nums">{formatRupiah(totalFpdAmount)}</div>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <GnotaInput
          label="Nomor Memo Ketua"
          value={form.memoNo}
          onChange={(e) => setForm({ ...form, memoNo: e.target.value })}
          tabular
        />
        <GnotaInput
          label="Nomor FPD Keuangan"
          value={form.fpdNo}
          onChange={(e) => setForm({ ...form, fpdNo: e.target.value })}
          tabular
        />
        <GnotaInput
          label="Nomor Lampiran Form MKD"
          value={form.mkdNo}
          onChange={(e) => setForm({ ...form, mkdNo: e.target.value })}
          tabular
        />
        <GnotaInput
          label="Tanggal Memo / FPD"
          type="date"
          value={form.tglMemo}
          onChange={(e) => setForm({ ...form, tglMemo: e.target.value })}
          tabular
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">Sekolah Tujuan</label>
          <select
            value={form.schoolNpsn}
            onChange={(e) => {
              const s = schools.find((x) => x.npsn === e.target.value);
              if (s) setForm({ ...form, schoolNpsn: s.npsn, schoolNama: s.nama, tier: s.jenjang });
            }}
            className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
          >
            {schools.filter((s) => !s.isBlacklisted).map((s) => (
              <option key={s.npsn} value={s.npsn}>{s.nama} ({s.jenjang})</option>
            ))}
          </select>
        </div>
        <GnotaInput
          label="Jumlah Anak Asuh (Kuota)"
          type="number"
          value={form.studentCount}
          onChange={(e) => setForm({ ...form, studentCount: Number(e.target.value) })}
          tabular
        />
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">
            Status FPD di Tim Keuangan <ModifiedTag visible={form.fpdStatus !== initialSnap.fpdStatus} />
          </label>
          <select
            value={form.fpdStatus}
            onChange={(e) => setForm({ ...form, fpdStatus: e.target.value })}
            className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
          >
            <option value="Diajukan ke Keuangan">Diajukan ke Keuangan</option>
            <option value="Disetujui Keuangan">Disetujui Keuangan</option>
            <option value="Dicairkan">Dicairkan oleh Keuangan</option>
          </select>
        </div>
      </div>

      {/* Persetujuan 3 Penandatangan & Pencairan */}
      <div className="p-3 bg-[#f8fafc] border border-[#e5e7eb] rounded-[6px] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[12px] text-[#1e293b] flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#0059a4]" />
            Matriks Persetujuan 3 Pimpinan GNOTA
          </span>
          <StatusBadge status={allThreeSigned ? 'verified' : 'warning'}>
            {allThreeSigned ? '3/3 TTD Lengkap' : 'Menunggu Kelengkapan TTD'}
          </StatusBadge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11.5px]">
          <label className="flex items-center gap-2 p-2 bg-white border border-[#e2e8f0] rounded cursor-pointer">
            <input type="checkbox" checked={form.ketuaSigned} onChange={(e) => setForm({ ...form, ketuaSigned: e.target.checked })} />
            <span>Ketua: <strong>{OFFICIAL_SIGNATORIES.ketua.name}</strong></span>
          </label>
          <label className="flex items-center gap-2 p-2 bg-white border border-[#e2e8f0] rounded cursor-pointer">
            <input type="checkbox" checked={form.bendaharaSigned} onChange={(e) => setForm({ ...form, bendaharaSigned: e.target.checked })} />
            <span>Bendahara: <strong>{OFFICIAL_SIGNATORIES.bendahara.name}</strong></span>
          </label>
          <label className="flex items-center gap-2 p-2 bg-white border border-[#e2e8f0] rounded cursor-pointer">
            <input type="checkbox" checked={form.sekretarisSigned} onChange={(e) => setForm({ ...form, sekretarisSigned: e.target.checked })} />
            <span>Sekretaris: <strong>{OFFICIAL_SIGNATORIES.sekretaris.name}</strong></span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">
            Status Workflow Memo <ModifiedTag visible={form.status !== initialSnap.status} />
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white font-semibold"
          >
            <option value="Draft">Draft</option>
            <option value="Menunggu TTD & Scan">Menunggu TTD &amp; Scan</option>
            <option value="Siap Cair">Siap Cair (Buka Form E-2)</option>
            <option value="Terealisasi">Terealisasi / Sudah Transfer ke Sekolah</option>
          </select>
        </div>
        <GnotaInput
          label="Ref Transfer Bank ke Sekolah"
          value={form.bankRef}
          onChange={(e) => setForm({ ...form, bankRef: e.target.value })}
          placeholder="TRF-MANDIRI-xxxx"
          tabular
        />
        <GnotaInput
          label="Scan PDF Memo Disetujui"
          value={form.signedPdfName}
          onChange={(e) => setForm({ ...form, signedPdfName: e.target.value })}
          placeholder="MEMO_014_SIGNED.pdf"
        />
      </div>

      {(form.status === 'Siap Cair' || form.status === 'Terealisasi') && (
        <div className="p-2.5 bg-[#f0fdf4] border border-[#bbf7d0] rounded-[6px] text-[#166534] text-[11.5px] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Menyimpan dengan status <strong>{form.status}</strong> akan otomatis menyiapkan entri <strong>Formulir E-2</strong> di Step 6 untuk dicetak &amp; dikirim ke {form.schoolNama}.
        </div>
      )}
    </GnotaFormModal>
  );
}
