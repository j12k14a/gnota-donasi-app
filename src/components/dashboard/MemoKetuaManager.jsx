import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { printFormMkd, printMemoDanFpd } from '../../utils/documentExport';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import MemoKetuaModal from '../modals/MemoKetuaModal';
import { Plus, Printer, Edit3, FileText, FileSpreadsheet } from 'lucide-react';

export default function MemoKetuaManager() {
  const { memos, schools, donors, students, showToast } = useApp();
  const [modalState, setModalState] = useState({ open: false, mode: 'create', memo: null });

  const handlePrintMkd = async (memo) => {
    const sch = schools.find((s) => s.npsn === memo.schoolNpsn);
    const dn = donors.find((d) => d.kodeAlokasi === memo.kodeAlokasi);
    const memoStudents = students.filter(
      (st) =>
        (memo.studentIds?.length ? memo.studentIds.includes(st.id) : st.schoolNpsn === memo.schoolNpsn) &&
        st.statusSiswa !== 'Lulus'
    );
    await printFormMkd({ memoOrAlloc: memo, school: sch, donor: dn, students: memoStudents });
    showToast(`Mencetak Formulir MKD untuk ${memo.schoolNama}.`, 'info');
  };

  const handlePrintMemoFpd = async (memo) => {
    const sch = schools.find((s) => s.npsn === memo.schoolNpsn);
    await printMemoDanFpd(memo, sch);
    showToast(`Mencetak Memorandum ${memo.memoNo} & Lampiran FPD Keuangan.`, 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Langkah 5 — Cetak Form MKD, Memorandum Ketua &amp; FPD Keuangan
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Formulir MKD menjadi dasar pembuatan Memo Ketua &amp; FPD (Form Pengajuan Dana) ke Keuangan. Jika disetujui, lanjut cetak Form E-2 di Langkah 6.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', memo: null })}
        >
          <Plus className="w-3.5 h-3.5" /> Buat Memo &amp; FPD Baru
        </GnotaButton>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b] text-[11px] font-bold">
                <th className="py-2.5 px-4">No. Memo, MKD &amp; FPD</th>
                <th className="py-2.5 px-4">Sumber OTA &amp; Sekolah Tujuan</th>
                <th className="py-2.5 px-4 text-right">Volume &amp; Nilai FPD</th>
                <th className="py-2.5 px-4">Status Memo &amp; FPD</th>
                <th className="py-2.5 px-4 text-right">Cetak &amp; Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {memos.map((m) => (
                <tr key={m.id} className="hover:bg-[#f0f7ff]/40">
                  <td className="py-3 px-4 tabular-nums">
                    <div className="font-bold text-[#0059a4]">{m.memoNo}</div>
                    <div className="text-[10.5px] text-[#475569]">FPD: {m.fpdNo || 'FPD/-'}</div>
                    <div className="text-[10.5px] text-[#64748b]">MKD: {m.mkdNo || 'MKD/-'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#1e293b]">{m.schoolNama}</div>
                    <div className="text-[11px] text-[#64748b]">
                      OTA: {m.donorNama} ({m.kodeAlokasi})
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <div className="font-extrabold text-[#1e293b]">
                      {formatRupiah((m.netAidAmount || 0) + (m.opsFeeAmount || 0))}
                    </div>
                    <div className="text-[11px] text-[#64748b]">
                      {m.studentCount} AA ({m.tier}) · Ops {formatRupiah(m.opsFeeAmount || 0)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col items-start gap-1">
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
                      <span className="text-[10.5px] text-[#64748b]">FPD: {m.fpdStatus || 'Diajukan'}</span>
                      {m.bankRef && <span className="text-[10px] text-[#15803d] tabular-nums">{m.bankRef}</span>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <GnotaButton size="xs" variant="secondary" onClick={() => handlePrintMkd(m)}>
                        <FileSpreadsheet className="w-3 h-3" /> Cetak MKD
                      </GnotaButton>
                      <GnotaButton size="xs" variant="secondary" onClick={() => handlePrintMemoFpd(m)}>
                        <Printer className="w-3 h-3" /> Cetak Memo &amp; FPD
                      </GnotaButton>
                      <GnotaButton
                        size="xs"
                        variant="primary"
                        onClick={() => setModalState({ open: true, mode: 'edit', memo: m })}
                      >
                        <Edit3 className="w-3 h-3" /> Proses
                      </GnotaButton>
                    </div>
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
