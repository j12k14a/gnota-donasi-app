import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS } from '../../data/mockGnotaData';
import { formatRupiah } from '../../utils/gnotaMath';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import DonasiUtkModal from '../modals/DonasiUtkModal';
import { Plus, Printer, Edit3, CheckCircle2 } from 'lucide-react';

export default function DonasiKuitansiView() {
  const { donations, kantongDana } = useApp();
  const [modalState, setModalState] = useState({ open: false, mode: 'create', donation: null });
  const [previewDoc, setPreviewDoc] = useState(null);

  const visibleDonations = donations.filter(
    (d) => kantongDana === 'ALL' || d.bucket === kantongDana
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Stage 2 — Buku Besar Donasi, Surat UTK &amp; Kuitansi (5 Kantong)
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Pemisahan otomatis Dana Bantuan AA, Biaya Operasional (Rp 25rb/unit), Zakat (0% Ops), Donasi Umum, dan Sisa Dana ke Operasional.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', donation: null })}
        >
          <Plus className="w-3.5 h-3.5" />
          Catat Transfer &amp; Terbitkan Kuitansi
        </GnotaButton>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">No. Kuitansi / UTK</th>
                <th className="py-2.5 px-3 font-semibold">Donatur / OTA</th>
                <th className="py-2.5 px-3 font-semibold">Kode</th>
                <th className="py-2.5 px-3 font-semibold">Kantong Dana</th>
                <th className="py-2.5 px-3 font-semibold text-right">Bruto Transfer</th>
                <th className="py-2.5 px-3 font-semibold text-right">Net Aid (Unit)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Ops (25k)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Sisa ke Ops</th>
                <th className="py-2.5 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {visibleDonations.map((d) => (
                <tr key={d.id} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1e293b]">{d.kuitansiNo}</div>
                    <div className="text-[11px] text-[#64748b]">{d.utkNo} · {d.tanggal}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#1e293b]">{d.donorNama}</td>
                  <td className="py-2.5 px-3 tabular-nums">
                    <StatusBadge status="info">{d.kodeAlokasi}</StatusBadge>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={d.bucket === 'ZAKAT' ? 'verified' : 'neutral'}>
                      {BUCKET_LABELS[d.bucket]?.short || d.bucket}
                    </StatusBadge>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">
                    {formatRupiah(d.grossNominal)}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-[#15803d] font-semibold">
                    {formatRupiah(d.netAid)}
                    <div className="text-[10px] text-[#64748b] font-normal">
                      {d.unitCount} AA ({d.tier})
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{formatRupiah(d.opsFee)}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-[#0059a4] font-semibold">
                    {formatRupiah(d.sisaOps)}
                  </td>
                  <td className="py-2.5 px-3 text-center space-x-1 whitespace-nowrap">
                    <GnotaButton
                      size="xs"
                      variant="secondary"
                      onClick={() => setModalState({ open: true, mode: 'edit', donation: d })}
                    >
                      <Edit3 className="w-3 h-3" />
                      Edit
                    </GnotaButton>
                    <GnotaButton size="xs" variant="secondary" onClick={() => setPreviewDoc(d)}>
                      <Printer className="w-3 h-3" />
                      UTK
                    </GnotaButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DonasiUtkModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialDonation={modalState.donation}
        onClose={() => setModalState({ open: false, mode: 'create', donation: null })}
        onOpenPrint={(doc) => setPreviewDoc(doc)}
      />

      {/* Print-Preview Drawer for Surat UTK & Kuitansi */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2 flex flex-col justify-between">
            <div id="printable-document" className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-4">
                <div className="flex items-center gap-2.5">
                  <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-8 h-8 object-contain" />
                  <div>
                    <div className="text-[14px] font-bold text-[#1e293b]">YAYASAN GNOTA</div>
                    <div className="text-[11px] text-[#64748b]">Kuitansi Resmi &amp; Surat Tanda Terima (UTK)</div>
                  </div>
                </div>
                <StatusBadge status="verified">
                  <CheckCircle2 className="w-3 h-3" /> Sah &amp; Terverifikasi
                </StatusBadge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12px] bg-[#f8fafc] p-4 rounded-[8px] border border-[#e2e8f0]">
                <div>
                  <div className="text-[#64748b]">No. Kuitansi</div>
                  <div className="font-bold tabular-nums">{previewDoc.kuitansiNo}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">No. Surat UTK</div>
                  <div className="font-bold tabular-nums">{previewDoc.utkNo}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">Orang Tua Asuh</div>
                  <div className="font-bold">{previewDoc.donorNama}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">Kode Alokasi</div>
                  <div className="font-bold tabular-nums">{previewDoc.kodeAlokasi}</div>
                </div>
              </div>

              <table className="w-full text-[12px] border border-[#e5e7eb]">
                <thead className="bg-[#f8fafc] border-b border-[#e5e7eb]">
                  <tr>
                    <th className="py-2 px-3 text-left">Komponen Kantong Dana</th>
                    <th className="py-2 px-3 text-right">Nominal (IDR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                  <tr>
                    <td className="py-2 px-3">Dana Bantuan Anak Asuh ({previewDoc.unitCount} × {previewDoc.tier})</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatRupiah(previewDoc.netAid)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Biaya Operasional ({previewDoc.bucket === 'ZAKAT' ? '0% Zakat' : 'Rp 25.000/unit'})</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.opsFee)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Sisa Dana ke Operasional (Kantong 5)</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.sisaOps)}</td>
                  </tr>
                  <tr className="bg-[#f0f7ff] font-bold text-[#0059a4]">
                    <td className="py-2 px-3">Total Transfer Diterima</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.grossNominal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-[#e5e7eb] flex justify-end gap-2 print:hidden">
              <GnotaButton variant="secondary" onClick={() => setPreviewDoc(null)}>Tutup</GnotaButton>
              <GnotaButton variant="primary" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" />
                Cetak Kuitansi / PDF
              </GnotaButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
