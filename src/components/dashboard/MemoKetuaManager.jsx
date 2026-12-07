import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import MemoKetuaModal from '../modals/MemoKetuaModal';
import { Plus, Edit3, CheckCircle2 } from 'lucide-react';

export default function MemoKetuaManager() {
  const { memos } = useApp();
  const [modalState, setModalState] = useState({ open: false, mode: 'create', memo: null });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Stage 3 — Otorisasi Memo Ketua &amp; Realisasi Pencairan Bank
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Wajib mencatat 3 pejabat penandatangan (Ketua, Bendahara, Sekretaris) dan mengunggah scan PDF bertanda tangan sebelum pencairan.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', memo: null })}
        >
          <Plus className="w-3.5 h-3.5" />
          Buat Memo Ketua Baru
        </GnotaButton>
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
                      {m.status === 'Terealisasi' && <CheckCircle2 className="w-3 h-3" />}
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
                    <GnotaButton
                      size="xs"
                      variant={m.status === 'Terealisasi' ? 'secondary' : 'primary'}
                      onClick={() => setModalState({ open: true, mode: 'edit', memo: m })}
                    >
                      <Edit3 className="w-3 h-3" />
                      {m.status === 'Terealisasi' ? 'Edit / Lihat' : 'Otorisasi / Edit'}
                    </GnotaButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <MemoKetuaModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialMemo={modalState.memo}
        onClose={() => setModalState({ open: false, mode: 'create', memo: null })}
      />
    </div>
  );
}
