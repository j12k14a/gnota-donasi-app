import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { STAFF_ROLES } from '../../config/featureFlags';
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
  X,
  Lock,
} from 'lucide-react';

export const MENU_GROUPS = [
  {
    group: 'Ringkasan',
    items: [
      { id: 'overview', label: 'Dashboard & KPI', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Fundraising & Keuangan',
    items: [
      { id: 'master-ota', label: 'Master OTA / Donatur', icon: Users },
      { id: 'donasi-kuitansi', label: 'Donasi, Keuangan & UTK', icon: Receipt },
      { id: 'surat-liaa', label: 'Surat LIAA ke OTA', icon: FileCheck2 },
    ],
  },
  {
    group: 'Pusat Data & Program',
    items: [
      { id: 'form-a1-intake', label: 'Input Form A & A-1', icon: FileSpreadsheet },
      { id: 'sekolah-roster', label: 'Data Sekolah & Siswa', icon: School },
      { id: 'master-wilayah', label: 'Tabel Master Wilayah', icon: MapPin },
      { id: 'matching-ota', label: 'Alokasi OTA & Form MKD', icon: GitCompare },
      { id: 'memo-ketua', label: 'Memo Ketua & FPD', icon: FileText },
      { id: 'monitoring-e2', label: 'Form E-2 & LPJ Blokir', icon: ClipboardCheck },
      { id: 'history-penyaluran', label: 'History Penyaluran', icon: History },
      { id: 'naik-kelas', label: 'Naik Kelas Juni', icon: GraduationCap },
    ],
  },
  {
    group: 'Kontrol & Sistem',
    items: [
      { id: 'rekonsiliasi-5-kantong', label: 'Rekonsiliasi 5 Kantong', icon: Scale },
      { id: 'tarif-ta', label: 'Tarif Tahun Ajaran', icon: Settings },
      { id: 'pejabat-template', label: 'Pejabat & Kop Dokumen', icon: Award },
      { id: 'audit-log', label: 'Log Audit & Blacklist', icon: Activity },
    ],
  },
];

export default function DashboardSidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  const {
    dashboardTab,
    navigateTo,
    buildPageUrl,
    formE2List,
    memos,
    donations,
    staffSession,
    switchStaffRole,
    logoutStaff,
  } = useApp();

  const lateE2Count = formE2List.filter((e) => e.status === 'SLA Terlambat (>30 Hari)').length;
  const blockedE2Count = formE2List.filter((e) => e.status === 'Tidak Kembali (Blokir)').length;
  const pendingMemoCount = memos.filter((m) => m.status === 'Menunggu TTD & Scan').length;
  const pendingFinanceCount = donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan').length;

  // Kunci scroll halaman latar & dukung tombol Escape saat drawer mobile terbuka
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const renderBadge = (id, active) => {
    if (id === 'donasi-kuitansi' && pendingFinanceCount > 0) {
      return (
        <span
          className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[5px] border tabular-nums ${
            active
              ? 'bg-[#0E4172] text-white border-[#0E4172]'
              : 'bg-[#FDF6E9] text-[#9A5B13] border-[#EED3A7]'
          }`}
        >
          {pendingFinanceCount}
        </span>
      );
    }
    if (id === 'monitoring-e2' && lateE2Count + blockedE2Count > 0) {
      return (
        <span
          className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[5px] border tabular-nums ${
            active
              ? 'bg-[#9F2B2B] text-white border-[#9F2B2B]'
              : 'bg-[#FCF0F0] text-[#9F2B2B] border-[#F0C2C2]'
          }`}
        >
          {lateE2Count + blockedE2Count}
        </span>
      );
    }
    if (id === 'memo-ketua' && pendingMemoCount > 0) {
      return (
        <span
          className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-[5px] border tabular-nums ${
            active
              ? 'bg-[#0E4172] text-white border-[#0E4172]'
              : 'bg-[#EEF4FA] text-[#0E4172] border-[#C6DAEC]'
          }`}
        >
          {pendingMemoCount}
        </span>
      );
    }
    return null;
  };

  const renderSidebarInner = ({ showClose = false } = {}) => (
    <div className="flex flex-col h-full bg-[#FAF8F3] text-[#1C1917]">
      {/* Garis Identitas Tipis Yayasan GNOTA (Biru & Emas) */}
      <div className="h-[3px] w-full flex shrink-0">
        <div className="flex-1 bg-[#0E4172]" />
        <div className="w-16 bg-[#C68B16]" />
      </div>

      {/* Brand Header */}
      <div className="px-4 py-3.5 border-b border-[#E6E2D8] flex items-center justify-between gap-2 shrink-0">
        <a
          href={buildPageUrl({ page: 'dashboard', menu: 'overview' })}
          onClick={(e) => {
            e.preventDefault();
            navigateTo('dashboard', 'overview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 min-w-0 group"
        >
          <img
            src="./logo-gnota.png"
            alt="Logo Resmi Yayasan GNOTA"
            className="w-9 h-9 rounded-full object-cover bg-white shrink-0 border border-[#DFDBD0] shadow-1"
          />
          <div className="min-w-0">
            <div className="font-editorial font-semibold text-[16px] leading-tight text-[#1C1917] tracking-[-0.01em] truncate group-hover:text-[#0E4172] transition-colors">
              Yayasan GNOTA
            </div>
            <div className="text-[10.5px] font-medium text-[#78716C] truncate">
              Portal Internal Penyaluran
            </div>
          </div>
        </a>

        {showClose && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[7px] text-[#57534E] hover:bg-[#EFECE4] hover:text-[#1C1917] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation (min-h-0 memastikan area scroll tidak pernah bertabrakan dengan footer) */}
      <nav
        aria-label={showClose ? 'Menu Manajemen GNOTA Mobile' : 'Menu Manajemen GNOTA Desktop'}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4 space-y-5"
      >
        {MENU_GROUPS.map((grp) => (
          <div key={grp.group}>
            <div className="px-2.5 mb-1.5 text-[10px] font-bold tracking-[0.09em] text-[#8A8377] uppercase">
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
                      onCloseMobile();
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[7px] text-[12.5px] transition-colors duration-150 ${
                      active
                        ? 'bg-[#EEF4FA] text-[#0E4172] font-semibold'
                        : 'text-[#44403C] font-medium hover:bg-[#EFECE4] hover:text-[#1C1917]'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#0E4172]"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        active
                          ? 'text-[#0E4172]'
                          : 'text-[#78716C] group-hover:text-[#0E4172]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                    {renderBadge(item.id, active)}
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Fixed Bottom Role Switcher & Portal Link */}
      <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[#E6E2D8] bg-[#F4F1EA] shrink-0 space-y-2">
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Pilih Peran Staf (RBAC)"
            value={staffSession.role}
            onChange={(e) => switchStaffRole(e.target.value)}
            className="flex-1 min-w-0 px-2 py-1.5 rounded-[6px] bg-white border border-[#DFDBD0] text-[11px] font-semibold text-[#1C1917] truncate"
          >
            {STAFF_ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                Peran: {r.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={logoutStaff}
            title="Kunci Sesi / Uji Login 2FA"
            aria-label="Kunci sesi staf"
            className="p-1.5 rounded-[6px] bg-white border border-[#DFDBD0] hover:border-[#9F2B2B]/50 hover:text-[#9F2B2B] text-[#57534E] transition-colors shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        </div>

        <a
          href={buildPageUrl({ page: 'portal' })}
          onClick={(e) => {
            e.preventDefault();
            navigateTo('public');
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-[7px] bg-white border border-[#DFDBD0] hover:border-[#0E4172]/40 hover:bg-[#EEF4FA] text-[#1C1917] hover:text-[#0E4172] text-[12px] font-semibold transition-colors shadow-1"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Lihat Portal Publik GNOTA</span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Full-Height Sidebar (tidak pernah mengangkat saat scroll) */}
      <aside
        aria-label="Navigasi Utama GNOTA"
        className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[260px] h-[100dvh] border-r border-[#E6E2D8]"
      >
        {renderSidebarInner({ showClose: false })}
      </aside>

      {/* Mobile & Tablet Off-Canvas Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi GNOTA Internal"
        >
          <div
            className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[288px] max-w-[85vw] h-[100dvh] border-r border-[#E6E2D8] shadow-2">
            {renderSidebarInner({ showClose: true })}
          </aside>
        </div>
      )}
    </>
  );
}
