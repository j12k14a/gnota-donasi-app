import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { printFormE2Kosong } from '../../utils/documentExport';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import FormE2Modal from '../modals/FormE2Modal';
import { Printer, ClipboardCheck, AlertTriangle, CheckCircle2, Camera, FileText, Receipt } from 'lucide-react';

export default function MonitoringE2() {
  const { formE2List, schools, students, donors, showToast } = useApp();
  const [editingE2, setEditingE2] = useState(null);

  const verifiedCount = formE2List.filter((e) => e.status === 'Terverifikasi').length;
  const blockedCount = formE2List.filter((e) => e.status === 'Tidak Kembali (Blokir)').length;
  const pendingCount = formE2List.length - verifiedCount - blockedCount;

  const handlePrintKosong = async (row) => {
    const sch = schools.find((s) => s.npsn === row.schoolNpsn);
    const schoolStudents = students.filter((st) => st.schoolNpsn === row.schoolNpsn && st.statusSiswa !== 'Lulus');
    await printFormE2Kosong({ e2: row, school: sch, students: schoolStudents, donors });
    showToast(`Mencetak Formulir E-2 Kosong (12 Kolom) untuk ${row.schoolNama}.`, 'info');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
          Formulir E-2 &amp; Monitoring Pengembalian LPJ Sekolah
        </h1>
        <p className="text-[12.5px] text-[#57534E] mt-0.5">
          Cetak Formulir E-2 kosong per sekolah untuk ditandatangani, lalu verifikasi pengembalian beserta foto &amp; bukti pembelian. Sekolah yang tidak mengembalikan wajib ditandai blokir tahun berikutnya.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Form E-2 Kembali &amp; Sah</div>
          <div className="text-[20px] font-extrabold text-[#166534] tabular-nums">{verifiedCount} Sekolah</div>
        </div>
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Menunggu Pengembalian / SLA</div>
          <div className="text-[20px] font-extrabold text-[#9A5B13] tabular-nums">{pendingCount} Sekolah</div>
        </div>
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Tidak Kembali (Diblokir Tahun Depan)</div>
          <div className="text-[20px] font-extrabold text-[#9F2B2B] tabular-nums">{blockedCount} Sekolah</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] font-bold">
                <th className="py-2.5 px-4">ID E-2 &amp; Memo</th>
                <th className="py-2.5 px-4">Sekolah &amp; Durasi SLA</th>
                <th className="py-2.5 px-4 text-right">Siswa Diterima / Refund</th>
                <th className="py-2.5 px-4">Bukti LPJ (TTD, Foto, Nota)</th>
                <th className="py-2.5 px-4">Status Kembali &amp; Blokir</th>
                <th className="py-2.5 px-4 text-right">Cetak E-2 &amp; Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {formE2List.map((row) => (
                <tr key={row.id} className={row.status === 'Tidak Kembali (Blokir)' ? 'bg-red-50/40' : 'hover:bg-[#EEF4FA]/40'}>
                  <td className="py-3 px-4 tabular-nums">
                    <div className="font-bold text-[#0E4172]">{row.id}</div>
                    <div className="text-[10.5px] text-[#78716C]">Memo: {row.memoNo}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#1C1917]">{row.schoolNama}</div>
                    <div className="text-[11px] text-[#78716C] tabular-nums">
                      Cair: {row.disbursedAt} · Hari ke-{row.daysElapsed}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">
                    <div className="font-bold text-[#1C1917]">{row.receivedCount} / {row.totalStudents} AA</div>
                    <div className="text-[10.5px] text-[#78716C]">
                      Refund: {row.returnedCount} AA ({formatRupiah(row.returnedAmount)})
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge status={row.signedE2Pdf ? 'verified' : 'neutral'}>
                        <FileText className="w-3 h-3" /> E-2 TTD
                      </StatusBadge>
                      <StatusBadge status={row.fotoDokumentasi ? 'verified' : 'neutral'}>
                        <Camera className="w-3 h-3" /> Foto
                      </StatusBadge>
                      <StatusBadge status={row.buktiPembelian ? 'verified' : 'neutral'}>
                        <Receipt className="w-3 h-3" /> Nota Beli
                      </StatusBadge>
                    </div>
                    {row.catatanLpj && <div className="text-[10.5px] text-[#78716C] mt-1 line-clamp-1">{row.catatanLpj}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      status={
                        row.status === 'Terverifikasi'
                          ? 'verified'
                          : row.status === 'Tidak Kembali (Blokir)'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {row.status === 'Terverifikasi' ? (
                        <><CheckCircle2 className="w-3 h-3" /> Sudah Kembali</>
                      ) : row.status === 'Tidak Kembali (Blokir)' ? (
                        <><AlertTriangle className="w-3 h-3" /> Tidak Kembali (Blokir)</>
                      ) : (
                        row.status
                      )}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <GnotaButton size="xs" variant="secondary" onClick={() => handlePrintKosong(row)}>
                        <Printer className="w-3 h-3" /> Cetak E-2 Kosong
                      </GnotaButton>
                      <GnotaButton size="xs" variant="primary" onClick={() => setEditingE2(row)}>
                        <ClipboardCheck className="w-3 h-3" /> Proses LPJ
                      </GnotaButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FormE2Modal
        isOpen={Boolean(editingE2)}
        initialE2={editingE2}
        onClose={() => setEditingE2(null)}
      />
    </div>
  );
}
