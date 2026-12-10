import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  FileSpreadsheet,
  School,
  MapPin,
  ClipboardCheck,
  GraduationCap,
  Receipt,
  Users,
  GitCompare,
  FileText,
  FileCheck2,
  Scale,
  History,
  Settings,
  Award,
  Activity,
  ExternalLink,
} from 'lucide-react';

export const MENU_GROUPS = [
  {
    group: 'RINGKASAN',
    items: [
      { id: 'overview', label: 'Dashboard & KPI', icon: LayoutDashboard },
    ],
  },
  {
    group: 'TIM FUNDRAISING & KEUANGAN',
    items: [
      { id: 'master-ota', label: '1. Master OTA / Donatur', icon: Users },
      { id: 'donasi-kuitansi', label: '2. Donasi, Keuangan & UTK', icon: Receipt },
      { id: 'surat-liaa', label: '8. Surat LIAA ke OTA', icon: FileCheck2 },
    ],
  },
  {
    group: 'TIM PUSAT DATA & PROGRAM',
    items: [
      { id: 'form-a1-intake', label: '3. Input Form A & A-1', icon: FileSpreadsheet },
      { id: 'sekolah-roster', label: 'Data Sekolah & Siswa', icon: School },
      { id: 'master-wilayah', label: 'Tabel Master Wilayah', icon: MapPin },
      { id: 'matching-ota', label: '4. Alokasi OTA & Form MKD', icon: GitCompare },
      { id: 'memo-ketua', label: '5. Memo Ketua & FPD', icon: FileText },
      { id: 'monitoring-e2', label: '6–7. Form E-2 & LPJ Blokir', icon: ClipboardCheck },
      { id: 'history-penyaluran', label: '9. History Penyaluran', icon: History },
      { id: 'naik-kelas', label: '10. Naik Kelas Juni', icon: GraduationCap },
    ],
  },
  {
    group: 'KONTROL & SISTEM',
    items: [
      { id: 'rekonsiliasi-5-kantong', label: 'Rekonsiliasi 5 Kantong', icon: Scale },
      { id: 'tarif-ta', label: 'Tarif Tahun Ajaran', icon: Settings },
      { id: 'pejabat-template', label: 'Pejabat & Kop Dokumen', icon: Award },
      { id: 'audit-log', label: 'Log Audit & Blacklist', icon: Activity },
    ],
  },
];

export default function DashboardSidebar() {
  const { dashboardTab, navigateTo, buildPageUrl, formE2List, memos, donations } = useApp();

  const lateE2Count = formE2List.filter((e) => e.status === 'SLA Terlambat (>30 Hari)').length;
  const blockedE2Count = formE2List.filter((e) => e.status === 'Tidak Kembali (Blokir)').length;
  const pendingMemoCount = memos.filter((m) => m.status === 'Menunggu TTD & Scan').length;
  const pendingFinanceCount = donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan').length;

  const renderBadge = (id) => {
    if (id === 'donasi-kuitansi' && pendingFinanceCount > 0) {
      return <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[4px] bg-[#b45309] text-white tabular-nums">{pendingFinanceCount}</span>;
    }
    if (id === 'monitoring-e2' && (lateE2Count + blockedE2Count) > 0) {
      return <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[4px] bg-[#dc2626] text-white tabular-nums">{lateE2Count + blockedE2Count}</span>;
    }
    if (id === 'memo-ketua' && pendingMemoCount > 0) {
      return <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[4px] bg-[#0059a4] text-white tabular-nums">{pendingMemoCount}</span>;
    }
    return null;
  };

  return (
    <>
      {/* Mobile Header + Horizontal Scrollable Menu Bar */}
      <div className="md:hidden bg-[#0059a4] text-white border-b border-[#004580] sticky top-0 z-30">
        <div className="px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="./logo-gnota.png"
              alt="Logo GNOTA"
              className="w-8 h-8 rounded-full object-cover bg-white shrink-0 border border-white/40"
            />
            <div className="min-w-0">
              <div className="font-bold text-[12.5px] leading-tight truncate">GNOTA Internal</div>
              <div className="text-[10px] text-[#cfe4fc] truncate">10 Langkah SOP Penyaluran</div>
            </div>
          </div>
          <a
            href={buildPageUrl({ page: 'portal' })}
            onClick={(e) => {
              e.preventDefault();
              navigateTo('public');
            }}
            className="text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white px-2.5 py-1.5 rounded-[4px] shrink-0"
          >
            Portal Web
          </a>
        </div>
        <nav
          aria-label="Menu Manajemen GNOTA Mobile"
          className="flex items-center gap-1.5 px-3 pb-2.5 overflow-x-auto no-scrollbar"
        >
          {MENU_GROUPS.flatMap((g) => g.items).map((item) => {
            const active = dashboardTab === item.id;
            return (
              <a
                key={item.id}
                href={buildPageUrl({ page: 'dashboard', menu: item.id })}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('dashboard', item.id);
                }}
                className={`px-2.5 py-1 rounded-[4px] text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                  active ? 'bg-white text-[#0059a4]' : 'bg-white/10 text-blue-50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex md:flex-col w-[248px] bg-[#0f172a] text-white shrink-0 sticky top-0 h-screen border-r border-slate-800">
        <div className="px-4 py-4 border-b border-slate-800 flex items-center gap-2.5">
          <img
            src="./logo-gnota.png"
            alt="Logo GNOTA"
            className="w-9 h-9 rounded-full object-cover bg-white shrink-0 border border-blue-200/40"
          />
          <div className="min-w-0">
            <div className="font-bold text-[13.5px] leading-tight tracking-tight">GNOTA Internal</div>
            <div className="text-[10.5px] text-slate-400">SOP 10 Langkah · Non-PII Sim</div>
          </div>
        </div>

        <nav aria-label="Menu Manajemen GNOTA Desktop" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {MENU_GROUPS.map((grp) => (
            <div key={grp.group}>
              <div className="px-2.5 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {grp.group}
              </div>
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = dashboardTab === item.id;
                  return (
                    <a
                      key={item.id}
                      href={buildPageUrl({ page: 'dashboard', menu: item.id })}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('dashboard', item.id);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#0059a4] text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-90" />
                      <span className="truncate">{item.label}</span>
                      {renderBadge(item.id)}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <a
            href={buildPageUrl({ page: 'portal' })}
            onClick={(e) => {
              e.preventDefault();
              navigateTo('public');
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] bg-slate-800 hover:bg-slate-700 text-slate-200 text-[12px] font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Lihat Portal Publik GNOTA
          </a>
        </div>
      </aside>
    </>
  );
}
