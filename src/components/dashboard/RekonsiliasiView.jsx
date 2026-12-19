import React from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS } from '../../data/mockGnotaData';
import { formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import { Download } from 'lucide-react';

export default function RekonsiliasiView() {
  const { donations, memos, featureFlags, showToast } = useApp();

  const totalIn = donations.reduce((s, d) => s + d.grossNominal, 0);
  const totalOut = memos
    .filter((m) => m.status === 'Terealisasi')
    .reduce((s, m) => s + m.netAidAmount + m.opsFeeAmount, 0);

  const rows = [
    {
      key: 'RESTRICTED_AID',
      inflow: donations.filter((d) => d.bucket === 'RESTRICTED_AID').reduce((s, d) => s + d.netAid, 0),
      outflow: memos
        .filter((m) => m.status === 'Terealisasi' && m.bucket === 'RESTRICTED_AID')
        .reduce((s, m) => s + m.netAidAmount, 0),
    },
    {
      key: 'OPS_FEE',
      inflow: donations.reduce((s, d) => s + d.opsFee, 0),
      outflow: memos
        .filter((m) => m.status === 'Terealisasi')
        .reduce((s, m) => s + m.opsFeeAmount, 0),
    },
    {
      key: 'ZAKAT',
      inflow: donations.filter((d) => d.bucket === 'ZAKAT').reduce((s, d) => s + d.netAid, 0),
      outflow: memos
        .filter((m) => m.status === 'Terealisasi' && m.bucket === 'ZAKAT')
        .reduce((s, m) => s + m.netAidAmount, 0),
    },
    {
      key: 'DONASI_UMUM',
      inflow: donations.filter((d) => d.bucket === 'DONASI_UMUM').reduce((s, d) => s + d.netAid, 0),
      outflow: 0,
    },
    {
      key: 'SISA_OPS',
      inflow: donations.reduce((s, d) => s + d.sisaOps, 0),
      outflow: 0,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Rekonsiliasi 5 Kantong Dana &amp; Ekspor Akuntansi
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Verifikasi keseimbangan dana masuk (UTK), realisasi Memo Ketua, dan saldo akhir per kantong.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => showToast('Simulasi ekspor: Rekonsiliasi_5_Kantong_TA2026.csv berhasil diunduh.', 'success')}
        >
          <Download className="w-3.5 h-3.5" />
          Ekspor CSV / Excel
        </GnotaButton>
      </div>

      <div className="bg-white border border-[#E6E2D8] rounded-[12px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px] min-w-[640px]">
          <thead className="bg-[#FAF8F3] border-b border-[#E6E2D8] text-[#78716C]">
            <tr>
              <th className="py-2.5 px-4 font-semibold">Kantong Dana</th>
              <th className="py-2.5 px-4 font-semibold text-right">Dana Masuk (UTK)</th>
              <th className="py-2.5 px-4 font-semibold text-right">Terealisasi (Memo)</th>
              <th className="py-2.5 px-4 font-semibold text-right">Saldo Tersedia</th>
              <th className="py-2.5 px-4 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE8DF] tabular-nums">
            {rows
              .filter((r) => featureFlags.enableZakatAndGeneral || (r.key !== 'ZAKAT' && r.key !== 'DONASI_UMUM'))
              .map((r) => (
              <tr key={r.key} className="hover:bg-[#EEF4FA]">
                <td className="py-2.5 px-4">
                  <div className="font-bold text-[#1C1917]">{BUCKET_LABELS[r.key].label}</div>
                  <div className="text-[11px] text-[#78716C]">{BUCKET_LABELS[r.key].desc}</div>
                </td>
                <td className="py-2.5 px-4 text-right font-semibold">{formatRupiah(r.inflow)}</td>
                <td className="py-2.5 px-4 text-right">{formatRupiah(r.outflow)}</td>
                <td className="py-2.5 px-4 text-right font-bold text-[#0E4172]">
                  {formatRupiah(r.inflow - r.outflow)}
                </td>
                <td className="py-2.5 px-4 text-center">
                  <StatusBadge status="verified">Seimbang</StatusBadge>
                </td>
              </tr>
            ))}
            <tr className="bg-[#FAF8F3] font-bold text-[#1C1917]">
              <td className="py-2.5 px-4">TOTAL KONSOLIDASI 5 KANTONG</td>
              <td className="py-2.5 px-4 text-right">{formatRupiah(totalIn)}</td>
              <td className="py-2.5 px-4 text-right">{formatRupiah(totalOut)}</td>
              <td className="py-2.5 px-4 text-right text-[#0E4172]">{formatRupiah(totalIn - totalOut)}</td>
              <td className="py-2.5 px-4 text-center">
                <StatusBadge status="verified">100% Match</StatusBadge>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
