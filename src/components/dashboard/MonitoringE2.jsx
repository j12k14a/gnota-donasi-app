import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import FormE2Modal from '../modals/FormE2Modal';
import { AlertCircle, CheckCircle2, FileUp, Edit3 } from 'lucide-react';

export default function MonitoringE2() {
  const { formE2List } = useApp();
  const [selectedE2, setSelectedE2] = useState(null);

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
                    <GnotaButton
                      size="xs"
                      variant={e2.status === 'Terverifikasi' ? 'secondary' : 'primary'}
                      onClick={() => setSelectedE2(e2)}
                    >
                      {e2.status === 'Terverifikasi' ? (
                        <>
                          <Edit3 className="w-3 h-3" /> Edit E-2
                        </>
                      ) : (
                        <>
                          <FileUp className="w-3 h-3" /> Verifikasi E-2
                        </>
                      )}
                    </GnotaButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FormE2Modal
        isOpen={Boolean(selectedE2)}
        initialE2={selectedE2}
        onClose={() => setSelectedE2(null)}
      />
    </div>
  );
}
