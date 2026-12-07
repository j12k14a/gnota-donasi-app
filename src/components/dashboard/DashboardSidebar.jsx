import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  FilePlus2,
  School,
  ClipboardCheck,
  Receipt,
  Users,
  GitMerge,
  FileSignature,
  FileCheck,
  PieChart,
  Sliders,
  UserCheck,
  History,
  ExternalLink,
} from 'lucide-react';

export const MENU_GROUPS = [
  {
    group: 'Command Center',
    items: [
      { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Sekolah & Anak Asuh',
    items: [
      { id: 'form-a1-intake', label: 'Pengajuan Form A/A-1', icon: FilePlus2 },
      { id: 'sekolah-roster', label: 'Direktori Sekolah & AA', icon: School },
      { id: 'monitoring-e2', label: 'Monitoring Form E-2', icon: ClipboardCheck },
    ],
  },
  {
    group: 'Penerimaan Dana',
    items: [
      { id: 'donasi-kuitansi', label: 'Buku Besar & Kuitansi', icon: Receipt },
      { id: 'master-ota', label: 'Master Data OTA', icon: Users },
    ],
  },
  {
    group: 'Alokasi & Penyaluran',
    items: [
      { id: 'matching-ota', label: 'Matching OTA ↔ Sekolah', icon: GitMerge },
      { id: 'memo-ketua', label: 'Otorisasi Memo Ketua', icon: FileSignature },
    ],
  },
  {
    group: 'Laporan & Audit',
    items: [
      { id: 'surat-liaa', label: 'Generator Surat LIAA', icon: FileCheck },
      { id: 'rekonsiliasi-5-kantong', label: 'Rekonsiliasi 5 Kantong', icon: PieChart },
    ],
  },
  {
    group: 'Pengaturan & Log',
    items: [
      { id: 'tarif-ta', label: 'Tarif & Tahun Ajaran', icon: Sliders },
      { id: 'pejabat-template', label: 'Template & Pejabat', icon: UserCheck },
      { id: 'audit-log', label: 'Immutable Audit Log', icon: History },
    ],
  },
];

export default function DashboardSidebar() {
  const { dashboardTab, navigateTo, formE2List, memos } = useApp();

  const slaAlerts = formE2List.filter((f) => f.status !== 'Terverifikasi').length;
  const pendingMemos = memos.filter((m) => m.status === 'Menunggu TTD & Scan').length;

  const getBadge = (id) => {
    if (id === 'monitoring-e2' && slaAlerts > 0) return { count: slaAlerts, tone: 'warning' };
    if (id === 'memo-ketua' && pendingMemos > 0) return { count: pendingMemos, tone: 'info' };
    return null;
  };

  return (
    <>
      {/* Mobile Horizontal Nav */}
      <div className="md:hidden bg-white border-b border-[#e5e7eb] px-3 py-2 print:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {MENU_GROUPS.flatMap((g) => g.items).map((item) => {
            const Icon = item.icon;
            const active = dashboardTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo('dashboard', item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] text-[11px] font-semibold whitespace-nowrap transition-all duration-150 ${
                  active
                    ? 'bg-[#f0f7ff] text-[#0059a4] border border-[#7cc3fd]'
                    : 'text-[#64748b] hover:bg-[#f8fafc]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop 240px Light Institutional Sidebar */}
      <aside
        className="hidden md:flex w-[240px] shrink-0 bg-white border-r border-[#e5e7eb] flex-col min-h-screen print:hidden"
        aria-label="Navigasi Dashboard Admin"
      >
        <div className="h-14 px-4 border-b border-[#e5e7eb] flex items-center gap-2.5">
          <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-7 h-7 object-contain rounded-[4px]" />
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-[#1e293b] truncate leading-tight">GNOTA Admin</div>
            <div className="text-[11px] text-[#64748b] truncate">Akuntabilitas Keuangan</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {MENU_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                {grp.group}
              </div>
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = dashboardTab === item.id;
                  const badge = getBadge(item.id);
                  return (
                    <a
                      key={item.id}
                      href={`?page=dashboard&menu=${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('dashboard', item.id);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[12px] font-semibold transition-all duration-150 ${
                        active
                          ? 'bg-[#f0f7ff] text-[#0059a4] border-l-2 border-[#0059a4]'
                          : 'text-[#64748b] hover:bg-[#f8fafc] hover:text-[#1e293b]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? 'text-[#0059a4]' : 'text-[#64748b]'}`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badge && (
                        <span
                          className={`px-1.5 py-0.5 text-[11px] font-bold rounded-[4px] tabular-nums ${
                            badge.tone === 'warning'
                              ? 'bg-[#fef3c7] text-[#b45309]'
                              : 'bg-[#e0effe] text-[#0059a4]'
                          }`}
                        >
                          {badge.count}
                        </span>
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#e5e7eb]">
          <button
            type="button"
            onClick={() => navigateTo('public')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-[12px] font-semibold text-[#64748b] hover:bg-[#f0f7ff] hover:text-[#0070cc] transition-all duration-150"
          >
            <span>Portal Publik GNOTA</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </>
  );
}
