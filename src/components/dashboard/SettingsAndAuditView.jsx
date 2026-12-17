import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TAHUN_AJARAN_CONFIG, OFFICIAL_SIGNATORIES } from '../../data/mockGnotaData';
import { formatRupiah } from '../../utils/sopValidators';
import { StatusBadge } from '../ui/GnotaPrimitives';
import { Lock, ShieldCheck, History, Search } from 'lucide-react';

export function TarifTaView() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
          Pengaturan Tarif &amp; Tahun Ajaran
        </h1>
        <p className="text-[12.5px] text-[#57534E] mt-0.5">
          Tarif unit per Tahun Ajaran dikunci secara permanen setelah tahap penyaluran dimulai untuk menjamin konsistensi akuntansi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {TAHUN_AJARAN_CONFIG.map((cfg) => (
          <div key={cfg.tahunAjaran} className="bg-white border border-[#E6E2D8] rounded-[10px] p-4 sm:p-5 shadow-1 space-y-3">
            <div className="flex items-center justify-between border-b border-[#ECE8DF] pb-3">
              <span className="text-[16px] font-bold text-[#1C1917] tabular-nums">{cfg.tahunAjaran}</span>
              <StatusBadge status="verified">
                <Lock className="w-3 h-3" /> Terkunci Permanen
              </StatusBadge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] border-collapse min-w-[420px]">
                <thead>
                  <tr className="text-[#78716C] border-b border-[#ECE8DF]">
                    <th className="py-1.5 text-left">Jenjang</th>
                    <th className="py-1.5 text-right">Net Aid</th>
                    <th className="py-1.5 text-right">Operasional</th>
                    <th className="py-1.5 text-right">Bruto / Unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8DF] tabular-nums">
                  {Object.entries(cfg.tiers).map(([k, t]) => (
                    <tr key={k}>
                      <td className="py-2 font-semibold text-[#1C1917]">{t.label}</td>
                      <td className="py-2 text-right text-[#166534] font-semibold">{formatRupiah(t.netAid)}</td>
                      <td className="py-2 text-right">{formatRupiah(t.opsFee)}</td>
                      <td className="py-2 text-right font-bold text-[#0E4172]">{formatRupiah(t.grossUnit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PejabatTemplateView() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
          Pejabat Penandatangan &amp; Template Resmi
        </h1>
        <p className="text-[12.5px] text-[#57534E] mt-0.5">
          Daftar 3 pejabat resmi (Ketua, Bendahara, Sekretaris) yang wajib tercatat pada setiap otorisasi Memo Ketua.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(OFFICIAL_SIGNATORIES).map(([role, info]) => (
          <div key={role} className="bg-white border border-[#E6E2D8] rounded-[8px] p-5 shadow-1 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E4172]">{role}</span>
              <ShieldCheck className="w-4 h-4 text-[#166534]" />
            </div>
            <div className="text-[14px] font-bold text-[#1C1917]">{info.name}</div>
            <div className="text-[12px] text-[#78716C]">{info.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditLogView() {
  const { auditLogs } = useApp();
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter(
    (a) =>
      !query ||
      a.action.toLowerCase().includes(query.toLowerCase()) ||
      a.entity.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] flex items-center gap-2 leading-tight">
            <History className="w-5 h-5 text-[#0E4172]" />
            <span>Log Audit Permanen (Before / After Diff)</span>
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Catatan historis permanen (append-only) seluruh tindakan Admin beserta perubahan nilai sebelum dan sesudah.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter aksi atau entitas..."
            className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#ECE8DF] rounded-[4px] bg-white"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#FAF8F3] border-b border-[#E6E2D8] text-[#78716C]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">ID &amp; Timestamp</th>
                <th className="py-2.5 px-3 font-semibold">Aktor &amp; Aksi</th>
                <th className="py-2.5 px-3 font-semibold">Entitas</th>
                <th className="py-2.5 px-3 font-semibold">Before</th>
                <th className="py-2.5 px-3 font-semibold">After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#EEF4FA] align-top">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1C1917]">{log.id}</div>
                    <div className="text-[11px] text-[#78716C]">{log.timestamp}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status="info">{log.action}</StatusBadge>
                    <div className="text-[11px] text-[#78716C] mt-1">{log.actor}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#1C1917]">{log.entity}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#78716C] max-w-xs break-all">
                    {log.before ? JSON.stringify(log.before) : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#166534] max-w-xs break-all">
                    {JSON.stringify(log.after)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
