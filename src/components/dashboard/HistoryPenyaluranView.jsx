import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import { History, Sparkles, Globe, Download, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HistoryPenyaluranView() {
  const {
    tahunAjaran,
    availableYears,
    distributionHistory,
    generateYearlyHistory,
    toggleHistoryPublish,
    navigateTo,
    showToast,
  } = useApp();

  const [targetTa, setTargetTa] = useState(tahunAjaran);
  const [publishOnGenerate, setPublishOnGenerate] = useState(true);

  const handleGenerate = () => {
    generateYearlyHistory({ targetTa, publishToWeb: publishOnGenerate });
  };

  const handleExportCsv = () => {
    const header = [
      'Tahun Ajaran',
      'Provinsi',
      'Sekolah',
      'Siswa SD',
      'Siswa SMP',
      'Siswa SMA',
      'Total Anak Asuh',
      'Net Bantuan AA',
      'Biaya Operasional',
      'Total Penyaluran',
      'Kepatuhan E2 (%)',
      'Tampil di Web',
    ];
    const rows = distributionHistory.map((h) => [
      h.tahunAjaran,
      h.totalProvinsi,
      h.totalSekolah,
      h.siswaSD,
      h.siswaSMP,
      h.siswaSMA,
      h.totalSiswa,
      h.totalNetAid,
      h.totalOpsFee,
      h.totalDana,
      h.closureE2Pct,
      h.publishedToWeb ? 'Ya' : 'Tidak',
    ]);
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `History-Penyaluran-GNOTA.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File CSV Tabel History Penyaluran berhasil diunduh.', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Langkah 9 — Generate Tabel History Penyaluran Tahunan &amp; Publikasi Web
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Setelah siklus penyaluran &amp; Form E-2 selesai, Tim Pusat Data men-generate rekap agregat tahunan (non-PII) untuk arsip dan tampilan Portal Web GNOTA.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GnotaButton size="sm" variant="secondary" onClick={handleExportCsv}>
            <Download className="w-3.5 h-3.5" /> Export CSV Rekap
          </GnotaButton>
          <GnotaButton size="sm" variant="secondary" onClick={() => navigateTo('dashboard', 'naik-kelas')}>
            Lanjut Langkah 10 (Naik Kelas Juni) <ArrowRight className="w-3.5 h-3.5" />
          </GnotaButton>
        </div>
      </div>

      {/* Control Box Generate History */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748b] mb-1">Pilih Tahun Ajaran Target</label>
            <select
              value={targetTa}
              onChange={(e) => setTargetTa(e.target.value)}
              className="px-3 py-1.5 text-[12px] font-bold border border-[#e2e8f0] rounded-[4px] bg-white"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-[12px] font-semibold text-[#1e293b] mt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={publishOnGenerate}
              onChange={(e) => setPublishOnGenerate(e.target.checked)}
            />
            Langsung tampilkan di Portal Web Publik (Tanpa PII)
          </label>
        </div>
        <GnotaButton variant="primary" size="sm" onClick={handleGenerate}>
          <Sparkles className="w-3.5 h-3.5" /> Generate Tabel History {targetTa}
        </GnotaButton>
      </div>

      {/* History Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e5e7eb] bg-[#f8fafc] flex items-center justify-between">
          <div className="font-bold text-[13px] text-[#1e293b] flex items-center gap-2">
            <History className="w-4 h-4 text-[#0059a4]" />
            Arsip Tabel History Penyaluran Nasional ({distributionHistory.length} Tahun Ajaran)
          </div>
          <span className="text-[11px] text-[#64748b]">Data publik teragregasi — aman tanpa identitas anak/OTA</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b] text-[11px] font-bold">
                <th className="py-2.5 px-4">Tahun Ajaran</th>
                <th className="py-2.5 px-4 text-right">Cakupan Wilayah &amp; Sekolah</th>
                <th className="py-2.5 px-4 text-right">Rincian Anak Asuh (SD / SMP / SMA)</th>
                <th className="py-2.5 px-4 text-right">Total Penyaluran Dana</th>
                <th className="py-2.5 px-4 text-right">LPJ E-2 (%)</th>
                <th className="py-2.5 px-4">Publikasi Web</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
              {distributionHistory.map((row) => (
                <tr key={row.id} className="hover:bg-[#f0f7ff]/40">
                  <td className="py-3 px-4">
                    <div className="font-extrabold text-[#0059a4]">{row.tahunAjaran}</div>
                    <div className="text-[10.5px] text-[#64748b]">Generated: {row.generatedAt}</div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="font-bold text-[#1e293b]">{row.totalSekolah} Sekolah</div>
                    <div className="text-[10.5px] text-[#64748b]">{row.totalProvinsi} Provinsi</div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="font-extrabold text-[#1e293b]">{row.totalSiswa.toLocaleString('id-ID')} AA</div>
                    <div className="text-[10.5px] text-[#64748b]">
                      SD {row.siswaSD} · SMP {row.siswaSMP} · SMA {row.siswaSMA}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="font-extrabold text-[#15803d]">{formatRupiah(row.totalDana)}</div>
                    <div className="text-[10.5px] text-[#64748b]">
                      Net {formatRupiah(row.totalNetAid)} + Ops {formatRupiah(row.totalOpsFee)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold">{row.closureE2Pct}%</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleHistoryPublish(row.id)}
                      className="inline-flex items-center gap-1.5"
                    >
                      <StatusBadge status={row.publishedToWeb ? 'verified' : 'neutral'}>
                        {row.publishedToWeb ? (
                          <><Globe className="w-3 h-3" /> Tampil di Portal</>
                        ) : (
                          'Arsip Internal'
                        )}
                      </StatusBadge>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-3 bg-[#eff6ff] border border-[#bfdbfe] rounded-[6px] text-[12px] text-[#0059a4] flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Semua baris bertanda <strong>Tampil di Portal</strong> otomatis terlihat oleh masyarakat di bagian <em>History Penyaluran GNOTA</em> pada halaman Portal Web.
      </div>
    </div>
  );
}
