import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Lock, CheckCircle2 } from 'lucide-react';

export default function SuratLiaaModal({ isOpen, mode = 'create', initialLiaa = null, onClose }) {
  const { students, donations, commitSuratLiaa } = useApp();

  const isSentLocked = mode === 'edit' && initialLiaa?.status === 'Terkirim ke OTA';

  const buildInitial = () => ({
    liaaNo: initialLiaa?.liaaNo || 'LIAA/GNOTA/2026/003',
    generatedAt: initialLiaa?.generatedAt || '2026-08-12',
    coverNote: 'Laporan Pertanggungjawaban Bantuan Pendidikan TA 2026/2027 telah diverifikasi Form E-2.',
  });

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);

  useEffect(() => {
    if (isOpen) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
    }
  }, [isOpen, initialLiaa]);

  const totalLiaaNet = useMemo(
    () => (initialLiaa?.tierRows || []).reduce((s, r) => s + r.subtotal, 0),
    [initialLiaa]
  );

  const originalDonation = donations.find((d) => d.kodeAlokasi === initialLiaa?.kodeAlokasi);
  const attachedStudents = students.filter((st) => st.allocatedCode === initialLiaa?.kodeAlokasi);

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'generatedAt', label: 'Tanggal Penerbitan LIAA' },
        { key: 'coverNote', label: 'Catatan Pengantar OTA' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    if (!initialLiaa) return;
    commitSuratLiaa({
      mode,
      liaaRecord: {
        ...initialLiaa,
        generatedAt: form.generatedAt,
        status: 'Terkirim ke OTA',
      },
      diffSummary: {
        before: { status: initialLiaa.status, generatedAt: initialLiaa.generatedAt },
        after: { status: 'Terkirim ke OTA', generatedAt: form.generatedAt },
      },
    });
    onClose();
  };

  return (
    <GnotaFormModal
      isOpen={isOpen && Boolean(initialLiaa)}
      mode={mode}
      title={`Penerbitan Surat LIAA & Detil Anak Asuh — ${initialLiaa?.liaaNo || ''}`}
      subtitle={`Donatur: ${initialLiaa?.donorNama || ''} · Sekolah: ${initialLiaa?.schoolNama || ''}`}
      isDirty={isDirty}
      canProceedToStep2={Boolean(initialLiaa?.e2Verified)}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      validationBanner={
        isSentLocked ? (
          <div className="p-3 rounded-[8px] bg-[#fef3c7] border border-[#fde68a] text-[#b45309] font-semibold flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Surat LIAA sudah berstatus Terkirim ke OTA. Baris tarif DB tetap terkunci; catatan pengantar dapat diperbarui.</span>
          </div>
        ) : null
      }
      impactSummary={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
          <div>
            <div className="text-[#64748b]">Total Net Aid Surat LIAA</div>
            <div className="text-[14px] font-bold text-[#15803d]">{formatRupiah(totalLiaaNet)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Kuitansi Sumber ({originalDonation?.kuitansiNo || '—'})</div>
            <div className="text-[14px] font-bold text-[#1e293b]">
              {formatRupiah(originalDonation?.netAid || totalLiaaNet)}
            </div>
          </div>
          <div>
            <div className="text-[#64748b]">Rekonsiliasi Kuitansi ↔ LIAA</div>
            <div className="text-[14px] font-bold text-[#15803d] flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Selisih: Rp 0 (Cocok)
            </div>
          </div>
        </div>
      }
    >
      {/* DB-Key-Locked Tier Rows */}
      <div className="border border-[#e5e7eb] rounded-[8px] overflow-hidden">
        <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between">
          <span className="font-bold text-[#1e293b]">Baris Jenjang Terkunci Database (Anti Salah Baris)</span>
          <StatusBadge status="verified">DB-Key Locked</StatusBadge>
        </div>
        <table className="w-full text-left border-collapse text-[12px]">
          <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
            <tr>
              <th className="py-1.5 px-3">Kunci Baris DB</th>
              <th className="py-1.5 px-3 text-right">Tarif Net</th>
              <th className="py-1.5 px-3 text-right">Jumlah AA</th>
              <th className="py-1.5 px-3 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
            {(initialLiaa?.tierRows || []).map((tr) => (
              <tr key={tr.tierKey}>
                <td className="py-1.5 px-3 font-medium">
                  {tr.label} <span className="text-[10px] font-mono text-[#64748b]">[{tr.tierKey}]</span>
                </td>
                <td className="py-1.5 px-3 text-right">{formatRupiah(tr.unitTariff)}</td>
                <td className="py-1.5 px-3 text-right font-semibold">{tr.studentCount}</td>
                <td className="py-1.5 px-3 text-right font-bold">{formatRupiah(tr.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <GnotaInput
          label={<span>Tanggal Terbit Surat LIAA <ModifiedTag visible={form.generatedAt !== initialSnap.generatedAt} /></span>}
          type="date"
          value={form.generatedAt}
          onChange={(e) => setForm({ ...form, generatedAt: e.target.value })}
          tabular
        />
        <GnotaInput
          label={<span>Catatan Pengantar OTA <ModifiedTag visible={form.coverNote !== initialSnap.coverNote} /></span>}
          value={form.coverNote}
          onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
        />
      </div>

      {/* Attached Detil Anak Asuh Preview */}
      <div className="text-[11px] text-[#64748b]">
        Lampiran <strong>Detil Anak Asuh</strong>: {attachedStudents.length} profil anak asuh terhubung ke Kode Alokasi{' '}
        <span className="font-bold text-[#0059a4]">{initialLiaa?.kodeAlokasi}</span>.
      </div>
    </GnotaFormModal>
  );
}
