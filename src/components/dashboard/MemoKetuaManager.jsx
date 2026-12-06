import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge, GnotaInput } from '../ui/GnotaPrimitives';
import { FileUp, CheckCircle2, Banknote, X } from 'lucide-react';

export default function MemoKetuaManager() {
  const { memos, setMemos, showToast, logAuditEvent } = useApp();
  const [uploadMemo, setUploadMemo] = useState(null);
  const [pdfFileName, setPdfFileName] = useState('MEMO_SIGNED_3_PEJABAT.pdf');
  const [realizeMemo, setRealizeMemo] = useState(null);
  const [bankRef, setBankRef] = useState('TRF-MANDIRI-20260812-001');

  const handleConfirmSignedPdf = (e) => {
    e.preventDefault();
    if (!uploadMemo) return;
    setMemos((prev) =>
      prev.map((m) =>
        m.id === uploadMemo.id
          ? { ...m, signedPdfName: pdfFileName, status: 'Siap Cair' }
          : m
      )
    );
    logAuditEvent('UPLOAD_SIGNED_MEMO_PDF', uploadMemo.memoNo, { status: uploadMemo.status }, {
      status: 'Siap Cair',
      signedPdfName: pdfFileName,
    });
    showToast(`Scan PDF ${uploadMemo.memoNo} terunggah. Status: Siap Cair.`, 'success');
    setUploadMemo(null);
  };

  const handleRealizeBank = (e) => {
    e.preventDefault();
    if (!realizeMemo) return;
    setMemos((prev) =>
      prev.map((m) =>
        m.id === realizeMemo.id
          ? { ...m, status: 'Terealisasi', bankRef, disbursedAt: '2026-08-12' }
          : m
      )
    );
    logAuditEvent('REALIZE_BANK_DISBURSEMENT', realizeMemo.memoNo, { status: realizeMemo.status }, {
      status: 'Terealisasi',
      bankRef,
    });
    showToast(`Pencairan bank ${realizeMemo.memoNo} terealisasi (${bankRef}).`, 'success');
    setRealizeMemo(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold text-[#1e293b]">
          Stage 3 — Otorisasi Memo Ketua &amp; Realisasi Pencairan Bank
        </h1>
        <p className="text-[12px] text-[#64748b]">
          Wajib mencatat 3 pejabat penandatangan (Ketua, Bendahara, Sekretaris) dan mengunggah scan PDF bertanda tangan sebelum pencairan.
        </p>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">No. Memo &amp; Kode</th>
                <th className="py-2.5 px-3 font-semibold">Donatur / Sekolah Tujuan</th>
                <th className="py-2.5 px-3 font-semibold">3 Pejabat Penandatangan</th>
                <th className="py-2.5 px-3 font-semibold text-right">Net Aid (+Ops)</th>
                <th className="py-2.5 px-3 font-semibold">Status &amp; Scan PDF</th>
                <th className="py-2.5 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {memos.map((m) => (
                <tr key={m.id} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1e293b]">{m.memoNo}</div>
                    <StatusBadge status="info">{m.kodeAlokasi} · {m.tier}</StatusBadge>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#1e293b]">{m.schoolNama}</div>
                    <div className="text-[11px] text-[#64748b]">{m.donorNama}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[#64748b]">
                    <div>Ketua: {m.signatories.ketua}</div>
                    <div>Bendahara: {m.signatories.bendahara}</div>
                    <div>Sekretaris: {m.signatories.sekretaris}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <div className="font-bold text-[#15803d]">{formatRupiah(m.netAidAmount)}</div>
                    <div className="text-[11px] text-[#64748b]">
                      {m.studentCount} AA · Ops {formatRupiah(m.opsFeeAmount)}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge
                      status={
                        m.status === 'Terealisasi'
                          ? 'verified'
                          : m.status === 'Siap Cair'
                            ? 'info'
                            : 'warning'
                      }
                    >
                      {m.status}
                    </StatusBadge>
                    {m.signedPdfName && (
                      <div className="text-[10px] text-[#64748b] mt-1">{m.signedPdfName}</div>
                    )}
                    {m.bankRef && (
                      <div className="text-[10px] text-[#15803d] font-semibold tabular-nums">{m.bankRef}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {m.status === 'Menunggu TTD & Scan' && (
                      <GnotaButton size="xs" variant="primary" onClick={() => setUploadMemo(m)}>
                        <FileUp className="w-3 h-3" />
                        Unggah Scan PDF
                      </GnotaButton>
                    )}
                    {m.status === 'Siap Cair' && (
                      <GnotaButton size="xs" variant="primary" onClick={() => setRealizeMemo(m)}>
                        <Banknote className="w-3 h-3" />
                        Catat Pencairan
                      </GnotaButton>
                    )}
                    {m.status === 'Terealisasi' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803d]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Upload Signed PDF */}
      {uploadMemo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#1e293b]">Unggah Scan PDF {uploadMemo.memoNo}</h3>
              <button type="button" onClick={() => setUploadMemo(null)} className="p-1 text-[#64748b]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleConfirmSignedPdf} className="space-y-3 text-[12px]">
              <GnotaInput
                label="Nama File Scan PDF (TTD Ketua, Bendahara, Sekretaris)"
                value={pdfFileName}
                onChange={(e) => setPdfFileName(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <GnotaButton variant="secondary" onClick={() => setUploadMemo(null)}>Batal</GnotaButton>
                <GnotaButton type="submit" variant="primary">Simpan &amp; Tandai Siap Cair</GnotaButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Realize Bank Transfer */}
      {realizeMemo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#1e293b]">Catat Realisasi Bank ({realizeMemo.memoNo})</h3>
              <button type="button" onClick={() => setRealizeMemo(null)} className="p-1 text-[#64748b]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleRealizeBank} className="space-y-3 text-[12px]">
              <GnotaInput
                label="Nomor Referensi Transfer Bank"
                value={bankRef}
                onChange={(e) => setBankRef(e.target.value)}
                tabular
              />
              <div className="flex justify-end gap-2">
                <GnotaButton variant="secondary" onClick={() => setRealizeMemo(null)}>Batal</GnotaButton>
                <GnotaButton type="submit" variant="primary">Konfirmasi Terealisasi</GnotaButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
