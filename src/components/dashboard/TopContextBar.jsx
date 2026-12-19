import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MENU_GROUPS } from './DashboardSidebar';
import { GnotaButton } from '../ui/GnotaPrimitives';
import { Menu, Plus, ChevronDown, Link2, Globe, Calendar, Filter } from 'lucide-react';

export default function TopContextBar({ onOpenMobileNav = () => {} }) {
  const {
    dashboardTab,
    navigateTo,
    buildPageUrl,
    copyToClipboard,
    tahunAjaran,
    setTahunAjaran,
    availableYears,
    tahap,
    setTahap,
    kantongDana,
    setKantongDana,
    featureFlags,
    formE2List,
    donations,
  } = useApp();

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeItem = MENU_GROUPS.flatMap((g) => g.items).find((i) => i.id === dashboardTab) || {
    label: 'Dashboard & KPI',
  };

  const totalActionAlerts =
    donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan').length +
    formE2List.filter((e) => e.status !== 'Terverifikasi').length;

  useEffect(() => {
    if (!quickMenuOpen) return undefined;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setQuickMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setQuickMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [quickMenuOpen]);

  const quickActions = [
    { label: 'Input Master OTA', tab: 'master-ota' },
    { label: 'Catat Donasi & UTK', tab: 'donasi-kuitansi' },
    { label: 'Input Sekolah Form A-1', tab: 'form-a1-intake' },
    { label: 'Alokasi & Cetak MKD', tab: 'matching-ota' },
    { label: 'Form E-2 & Blokir LPJ', tab: 'monitoring-e2' },
    { label: 'Generate History Tahunan', tab: 'history-penyaluran' },
    { label: 'Proses Naik Kelas Juni', tab: 'naik-kelas' },
  ];

  const selectWrapCls =
    'flex items-center gap-1.5 px-2.5 rounded-[6px] border border-[#DFDBD0] hover:border-[#B8B0A0] focus-within:border-[#0E4172] bg-white transition-colors';

  return (
    <header className="sticky top-0 z-20 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E6E2D8] pt-[env(safe-area-inset-top)]">
      {/* Baris Utama: Navigasi Mobile + Breadcrumb + Aksi */}
      <div className="px-3.5 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
        {/* Kiri: Tombol Drawer (< lg) + Logo Mobile + Breadcrumb + Salin Link */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Buka menu navigasi"
            className="lg:hidden relative w-9 h-9 inline-flex items-center justify-center rounded-[7px] border border-[#DFDBD0] bg-white text-[#1C1917] hover:bg-[#F2EFE8] shrink-0 shadow-1"
          >
            <Menu className="w-4 h-4" />
            {totalActionAlerts > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B7791F] ring-2 ring-white"
              />
            )}
          </button>

          <img
            src="./logo-gnota.png"
            alt="Logo GNOTA"
            className="lg:hidden w-7 h-7 rounded-full object-cover bg-white border border-[#DFDBD0] shrink-0"
          />

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="hidden md:inline text-[12px] text-[#78716C] font-medium shrink-0">
              GNOTA Internal
            </span>
            <span className="hidden md:inline text-[#C8C1B4] shrink-0">/</span>
            <span className="text-[13.5px] sm:text-[14px] font-bold text-[#1C1917] truncate">
              {activeItem.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                buildPageUrl({ page: 'dashboard', menu: dashboardTab }),
                `Link "${activeItem.label}"`
              )
            }
            className="ml-0.5 inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 h-8 rounded-[6px] border border-[#DFDBD0] bg-white text-[11px] font-semibold text-[#57534E] hover:text-[#0E4172] hover:border-[#0E4172]/40 hover:bg-[#EEF4FA] transition-colors shrink-0"
            title="Salin tautan langsung ke halaman ini"
            aria-label="Salin tautan halaman"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Salin Tautan</span>
          </button>
        </div>

        {/* Kanan: Filter Inline (Desktop XL+) + Menu Tindakan */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Filter Inline pada Layar Desktop Lebar */}
          <div className="hidden xl:flex items-center gap-2">
            <div className={`${selectWrapCls} h-[34px]`}>
              <Calendar className="w-3.5 h-3.5 text-[#0E4172] shrink-0" />
              <select
                aria-label="Pilih Tahun Ajaran"
                value={tahunAjaran}
                onChange={(e) => setTahunAjaran(e.target.value)}
                className="bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none tabular-nums pr-1"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${selectWrapCls} h-[34px]`}>
              <select
                aria-label="Pilih Tahap Penyaluran"
                value={tahap}
                onChange={(e) => setTahap(e.target.value)}
                className="bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none pr-1"
              >
                <option value="Tahap-1">Tahap-1</option>
                <option value="Tahap-2">Tahap-2</option>
                <option value="Tahap-3">Tahap-3</option>
              </select>
            </div>

            <div className={`${selectWrapCls} h-[34px]`}>
              <select
                aria-label="Filter Kantong Dana"
                value={kantongDana}
                onChange={(e) => setKantongDana(e.target.value)}
                className="bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none pr-1"
              >
                <option value="ALL">Semua Kantong Dana</option>
                <option value="RESTRICTED_AID">Kantong 1: Bantuan AA</option>
                <option value="OPS_FEE">Kantong 2: Operasional</option>
                {featureFlags.enableZakatAndGeneral && (
                  <>
                    <option value="ZAKAT">Kantong 3: Zakat (0% Ops)</option>
                    <option value="DONASI_UMUM">Kantong 4: Donasi Umum</option>
                  </>
                )}
                <option value="SISA_OPS">Kantong 5: Sisa Dana Ops</option>
              </select>
            </div>
          </div>

          {/* Dropdown Tindakan Cepat (tanpa nomor & ikon klise) */}
          <div className="relative" ref={dropdownRef}>
            <GnotaButton
              size="sm"
              variant="primary"
              aria-expanded={quickMenuOpen}
              aria-haspopup="menu"
              onClick={() => setQuickMenuOpen((v) => !v)}
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Tindakan</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${quickMenuOpen ? 'rotate-180' : ''}`} />
            </GnotaButton>

            {quickMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 bg-white border border-[#E6E2D8] rounded-[10px] shadow-2 py-1.5 z-40 text-[12.5px]"
              >
                <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8377]">
                  Pintasan Modul
                </div>
                {quickActions.map((act) => (
                  <button
                    key={act.tab}
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      navigateTo('dashboard', act.tab);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#FAF8F3] hover:text-[#0E4172] font-medium text-[#1C1917] transition-colors"
                  >
                    {act.label}
                  </button>
                ))}
                <div className="my-1.5 border-t border-[#ECE8DF]" />
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setQuickMenuOpen(false);
                    navigateTo('public');
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#EEF4FA] font-semibold text-[#0E4172] flex items-center gap-2 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Buka Portal Publik Web</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pita Filter Konteks Responsif untuk HP (Samsung/iPhone), Tablet & Laptop Menengah (< xl) */}
      <div className="xl:hidden border-t border-[#ECE8DF] bg-[#F4F2EC]/90 px-3.5 sm:px-6 lg:px-8 py-2">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
          <div className={`${selectWrapCls} h-9 min-w-0`}>
            <Calendar className="w-3.5 h-3.5 text-[#0E4172] shrink-0" />
            <select
              aria-label="Pilih Tahun Ajaran"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              className="w-full bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none tabular-nums truncate"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className={`${selectWrapCls} h-9 w-full sm:w-auto min-w-0`}>
            <select
              aria-label="Pilih Tahap Penyaluran"
              value={tahap}
              onChange={(e) => setTahap(e.target.value)}
              className="w-full bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none pr-1"
            >
              <option value="Tahap-1">Tahap-1</option>
              <option value="Tahap-2">Tahap-2</option>
              <option value="Tahap-3">Tahap-3</option>
            </select>
          </div>

          <div className={`col-span-2 sm:col-span-1 ${selectWrapCls} h-9 sm:flex-1 sm:max-w-[260px] min-w-0`}>
            <Filter className="w-3.5 h-3.5 text-[#78716C] shrink-0" />
            <select
              aria-label="Filter Kantong Dana"
              value={kantongDana}
              onChange={(e) => setKantongDana(e.target.value)}
              className="w-full bg-transparent text-[12px] font-semibold text-[#1C1917] focus:outline-none truncate"
            >
              <option value="ALL">Semua Kantong Dana</option>
              <option value="RESTRICTED_AID">Kantong 1: Bantuan AA</option>
              <option value="OPS_FEE">Kantong 2: Operasional</option>
              {featureFlags.enableZakatAndGeneral && (
                <>
                  <option value="ZAKAT">Kantong 3: Zakat (0% Ops)</option>
                  <option value="DONASI_UMUM">Kantong 4: Donasi Umum</option>
                </>
              )}
              <option value="SISA_OPS">Kantong 5: Sisa Dana Ops</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
