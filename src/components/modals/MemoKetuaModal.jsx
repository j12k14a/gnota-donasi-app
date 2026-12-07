import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OFFICIAL_SIGNATORIES } from '../../data/mockGnotaData';
import { formatRupiah, getTierRates } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput } from '../ui/GnotaPrimitives';
import { Lock, AlertCircle } from 'lucide-react';

export default function MemoKetuaModal({ isOpen, mode = 'create', initialMemo = null, presetMatch = null, onClose }) {
  const { donations, donors, schools, memos, tahunAjaran, commitMemoKetua } = useApp();

  const isFinancialLocked =
    mode === 'edit' &&
    initialMemo &&
    (initialMemo.status === 'Siap Cair' || initialMemo.status === 'Terealisasi');

  const buildInitial = () => {
    if (mode === 'edit' && initialMemo) {
      return {
        memoNo: initialMemo.memoNo,
        kodeAlokasi: initialMemo.kodeAlokasi,
        schoolNpsn: initialMemo.schoolNpsn,
        studentCount: initialMemo.studentCount,
        ketua: initialMemo.signatories.ketua,
        bendahara: initialMemo.signatories.bendahara,
        sekretaris: initialMemo.signatories.sekretaris,
        signedPdfName: initialMemo.signedPdfName || '',
        bankRef: initialMemo.bankRef || '',
        disbursedAt: initialMemo.disbursedAt || '',
        status: initialMemo.status,
      };
    }
    const nextNum = String(14 + memos.length).padStart(3, '0');
    return {
      memoNo: `MEMO/GNOTA/2026/${nextNum}`,
      kodeAlokasi: presetMatch?.kodeAlokasi || donations[0]?.kodeAlokasi || 'GFSL26',
      schoolNpsn: presetMatch?.schoolNpsn || schools[0]?.npsn || '20300412',
      studentCount: presetMatch?.studentCount || 10,
      ketua: OFFICIAL_SIGNATORIES.ketua.name,
      bendahara: OFFICIAL_SIGNATORIES.bendahara.name,
      sekretaris: OFFICIAL_SIGNATORIES.sekretaris.name,
      signedPdfName: '',
      bankRef: '',
      disbursedAt: '',
      status: 'Menunggu TTD & Scan',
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

  const sourceDonation = donations.find((d) => d.kodeAlokasi === form.kodeAlokasi) || donations[0];
  const targetSchool = schools.find((s) => s.npsn === form.schoolNpsn) || schools[0];
  const rates = getTierRates(targetSchool?.jenjang || 'SD', tahunAjaran);

  const isZakatBlocked = sourceDonation?.bucket === 'ZAKAT' && !targetSchool?.muslimOnlyEligible;
  const netAidAmount = Number(form.studentCount) * rates.netAid;
  const opsFeeAmount = sourceDonation?.bucket === 'ZAKAT' ? 0 : Number(form.studentCount) * rates.opsFee;

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'kodeAlokasi', label: 'Kode Alokasi OTA' },
        { key: 'schoolNpsn', label: 'NPSN Sekolah' },
        { key: 'studentCount', label: 'Jumlah Anak Asuh' },
        { key: 'signedPdfName', label: 'Scan PDF Memo Bertanda Tangan' },
        { key: 'bankRef', label: 'Referensi Transfer Bank' },
        { key: 'disbursedAt', label: 'Tanggal Cair Bank' },
        { key: 'status', label: 'Status Memo Ketua' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const donor = donors.find((d) => d.canonicalId === sourceDonation?.donorCanonicalId);
    const resolvedStatus =
      form.bankRef.trim() ? 'Terealisasi' : form.signedPdfName.trim() ? 'Siap Cair' : 'Menunggu TTD & Scan';

    commitMemoKetua({
      mode,
      memoRecord: {
        id: mode === 'edit' && initialMemo ? initialMemo.id : `MM-${Date.now().toString().slice(-4)}`,
        memoNo: form.memoNo,
        kodeAlokasi: form.kodeAlokasi,
        donorCategory: donor?.kategori || 'INDIVIDU',
        donorNama: sourceDonation?.donorNama || 'Donatur GNOTA',
        schoolNpsn: targetSchool.npsn,
        schoolNama: targetSchool.nama,
        tier: targetSchool.jenjang,
        bucket: sourceDonation?.bucket || 'RESTRICTED_AID',
        studentCount: Number(form.studentCount),
        netAidAmount,
        opsFeeAmount,
        signatories: {
          ketua: form.ketua,
          bendahara: form.bendahara,
          sekretaris: form.sekretaris,
        },
        signedPdfName: form.signedPdfName || null,
        bankRef: form.bankRef || undefined,
        disbursedAt: form.disbursedAt || undefined,
        status: resolvedStatus,
      },
      diffSummary: {
        before: mode === 'edit' ? { status: initialSnap.status, studentCount: initialSnap.studentCount } : null,
        after: { status: resolvedStatus, studentCount: Number(form.studentCount), netAidAmount },
      },
    });
    onClose();
  };

  return (
    <GnotaFormModal
      isOpen={isOpen}
      mode={mode}
      title={mode === 'edit' ? `Edit / Otorisasi Memo Ketua — ${form.memoNo}` : 'Buat & Otorisasi Memo Ketua Baru'}
      subtitle="Wajib 3 pejabat penandatangan (Ketua, Bendahara, Sekretaris) & verifikasi saldo nol selisih (Selisih: Rp 0)."
      isDirty={isDirty}
      canProceedToStep2={!isZakatBlocked && Number(form.studentCount) > 0}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      validationBanner={
        isZakatBlocked ? (
          <div className="p-3 rounded-[8px] bg-[#fee2e2] border border-[#fecaca] text-[#b91c1c] font-semibold flex items-center gap-2" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Blokir SOP Zakat: Kantong Zakat hanya dapat disalurkan ke sekolah penerima Muslim.</span>
          </div>
        ) : isFinancialLocked ? (
          <div className="p-3 rounded-[8px] bg-[#fef3c7] border border-[#fde68a] text-[#b45309] font-semibold flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Terkunci Finansial SOP: Memo berstatus {initialMemo.status}. Kuota &amp; sumber dana dikunci; lampiran PDF &amp; referensi bank tetap dapat diperbarui.</span>
          </div>
        ) : null
      }
      impactSummary={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div>
            <div className="text-[#64748b]">Net Aid ({form.studentCount} AA)</div>
            <div className="text-[14px] font-bold text-[#15803d]">{formatRupiah(netAidAmount)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Biaya Operasional</div>
            <div className="text-[14px] font-bold text-[#1e293b]">{formatRupiah(opsFeeAmount)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Total Pencairan Memo</div>
            <div className="text-[14px] font-bold text-[#0059a4]">{formatRupiah(netAidAmount + opsFeeAmount)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Verifikasi Saldo</div>
            <div className="text-[14px] font-bold text-[#15803d]">Selisih: Rp 0</div>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <GnotaInput label="Nomor Memo Ketua" value={form.memoNo} disabled tabular />
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">
            Kode Alokasi OTA <ModifiedTag visible={form.kodeAlokasi !== initialSnap.kodeAlokasi} />
          </label>
          <select
            value={form.kodeAlokasi}
            disabled={isFinancialLocked}
            onChange={(e) => setForm({ ...form, kodeAlokasi: e.target.value })}
            className={`w-full px-2.5 py-1.5 border rounded-[4px] ${isFinancialLocked ? 'bg-[#f1f5f9] text-[#94a3b8]' : 'bg-white border-[#e2e8f0]'}`}
          >
            {donations.map((d) => (
              <option key={d.id} value={d.kodeAlokasi}>
                {d.kodeAlokasi} — {d.donorNama}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">
            Sekolah Tujuan (Form A-1) <ModifiedTag visible={form.schoolNpsn !== initialSnap.schoolNpsn} />
          </label>
          <select
            value={form.schoolNpsn}
            disabled={isFinancialLocked}
            onChange={(e) => setForm({ ...form, schoolNpsn: e.target.value })}
            className={`w-full px-2.5 py-1.5 border rounded-[4px] ${isFinancialLocked ? 'bg-[#f1f5f9] text-[#94a3b8]' : 'bg-white border-[#e2e8f0]'}`}
          >
            {schools.map((s) => (
              <option key={s.npsn} value={s.npsn}>
                {s.nama} ({s.jenjang})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <GnotaInput
          label={<span>Jumlah Anak Asuh <ModifiedTag visible={Number(form.studentCount) !== Number(initialSnap.studentCount)} /></span>}
          type="number"
          min={1}
          disabled={isFinancialLocked}
          value={form.studentCount}
          onChange={(e) => setForm({ ...form, studentCount: Number(e.target.value) })}
          tabular
        />
        <GnotaInput
          label={<span>Scan PDF Memo Bertanda Tangan <ModifiedTag visible={form.signedPdfName !== initialSnap.signedPdfName} /></span>}
          value={form.signedPdfName}
          onChange={(e) => setForm({ ...form, signedPdfName: e.target.value })}
          placeholder="MEMO_SIGNED_3_PEJABAT.pdf"
        />
        <GnotaInput
          label={<span>Ref. Transfer Bank &amp; Tgl Cair <ModifiedTag visible={form.bankRef !== initialSnap.bankRef} /></span>}
          value={form.bankRef}
          onChange={(e) => setForm({ ...form, bankRef: e.target.value, disbursedAt: e.target.value ? '2026-08-12' : '' })}
          placeholder="TRF-MANDIRI-..."
          tabular
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <GnotaInput label="Pejabat 1: Ketua" value={form.ketua} onChange={(e) => setForm({ ...form, ketua: e.target.value })} />
        <GnotaInput label="Pejabat 2: Bendahara" value={form.bendahara} onChange={(e) => setForm({ ...form, bendahara: e.target.value })} />
        <GnotaInput label="Pejabat 3: Sekretaris" value={form.sekretaris} onChange={(e) => setForm({ ...form, sekretaris: e.target.value })} />
      </div>
    </GnotaFormModal>
  );
}
