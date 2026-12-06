import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge, GnotaInput } from '../ui/GnotaPrimitives';
import { AlertCircle, CheckCircle2, FileUp, X } from 'lucide-react';

export default function MonitoringE2() {
  const { formE2List, setFormE2List, setLiaaList, showToast, logAuditEvent } = useApp();
  const [selectedE2, setSelectedE2] = useState(null);
  const [pdfName, setPdfName] = useState('FORM_E2_TERVERIFIKASI.pdf');
  const [returnedCount, setReturnedCount] = useState(0);

  const openVerifyModal = (e2) => {
    setSelectedE2(e2);
    setPdfName(`FORM_E2_${e2.schoolNpsn}_SIGNED.pdf`);
    setReturnedCount(e2.returnedCount);
  };

  const handleVerifyE2 = (e) => {
    e.preventDefault();
    if (!selectedE2) return;
    const unitNet = selectedE2.tier === 'SD' ? 225000 : selectedE2.tier === 'SMP' ? 275000 : 425000;
    const adjReturned = Math.max(0, Number(returnedCount) || 0);
    const adjReceived = selectedE2.totalStudents - adjReturned;
    const adjAmount = adjReturned * unitNet;

    setFormE2List((prev) =>
      prev.map((item) =>
        item.id === selectedE2.id
          ? {
              ...item,
              receivedCount: adjReceived,
              returnedCount: adjReturned,
              returnedAmount: adjAmount,
              signedE2Pdf: pdfName,
              status: 'Terverifikasi',
            }
          : item
      )
    );

    // Unlock linked Surat LIAA in Stage 5
    setLiaaList((prev) =>
      prev.map((l) =>
        l.e2Id === selectedE2.id
          ? { ...l, e2Verified: true, status: 'Siap Generate' }
          : l
      )
    );

    logAuditEvent('VERIFY_FORM_E2', `${selectedE2.id} (${selectedE2.schoolNama})`, {
      status: selectedE2.status,
      returnedCount: selectedE2.returnedCount,
    }, {
      status: 'Terverifikasi',
      receivedCount: adjReceived,
      returnedCount: adjReturned,
      signedE2Pdf: pdfName,
    });

    showToast(`Form E-2 ${selectedE2.schoolNama} terverifikasi. Surat LIAA kini terbuka.`, 'success');
    setSelectedE2(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold text-[#1e293b]">
          Stage 4 — Monitoring Paket Bantuan (`Formulir E-2`)
        </h1>
        <p className="text-[12px] text-[#64748b]">
          Pemantauan tanda terima sekolah, peringatan SLA 30 hari pasca-cair, unggah scan Form E-2, dan penyesuaian dana tidak diambil.
        </p>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">ID E-2 / Memo</th>
                <th className="py-2.5 px-3 font-semibold">Sekolah Mitra</th>
                <th className="py-2.5 px-3 font-semibold text-right">SLA Pasca-Cair</th>
                <th className="py-2.5 px-3 font-semibold text-right">Tanda Terima</th>
                <th className="py-2.5 px-3 font-semibold text-right">Retur / Tidak Diambil</th>
                <th className="py-2.5 px-3 font-semibold">Status &amp; Scan E-2</th>
                <th className="py-2.5 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {formE2List.map((e2) => (
                <tr key={e2.id} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1e293b]">{e2.id}</div>
                    <div className="text-[11px] text-[#64748b]">{e2.memoNo}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#1e293b]">{e2.schoolNama}</div>
                    <div className="text-[11px] text-[#64748b] tabular-nums">
                      NPSN {e2.schoolNpsn} · {e2.tier}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <div className={`font-bold ${e2.daysElapsed > 30 ? 'text-[#b91c1c]' : 'text-[#1e293b]'}`}>
                      {e2.daysElapsed} / 30 Hari
                    </div>
                    <div className="text-[10px] text-[#64748b]">Cair: {e2.disbursedAt}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold">
                    {e2.receivedCount} / {e2.totalStudents} AA
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    {e2.returnedCount > 0 ? (
                      <span className="text-[#b91c1c] font-bold">
                        {e2.returnedCount} AA ({formatRupiah(e2.returnedAmount)})
                      </span>
                    ) : (
                      <span className="text-[#64748b]">0 AA</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={e2.status === 'Terverifikasi' ? 'verified' : 'error'}>
                      {e2.status === 'Terverifikasi' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <AlertCircle className="w-3 h-3" />
                      )}
                      {e2.status}
                    </StatusBadge>
                    {e2.signedE2Pdf && (
                      <div className="text-[10px] text-[#64748b] mt-1">{e2.signedE2Pdf}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {e2.status !== 'Terverifikasi' ? (
                      <GnotaButton size="xs" variant="primary" onClick={() => openVerifyModal(e2)}>
                        <FileUp className="w-3 h-3" />
                        Verifikasi E-2
                      </GnotaButton>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#15803d]">Tervalidasi</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Verify Form E-2 & Adjustment */}
      {selectedE2 && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#1e293b]">
                Verifikasi Form E-2 ({selectedE2.schoolNama})
              </h3>
              <button type="button" onClick={() => setSelectedE2(null)} className="p-1 text-[#64748b]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleVerifyE2} className="space-y-3 text-[12px]">
              <GnotaInput
                label="Jumlah Paket Tidak Diambil / Dikembalikan (Retur)"
                type="number"
                min={0}
                max={selectedE2.totalStudents}
                value={returnedCount}
                onChange={(e) => setReturnedCount(e.target.value)}
                tabular
                hint={`Total alokasi awal: ${selectedE2.totalStudents} siswa.`}
              />
              <GnotaInput
                label="Nama File Scan PDF Form E-2 Bertanda Tangan"
                value={pdfName}
                onChange={(e) => setPdfName(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <GnotaButton variant="secondary" onClick={() => setSelectedE2(null)}>Batal</GnotaButton>
                <GnotaButton type="submit" variant="primary">Simpan &amp; Buka Kunci LIAA</GnotaButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
