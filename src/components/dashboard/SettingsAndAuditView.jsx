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
        <h1 className="text-[20px] font-bold text-[#1e293b]">Pengaturan Tarif &amp; Tahun Ajaran</h1>
        <p className="text-[12px] text-[#64748b]">
          Tarif unit per Tahun Ajaran dikunci secara permanen setelah tahap penyaluran dimulai untuk menjamin konsistensi akuntansi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {TAHUN_AJARAN_CONFIG.map((cfg) => (
          <div key={cfg.tahunAjaran} className="bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-3">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
              <span className="text-[16px] font-bold text-[#1e293b] tabular-nums">{cfg.tahunAjaran}</span>
              <StatusBadge status="verified">
                <Lock className="w-3 h-3" /> Terkunci Permanen
              </StatusBadge>
            </div>
            <table className="w-full text-[12px] border-collapse">
              <thead>
                <tr className="text-[#64748b] border-b border-[#e2e8f0]">
                  <th className="py-1.5 text-left">Jenjang</th>
                  <th className="py-1.5 text-right">Net Aid</th>
                  <th className="py-1.5 text-right">Operasional</th>
                  <th className="py-1.5 text-right">Bruto / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                {Object.entries(cfg.tiers).map(([k, t]) => (
                  <tr key={k}>
                    <td className="py-2 font-semibold text-[#1e293b]">{t.label}</td>
                    <td className="py-2 text-right text-[#15803d] font-semibold">{formatRupiah(t.netAid)}</td>
                    <td className="py-2 text-right">{formatRupiah(t.opsFee)}</td>
                    <td className="py-2 text-right font-bold text-[#0059a4]">{formatRupiah(t.grossUnit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
        <h1 className="text-[20px] font-bold text-[#1e293b]">Pejabat Penandatangan &amp; Template Resmi</h1>
        <p className="text-[12px] text-[#64748b]">
          Daftar 3 pejabat resmi (Ketua, Bendahara, Sekretaris) yang wajib tercatat pada setiap otorisasi Memo Ketua.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(OFFICIAL_SIGNATORIES).map(([role, info]) => (
          <div key={role} className="bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059a4]">{role}</span>
              <ShieldCheck className="w-4 h-4 text-[#15803d]" />
            </div>
            <div className="text-[14px] font-bold text-[#1e293b]">{info.name}</div>
            <div className="text-[12px] text-[#64748b]">{info.title}</div>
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
          <h1 className="text-[20px] font-bold text-[#1e293b] flex items-center gap-2">
            <History className="w-5 h-5 text-[#0059a4]" />
            <span>Immutable Audit Log (`Before / After` Diff)</span>
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Catatan historis permanen (append-only) seluruh tindakan Admin Tunggal beserta perubahan nilai sebelum dan sesudah.
          </p>
        </div>
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter aksi atau entitas..."
            className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#e2e8f0] rounded-[4px] bg-white"
          />
        </div>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">ID &amp; Timestamp</th>
                <th className="py-2.5 px-3 font-semibold">Aktor &amp; Aksi</th>
                <th className="py-2.5 px-3 font-semibold">Entitas</th>
                <th className="py-2.5 px-3 font-semibold">Before</th>
                <th className="py-2.5 px-3 font-semibold">After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#f0f7ff] align-top">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1e293b]">{log.id}</div>
                    <div className="text-[11px] text-[#64748b]">{log.timestamp}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status="info">{log.action}</StatusBadge>
                    <div className="text-[11px] text-[#64748b] mt-1">{log.actor}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#1e293b]">{log.entity}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748b] max-w-xs break-all">
                    {log.before ? JSON.stringify(log.before) : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#15803d] max-w-xs break-all">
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
