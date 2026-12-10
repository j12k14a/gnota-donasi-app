import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateE2Realization, formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput, GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import { AlertTriangle, Camera, Receipt, FileCheck2 } from 'lucide-react';

export default function FormE2Modal({ isOpen, initialE2 = null, onClose }) {
  const { tahunAjaran, commitFormE2 } = useApp();

  const buildInitial = () => {
    if (!initialE2) return null;
    return {
      ...initialE2,
      signedE2Pdf: initialE2.signedE2Pdf || '',
      fotoDokumentasi: initialE2.fotoDokumentasi || '',
      buktiPembelian: initialE2.buktiPembelian || '',
      tglKembaliE2: initialE2.tglKembaliE2 || new Date().toISOString().split('T')[0],
      catatanLpj: initialE2.catatanLpj || '',
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);

  useEffect(() => {
    if (isOpen && initialE2) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
    }
  }, [isOpen, initialE2]);

  const diffRows = useMemo(
    () =>
      form && initialSnap
        ? computeFieldDiffs(initialSnap, form, [
            { key: 'status', label: 'Keputusan LPJ Form E-2' },
            { key: 'returnedCount', label: 'Siswa Tidak Diambil / Dikembalikan' },
            { key: 'signedE2Pdf', label: 'Scan Form E-2 Bertanda Tangan' },
            { key: 'fotoDokumentasi', label: 'Foto Dokumentasi Penyerahan' },
            { key: 'buktiPembelian', label: 'Bukti Pembelian / Nota Sekolah' },
            { key: 'tglKembaliE2', label: 'Tanggal Kembali E-2' },
          ])
        : [],
    [initialSnap, form]
  );

  if (!form || !initialSnap) return null;

  const calc = calculateE2Realization(form.totalStudents, form.returnedCount, form.tier, tahunAjaran);
  const isBlacklist = form.status === 'Tidak Kembali (Blokir)';
  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const canProceed = isBlacklist
    ? true
    : form.status === 'Terverifikasi'
    ? Boolean(form.signedE2Pdf.trim())
    : true;

  const handleAttachSamples = () => {
    const slug = String(form.schoolNpsn || 'SCH');
    setForm((prev) => ({
      ...prev,
      signedE2Pdf: prev.signedE2Pdf || `FORM_E2_${slug}_TTD.pdf`,
      fotoDokumentasi: prev.fotoDokumentasi || `FOTO_PENYERAHAN_${slug}.jpg`,
      buktiPembelian: prev.buktiPembelian || `NOTA_PEMBELIAN_${slug}.pdf`,
      status: 'Terverifikasi',
      isReturned: true,
    }));
  };

  const handleSave = () => {
    const record = {
      ...form,
      receivedCount: calc.receivedCount,
      returnedCount: calc.returnedCount,
      returnedAmount: calc.returnedAmount,
      signedE2Pdf: isBlacklist ? null : form.signedE2Pdf.trim() || null,
      fotoDokumentasi: isBlacklist ? null : form.fotoDokumentasi.trim() || null,
      buktiPembelian: isBlacklist ? null : form.buktiPembelian.trim() || null,
      tglKembaliE2: form.status === 'Terverifikasi' ? form.tglKembaliE2 : null,
      isReturned: form.status === 'Terverifikasi',
    };

    commitFormE2({
      e2Record: record,
      diffSummary: {
        before: { status: initialSnap.status, isReturned: initialSnap.isReturned },
        after: { status: record.status, isReturned: record.isReturned, receivedCount: record.receivedCount },
      },
    });
    onClose();
  };

  return (
    <GnotaFormModal
      isOpen={isOpen}
      mode="edit"
      title={`Langkah 7 — Verifikasi Kembali Form E-2 & LPJ (${form.schoolNama})`}
      subtitle="Catat pengembalian Form E-2 bertanda tangan beserta foto dokumentasi & bukti pembelian/nota, atau tandai Tidak Kembali untuk memblokir sekolah tahun depan."
      isDirty={isDirty}
      canProceedToStep2={canProceed}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      impactSummary={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
          <div>
            <div className="text-[#64748b]">Status Form E-2</div>
            <div className="mt-0.5">
              <StatusBadge status={isBlacklist ? 'danger' : form.status === 'Terverifikasi' ? 'verified' : 'warning'}>
                {form.status}
              </StatusBadge>
            </div>
          </div>
          <div>
            <div className="text-[#64748b]">Tersalurkan vs Refund</div>
            <div className="font-bold text-[#1e293b] tabular-nums">
              {calc.receivedCount} AA ({calc.realizationPct}%) · Refund {calc.returnedCount} AA
            </div>
          </div>
          <div>
            <div className="text-[#64748b]">Realisasi Dana Net</div>
            <div className="font-extrabold text-[#15803d] tabular-nums">{formatRupiah(calc.realizedNetAmount)}</div>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-[#1e293b] mb-1">
            Keputusan Status LPJ Sekolah <ModifiedTag visible={form.status !== initialSnap.status} />
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white font-semibold"
          >
            <option value="Terverifikasi">Sudah Kembali &amp; Sah (Terverifikasi)</option>
            <option value="SLA Peringatan">Menunggu Pengembalian (SLA Peringatan)</option>
            <option value="SLA Terlambat (>30 Hari)">SLA Terlambat (&gt;30 Hari)</option>
            <option value="Tidak Kembali (Blokir)">TIDAK KEMBALI — Blokir Sekolah Tahun Depan</option>
          </select>
        </div>
        <GnotaInput
          label="Jumlah Siswa Tidak Mengambil / Refund"
          type="number"
          value={form.returnedCount}
          onChange={(e) => setForm({ ...form, returnedCount: Number(e.target.value) })}
          tabular
        />
        <GnotaInput
          label="Tanggal Diterima Kembali di GNOTA"
          type="date"
          value={form.tglKembaliE2}
          disabled={isBlacklist}
          onChange={(e) => setForm({ ...form, tglKembaliE2: e.target.value })}
          tabular
        />
      </div>

      {isBlacklist ? (
        <div className="p-3.5 bg-[#fef2f2] border border-[#fecaca] rounded-[6px] text-[#991b1b] text-[12px] flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Konsekuensi Wajib SOP Langkah 7: Pemblokiran Sekolah</div>
            <p className="mt-0.5">
              Sekolah <strong>{form.schoolNama}</strong> akan otomatis ditandai <strong>Diblokir Form E-2</strong> di Master Sekolah, sehingga tidak bisa menerima alokasi bantuan anak asuh di tahun berikutnya, dan Surat LIAA ke donatur tetap terkunci sampai diselesaikan.
            </p>
          </div>
        </div>
      ) : (
        <div className="border border-[#e5e7eb] rounded-[6px] p-3.5 bg-[#f8fafc] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[12px] text-[#1e293b]">
              Kelengkapan Dokumen LPJ Wajib dari Sekolah
            </span>
            <GnotaButton size="xs" variant="secondary" onClick={handleAttachSamples}>
              <FileCheck2 className="w-3 h-3" /> Lengkapi Berkas &amp; Tandai Sah
            </GnotaButton>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <GnotaInput
              label={<span className="flex items-center gap-1"><FileCheck2 className="w-3 h-3" /> Scan Form E-2 Bertanda Tangan*</span>}
              value={form.signedE2Pdf}
              onChange={(e) => setForm({ ...form, signedE2Pdf: e.target.value })}
              placeholder="FORM_E2_TTD.pdf"
            />
            <GnotaInput
              label={<span className="flex items-center gap-1"><Camera className="w-3 h-3" /> Foto Penyerahan / Anak Asuh</span>}
              value={form.fotoDokumentasi}
              onChange={(e) => setForm({ ...form, fotoDokumentasi: e.target.value })}
              placeholder="FOTO_PENYERAHAN.jpg"
            />
            <GnotaInput
              label={<span className="flex items-center gap-1"><Receipt className="w-3 h-3" /> Bukti Pembelian / Nota Kuitansi</span>}
              value={form.buktiPembelian}
              onChange={(e) => setForm({ ...form, buktiPembelian: e.target.value })}
              placeholder="NOTA_SERAGAM.pdf"
            />
          </div>
        </div>
      )}

      <GnotaInput
        label="Catatan Pemeriksaan LPJ"
        value={form.catatanLpj}
        onChange={(e) => setForm({ ...form, catatanLpj: e.target.value })}
        placeholder="Catatan kelengkapan ttd Kepsek, Komite, foto bukti bayar/pembelian..."
      />
    </GnotaFormModal>
  );
}
