import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MENU_GROUPS } from './DashboardSidebar';
import { GnotaButton } from '../ui/GnotaPrimitives';
import { Zap, ChevronDown, Share2, Globe, Calendar } from 'lucide-react';

export default function TopContextBar() {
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
  } = useApp();

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  const activeItem = MENU_GROUPS.flatMap((g) => g.items).find((i) => i.id === dashboardTab) || {
    label: 'Dashboard',
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-[#e5e7eb] px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
      {/* Breadcrumb + Salin Link Menu */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="hidden sm:inline text-[12px] text-[#64748b] font-medium">GNOTA Internal</span>
        <span className="hidden sm:inline text-[#cbd5e1]">/</span>
        <span className="text-[13px] font-bold text-[#1e293b] truncate">{activeItem.label}</span>
        <button
          type="button"
          onClick={() => copyToClipboard(buildPageUrl({ page: 'dashboard', menu: dashboardTab }), `Link "${activeItem.label}"`)}
          className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#e2e8f0] text-[10.5px] font-semibold text-[#0059a4] hover:bg-[#f0f7ff] shrink-0"
          title="Salin link langsung ke menu ini"
        >
          <Share2 className="w-3 h-3" />
          <span className="hidden sm:inline">Salin Link</span>
        </button>
      </div>

      {/* Filters & Quick Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 px-2 py-1 rounded-[4px] border border-[#e2e8f0] bg-[#f8fafc] text-[11.5px]">
          <Calendar className="w-3.5 h-3.5 text-[#0059a4] shrink-0" />
          <select
            aria-label="Pilih Tahun Ajaran"
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            className="bg-transparent font-bold text-[#1e293b] focus:outline-none tabular-nums"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
        </div>

        <select
          aria-label="Pilih Tahap Penyaluran"
          value={tahap}
          onChange={(e) => setTahap(e.target.value)}
          className="px-2 py-1 rounded-[4px] border border-[#e2e8f0] bg-[#f8fafc] text-[11.5px] font-semibold text-[#1e293b]"
        >
          <option value="Tahap-1">Tahap-1</option>
          <option value="Tahap-2">Tahap-2</option>
          <option value="Tahap-3">Tahap-3</option>
        </select>

        <select
          aria-label="Filter Kantong Dana"
          value={kantongDana}
          onChange={(e) => setKantongDana(e.target.value)}
          className="hidden lg:block px-2 py-1 rounded-[4px] border border-[#e2e8f0] bg-[#f8fafc] text-[11.5px] font-semibold text-[#1e293b]"
        >
          <option value="ALL">Semua 5 Kantong Dana</option>
          <option value="RESTRICTED_AID">Kantong 1: Bantuan AA</option>
          <option value="OPS_FEE">Kantong 2: Operasional</option>
          <option value="ZAKAT">Kantong 3: Zakat (0% Ops)</option>
          <option value="DONASI_UMUM">Kantong 4: Donasi Umum</option>
          <option value="SISA_OPS">Kantong 5: Sisa Dana Ops</option>
        </select>

        <div className="relative">
          <GnotaButton
            size="sm"
            variant="primary"
            onClick={() => setQuickMenuOpen((v) => !v)}
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Aksi Cepat</span>
            <ChevronDown className="w-3 h-3" />
          </GnotaButton>

          {quickMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#e2e8f0] rounded-[8px] shadow-xl py-1.5 z-40 text-[12px]">
              {[
                { label: '1. Input Master OTA', tab: 'master-ota' },
                { label: '2. Catat Donasi & UTK', tab: 'donasi-kuitansi' },
                { label: '3. Input Sekolah Form A-1', tab: 'form-a1-intake' },
                { label: '4. Alokasi & Cetak MKD', tab: 'matching-ota' },
                { label: '6–7. Form E-2 & Blokir LPJ', tab: 'monitoring-e2' },
                { label: '9. Generate History Tahunan', tab: 'history-penyaluran' },
                { label: '10. Proses Naik Kelas Juni', tab: 'naik-kelas' },
              ].map((act) => (
                <button
                  key={act.tab}
                  type="button"
                  onClick={() => {
                    setQuickMenuOpen(false);
                    navigateTo('dashboard', act.tab);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#f0f7ff] font-medium text-[#1e293b]"
                >
                  {act.label}
                </button>
              ))}
              <div className="my-1 border-t border-[#e2e8f0]" />
              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen(false);
                  navigateTo('public');
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-[#f0f7ff] font-bold text-[#0059a4] flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5" /> Buka Portal Publik Web
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
