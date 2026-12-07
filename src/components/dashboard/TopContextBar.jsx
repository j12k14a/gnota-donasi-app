import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MENU_GROUPS } from './DashboardSidebar';
import { GnotaButton } from '../ui/GnotaPrimitives';
import { Plus, ChevronRight, Shield, ChevronDown } from 'lucide-react';

export default function TopContextBar() {
  const {
    dashboardTab,
    navigateTo,
    tahunAjaran,
    setTahunAjaran,
    tahap,
    setTahap,
    kantongDana,
    setKantongDana,
  } = useApp();

  const [quickOpen, setQuickOpen] = useState(false);

  let currentGroup = 'Command Center';
  let currentLabel = 'Executive Overview';
  MENU_GROUPS.forEach((g) => {
    const found = g.items.find((i) => i.id === dashboardTab);
    if (found) {
      currentGroup = g.group;
      currentLabel = found.label;
    }
  });

  return (
    <header className="h-14 bg-white border-b border-[#e5e7eb] px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-20 print:hidden">
      {/* Dynamic Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] min-w-0">
        <span className="text-[#64748b] font-medium truncate hidden sm:inline">{currentGroup}</span>
        <ChevronRight className="w-3.5 h-3.5 text-[#cbd5e1] hidden sm:inline shrink-0" />
        <span className="font-bold text-[#1e293b] truncate">{currentLabel}</span>
      </nav>

      {/* Global Filters + Quick Action + Admin Badge */}
      <div className="flex items-center gap-2 shrink-0">
        <select
          aria-label="Filter Tahun Ajaran"
          value={tahunAjaran}
          onChange={(e) => setTahunAjaran(e.target.value)}
          className="px-2.5 py-1.5 text-[12px] font-semibold bg-white border border-[#e2e8f0] rounded-[4px] text-[#1e293b] hover:border-[#7cc3fd] transition-colors duration-150 tabular-nums"
        >
          <option value="TA 2026/2027">TA 2026/2027</option>
          <option value="TA 2025/2026">TA 2025/2026</option>
        </select>

        <select
          aria-label="Filter Tahap"
          value={tahap}
          onChange={(e) => setTahap(e.target.value)}
          className="hidden sm:block px-2.5 py-1.5 text-[12px] font-semibold bg-white border border-[#e2e8f0] rounded-[4px] text-[#1e293b] hover:border-[#7cc3fd] transition-colors duration-150"
        >
          <option value="Tahap-1">Tahap-1</option>
          <option value="Tahap-2">Tahap-2</option>
        </select>

        <select
          aria-label="Filter Kantong Dana"
          value={kantongDana}
          onChange={(e) => setKantongDana(e.target.value)}
          className="hidden lg:block px-2.5 py-1.5 text-[12px] font-semibold bg-white border border-[#e2e8f0] rounded-[4px] text-[#1e293b] hover:border-[#7cc3fd] transition-colors duration-150"
        >
          <option value="ALL">Semua Kantong (5)</option>
          <option value="RESTRICTED_AID">1. Bantuan AA (Restricted)</option>
          <option value="OPS_FEE">2. Biaya Operasional</option>
          <option value="ZAKAT">3. Zakat (0% Ops)</option>
          <option value="DONASI_UMUM">4. Donasi Umum</option>
          <option value="SISA_OPS">5. Sisa Dana ke Ops</option>
        </select>

        {/* + Aksi Cepat (#0059a4) */}
        <div className="relative">
          <GnotaButton
            variant="primary"
            size="sm"
            onClick={() => setQuickOpen((o) => !o)}
            aria-expanded={quickOpen}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Aksi Cepat</span>
            <ChevronDown className="w-3 h-3" />
          </GnotaButton>
          {quickOpen && (
            <div
              className="absolute right-0 mt-1.5 w-56 bg-white border border-[#e5e7eb] rounded-[8px] shadow-2 py-1 z-30"
              onMouseLeave={() => setQuickOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  navigateTo('dashboard', 'form-a1-intake');
                }}
                className="w-full text-left px-3 py-2 text-[12px] font-medium text-[#1e293b] hover:bg-[#f0f7ff] hover:text-[#0059a4]"
              >
                + Input Usulan Form A / A-1
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  navigateTo('dashboard', 'donasi-kuitansi');
                }}
                className="w-full text-left px-3 py-2 text-[12px] font-medium text-[#1e293b] hover:bg-[#f0f7ff] hover:text-[#0059a4]"
              >
                + Catat Transfer UTK &amp; Kuitansi
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  navigateTo('dashboard', 'matching-ota');
                }}
                className="w-full text-left px-3 py-2 text-[12px] font-medium text-[#1e293b] hover:bg-[#f0f7ff] hover:text-[#0059a4]"
              >
                + Matching OTA ↔ Sekolah
              </button>
            </div>
          )}
        </div>

        {/* Single Admin Profile Badge */}
        <div
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#f0f7ff] border border-[#b9dffe] text-[#0059a4] text-[11px] font-bold"
          title="Peran Operasional: Single Admin"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}
