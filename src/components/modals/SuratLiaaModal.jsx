import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Lock, CheckCircle2 } from 'lucide-react';

export default function SuratLiaaModal({ isOpen, mode = 'create', initialLiaa = null, onClose }) {
  const { liaaList, donors, schools, formE2List, commitSuratLiaa } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialLiaa) {
      return {
        ...initialLiaa,
        donorEmail: initialLiaa.donorEmail || '',
        generatedAt: initialLiaa.generatedAt || new Date().toISOString().split('T')[0],
      };
    }

    const firstE2 = formE2List[0];
    const firstDonor = donors[0];
    const firstSchool = schools.find((s) => s.npsn === firstE2?.schoolNpsn) || schools[0];
    const seq = 330 + liaaList.length;

    return {
      id: `LIAA-${String(liaaList.length + 1).padStart(3, '0')}`,
      liaaNo: `${seq}/PP/YLGN-OTA/VIII/2026`,
      kodeAlokasi: firstDonor?.kodeAlokasi || 'GFSL26',
      donorNama: firstDonor?.nama || '',
      donorEmail: firstDonor?.email || '',
      schoolNama: firstSchool?.nama || '',
      schoolNpsn: firstSchool?.npsn || '',
      e2Id: firstE2?.id || 'E2-001',
      e2Verified: firstE2?.status === 'Terverifikasi',
      tierRows: [
        { tierKey: 'tier_sd_225k', label: 'SD / Sederajat (Net Rp 225.000)', unitTariff: 225000, studentCount: firstE2?.receivedCount || 10, subtotal: (firstE2?.receivedCount || 10) * 225000 },
        { tierKey: 'tier_smp_275k', label: 'SMP / Sederajat (Net Rp 275.000)', unitTariff: 275000, studentCount: 0, subtotal: 0 },
        { tierKey: 'tier_sma_425k', label: 'SMA / SMK (Net Rp 425.000)', unitTariff: 425000, studentCount: 0, subtotal: 0 },
      ],
      opsFeeAmount: (firstE2?.receivedCount || 10) * 25000,
      sisaOpsAmount: 0,
      generatedAt: new Date().toISOString().split('T')[0],
      status: firstE2?.status === 'Terverifikasi' ? 'Terkirim ke OTA' : 'Terkunci (Menunggu Form E-2)',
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
  }, [isOpen, mode, initialLiaa]);

  const totalNet = form.tierRows.reduce((s, r) => s + r.subtotal, 0);
  const totalAll = totalNet + (Number(form.opsFeeAmount) || 0) + (Number(form.sisaOpsAmount) || 0);
  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form) || mode === 'create';
  const canProceed = Boolean(form.liaaNo.trim() && form.e2Verified);

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'liaaNo', label: 'Nomor Surat LIAA' },
        { key: 'donorEmail', label: 'Email OTA Penerima LIAA' },
        { key: 'status', label: 'Status Publikasi LIAA' },
        { key: 'generatedAt', label: 'Tanggal Terbit LIAA' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const record = {
      ...form,
      status: form.e2Verified ? 'Terkirim ke OTA' : 'Terkunci (Menunggu Form E-2)',
      generatedAt: form.e2Verified ? form.generatedAt || new Date().toISOString().split('T')[0] : null,
    };
    commitSuratLiaa({
      mode,
      liaaRecord: record,
      diffSummary: {
        before: mode === 'edit' ? { status: initialSnap.status } : null,
        after: { liaaNo: record.liaaNo, status: record.status, totalAll },
      },
    });
    onClose();
  };

  return (
    <GnotaFormModal
      isOpen={isOpen}
      mode={mode}
      title={mode === 'edit' ? `Terbitkan & Kirim Surat LIAA — ${form.liaaNo}` : 'Langkah 8 — Buat Surat LIAA Baru untuk OTA'}
      subtitle="Laporan Identitas Anak Asuh (LIAA) berisi rincian a–e dan lampiran biodata anak asuh yang telah diverifikasi Form E-2."
      isDirty={isDirty}
      canProceedToStep2={canProceed}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      impactSummary={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
          <div>
            <div className="text-[#64748b]">No. Surat LIAA &amp; Ref E-2</div>
            <div className="font-bold text-[#0059a4] tabular-nums">{form.liaaNo}</div>
            <div className="text-[11px] text-[#64748b]">Form E-2: {form.e2Id}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Donatur / OTA &amp; Sekolah</div>
            <div className="font-bold text-[#1e293b]">{form.donorNama}</div>
            <div className="text-[11px] text-[#64748b]">{form.schoolNama}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Total Pertanggungjawaban LIAA</div>
            <div className="font-extrabold text-[#15803d] tabular-nums">{formatRupiah(totalAll)}</div>
          </div>
        </div>
      }
    >
      {!form.e2Verified ? (
        <div className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-[6px] text-[#991b1b] text-[12px] flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          LIAA masih <strong>TERKUNCI</strong> karena Formulir E-2 ({form.e2Id}) belum berstatus Terverifikasi di Langkah 7.
        </div>
      ) : (
        <div className="p-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-[6px] text-[#166534] text-[12px] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Form E-2 ({form.e2Id}) telah kembali &amp; terverifikasi. LIAA siap diterbitkan dan dikirimkan ke OTA.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <GnotaInput
          label="Nomor Surat LIAA"
          value={form.liaaNo}
          onChange={(e) => setForm({ ...form, liaaNo: e.target.value })}
          tabular
        />
        <GnotaInput
          label={<span>Email OTA Tujuan <ModifiedTag visible={form.donorEmail !== initialSnap.donorEmail} /></span>}
          value={form.donorEmail}
          onChange={(e) => setForm({ ...form, donorEmail: e.target.value })}
          placeholder="email-donatur@domain.com"
        />
        <GnotaInput
          label="Tanggal Terbit LIAA"
          type="date"
          value={form.generatedAt}
          onChange={(e) => setForm({ ...form, generatedAt: e.target.value })}
          tabular
        />
      </div>

      <div className="border border-[#e5e7eb] rounded-[6px] overflow-hidden">
        <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] font-bold text-[12px] text-[#1e293b]">
          Rincian Pertanggungjawaban (Poin a–e Surat LIAA)
        </div>
        <div className="p-3 space-y-1.5 text-[11.5px] tabular-nums">
          {form.tierRows.map((tr) => (
            <div key={tr.tierKey} className="flex justify-between">
              <span>{tr.label} · {tr.studentCount} AA</span>
              <span className="font-bold">{formatRupiah(tr.subtotal)}</span>
            </div>
          ))}
          <div className="flex justify-between">
            <span>Biaya Operasional Penyaluran</span>
            <span className="font-bold">{formatRupiah(form.opsFeeAmount || 0)}</span>
          </div>
          <div className="flex justify-between">
            <span>Sisa Dana ditambahkan ke Operasional</span>
            <span>{formatRupiah(form.sisaOpsAmount || 0)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#e2e8f0] text-[13px] font-extrabold text-[#0059a4]">
            <span>Total Pertanggungjawaban</span>
            <span>{formatRupiah(totalAll)}</span>
          </div>
        </div>
      </div>
    </GnotaFormModal>
  );
}
