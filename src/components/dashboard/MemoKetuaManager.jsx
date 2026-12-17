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
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Form MKD, Memorandum Ketua &amp; FPD Keuangan
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Formulir MKD menjadi dasar pembuatan Memo Ketua &amp; FPD (Form Pengajuan Dana) ke Keuangan. Jika disetujui, lanjut cetak Form E-2.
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

      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] font-bold">
                <th className="py-2.5 px-4">No. Memo, MKD &amp; FPD</th>
                <th className="py-2.5 px-4">Sumber OTA &amp; Sekolah Tujuan</th>
                <th className="py-2.5 px-4 text-right">Volume &amp; Nilai FPD</th>
                <th className="py-2.5 px-4">Status Memo &amp; FPD</th>
                <th className="py-2.5 px-4 text-right">Cetak &amp; Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {memos.map((m) => (
                <tr key={m.id} className="hover:bg-[#EEF4FA]/40">
                  <td className="py-3 px-4 tabular-nums">
                    <div className="font-bold text-[#0E4172]">{m.memoNo}</div>
                    <div className="text-[10.5px] text-[#57534E]">FPD: {m.fpdNo || 'FPD/-'}</div>
                    <div className="text-[10.5px] text-[#78716C]">MKD: {m.mkdNo || 'MKD/-'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#1C1917]">{m.schoolNama}</div>
                    <div className="text-[11px] text-[#78716C]">
                      OTA: {m.donorNama} ({m.kodeAlokasi})
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <div className="font-extrabold text-[#1C1917]">
                      {formatRupiah((m.netAidAmount || 0) + (m.opsFeeAmount || 0))}
                    </div>
                    <div className="text-[11px] text-[#78716C]">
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
                      <span className="text-[10.5px] text-[#78716C]">FPD: {m.fpdStatus || 'Diajukan'}</span>
                      {m.bankRef && <span className="text-[10px] text-[#166534] tabular-nums">{m.bankRef}</span>}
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
