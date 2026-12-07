import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import SuratLiaaModal from '../modals/SuratLiaaModal';
import { Lock, Printer, Archive, CheckCircle2, X, Edit3 } from 'lucide-react';

export default function SuratLiaaGenerator() {
  const { liaaList, students, showToast } = useApp();
  const [previewLiaa, setPreviewLiaa] = useState(null);
  const [modalState, setModalState] = useState({ open: false, mode: 'create', liaa: null });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Stage 5 — Generator Surat LIAA &amp; Detil Anak Asuh
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Terkunci hingga Form E-2 terverifikasi. Baris tarif (SD 225rb, SMP 275rb, SMA 425rb) terikat langsung ke kunci database.
          </p>
        </div>
        <GnotaButton
          variant="secondary"
          size="sm"
          onClick={() =>
            showToast('Simulasi ekspor paket ZIP: LIAA_Pack_TA2026_Tahap1.zip (PDF + Detil AA).', 'info')
          }
        >
          <Archive className="w-3.5 h-3.5" />
          Ekspor Massal ZIP Pack
        </GnotaButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {liaaList.map((liaa) => {
          const totalNet = liaa.tierRows.reduce((s, r) => s + r.subtotal, 0);
          return (
            <div
              key={liaa.id}
              className="bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#e5e7eb] pb-3">
                <div>
                  <div className="text-[14px] font-bold text-[#1e293b] tabular-nums">{liaa.liaaNo}</div>
                  <div className="text-[12px] text-[#64748b]">
                    {liaa.donorNama} → <strong>{liaa.schoolNama}</strong> ({liaa.kodeAlokasi})
                  </div>
                </div>
                <StatusBadge
                  status={
                    liaa.status === 'Terkirim ke OTA'
                      ? 'verified'
                      : liaa.e2Verified
                        ? 'info'
                        : 'error'
                  }
                >
                  {!liaa.e2Verified && <Lock className="w-3 h-3" />}
                  {liaa.status}
                </StatusBadge>
              </div>

              {/* DB-Key-Locked Tier Rows */}
              <table className="w-full text-[12px] border border-[#e2e8f0]">
                <thead className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b]">
                  <tr>
                    <th className="py-1.5 px-3 text-left">Baris Jenjang (DB Key)</th>
                    <th className="py-1.5 px-3 text-right">Tarif Net</th>
                    <th className="py-1.5 px-3 text-right">Jumlah AA</th>
                    <th className="py-1.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                  {liaa.tierRows.map((tr) => (
                    <tr key={tr.tierKey}>
                      <td className="py-1.5 px-3 font-medium">
                        {tr.label}{' '}
                        <span className="text-[10px] text-[#64748b] font-mono">[{tr.tierKey}]</span>
                      </td>
                      <td className="py-1.5 px-3 text-right">{formatRupiah(tr.unitTariff)}</td>
                      <td className="py-1.5 px-3 text-right font-semibold">{tr.studentCount}</td>
                      <td className="py-1.5 px-3 text-right font-bold">{formatRupiah(tr.subtotal)}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#f0f7ff] font-bold text-[#0059a4]">
                    <td colSpan={3} className="py-2 px-3">Total Pertanggungjawaban Net Aid</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(totalNet)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-center justify-between gap-2 pt-1">
                <GnotaButton
                  size="sm"
                  variant="secondary"
                  disabled={!liaa.e2Verified}
                  onClick={() => setPreviewLiaa(liaa)}
                >
                  <Printer className="w-3.5 h-3.5" />
                  Pratinjau LIAA &amp; Detil AA
                </GnotaButton>
                <GnotaButton
                  size="sm"
                  variant={liaa.status === 'Terkirim ke OTA' ? 'secondary' : 'primary'}
                  disabled={!liaa.e2Verified}
                  onClick={() =>
                    setModalState({
                      open: true,
                      mode: liaa.status === 'Terkirim ke OTA' ? 'edit' : 'create',
                      liaa,
                    })
                  }
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {liaa.status === 'Terkirim ke OTA' ? 'Edit Surat LIAA' : 'Terbitkan Surat LIAA'}
                </GnotaButton>
              </div>
            </div>
          );
        })}
      </div>

      {/* Print-Preview Drawer */}
      {previewLiaa && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto p-6 shadow-2 flex flex-col justify-between">
            <div id="printable-document" className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
                <div>
                  <div className="text-[16px] font-bold text-[#1e293b]">SURAT LIAA &amp; DETIL ANAK ASUH</div>
                  <div className="text-[12px] text-[#64748b] tabular-nums">{previewLiaa.liaaNo}</div>
                </div>
                <StatusBadge status="verified">
                  <CheckCircle2 className="w-3 h-3" /> Form E-2 Terverifikasi
                </StatusBadge>
              </div>
              <div className="text-[12px] space-y-1">
                <div><strong>Kepada Yth. Orang Tua Asuh:</strong> {previewLiaa.donorNama}</div>
                <div><strong>Sekolah Penerima:</strong> {previewLiaa.schoolNama}</div>
                <div><strong>Kode Alokasi:</strong> <span className="tabular-nums">{previewLiaa.kodeAlokasi}</span></div>
              </div>
              <div className="text-[12px] font-bold text-[#1e293b] pt-2">Lampiran Detil Anak Asuh:</div>
              <table className="w-full text-[11px] border border-[#e5e7eb]">
                <thead className="bg-[#f8fafc] border-b border-[#e5e7eb]">
                  <tr>
                    <th className="py-1.5 px-2 text-left">NISN</th>
                    <th className="py-1.5 px-2 text-left">Nama Anak Asuh</th>
                    <th className="py-1.5 px-2 text-left">Kelas</th>
                    <th className="py-1.5 px-2 text-left">Status E-2</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                  {students
                    .filter((st) => st.allocatedCode === previewLiaa.kodeAlokasi)
                    .map((st) => (
                      <tr key={st.id}>
                        <td className="py-1.5 px-2">{st.nisn}</td>
                        <td className="py-1.5 px-2 font-semibold">{st.nama}</td>
                        <td className="py-1.5 px-2">{st.kelas}</td>
                        <td className="py-1.5 px-2">{st.e2Status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="pt-4 border-t border-[#e5e7eb] flex justify-end gap-2 print:hidden">
              <GnotaButton variant="secondary" onClick={() => setPreviewLiaa(null)}>
                <X className="w-3.5 h-3.5" /> Tutup
              </GnotaButton>
              <GnotaButton variant="primary" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" /> Cetak PDF
              </GnotaButton>
            </div>
          </div>
        </div>
      )}

      <SuratLiaaModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialLiaa={modalState.liaa}
        onClose={() => setModalState({ open: false, mode: 'create', liaa: null })}
      />
    </div>
  );
}
