import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import PortalView from './components/portal/PortalView';
import DashboardSidebar from './components/dashboard/DashboardSidebar';
import TopContextBar from './components/dashboard/TopContextBar';
import DashboardOverview from './components/dashboard/DashboardOverview';
import FormA1Intake from './components/dashboard/FormA1Intake';
import SekolahRosterView from './components/dashboard/SekolahRosterView';
import MasterWilayahView from './components/dashboard/MasterWilayahView';
import MonitoringE2 from './components/dashboard/MonitoringE2';
import NaikKelasJuniView from './components/dashboard/NaikKelasJuniView';
import DonasiKuitansiView from './components/dashboard/DonasiKuitansiView';
import MasterOtaView from './components/dashboard/MasterOtaView';
import MatchingOtaWorkspace from './components/dashboard/MatchingOtaWorkspace';
import MemoKetuaManager from './components/dashboard/MemoKetuaManager';
import SuratLiaaGenerator from './components/dashboard/SuratLiaaGenerator';
import RekonsiliasiView from './components/dashboard/RekonsiliasiView';
import HistoryPenyaluranView from './components/dashboard/HistoryPenyaluranView';
import { TarifTaView, PejabatTemplateView, AuditLogView } from './components/dashboard/SettingsAndAuditView';
import StaffAuthGate from './components/auth/StaffAuthGate';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export default function App() {
  const { currentView, dashboardTab, toast } = useApp();
  const [mobileNavState, setMobileNavState] = useState({ open: false, routeKey: '' });
  const currentRouteKey = `${currentView}:${dashboardTab}`;
  const mobileNavOpen = mobileNavState.open && mobileNavState.routeKey === currentRouteKey;
  const openMobileNav = () => setMobileNavState({ open: true, routeKey: currentRouteKey });
  const closeMobileNav = () => setMobileNavState({ open: false, routeKey: '' });

  const renderDashboardContent = () => {
    switch (dashboardTab) {
      case 'overview':
        return <DashboardOverview />;
      case 'form-a1-intake':
        return <FormA1Intake />;
      case 'sekolah-roster':
        return <SekolahRosterView />;
      case 'master-wilayah':
        return <MasterWilayahView />;
      case 'monitoring-e2':
        return <MonitoringE2 />;
      case 'naik-kelas':
        return <NaikKelasJuniView />;
      case 'donasi-kuitansi':
        return <DonasiKuitansiView />;
      case 'master-ota':
        return <MasterOtaView />;
      case 'matching-ota':
        return <MatchingOtaWorkspace />;
      case 'memo-ketua':
        return <MemoKetuaManager />;
      case 'surat-liaa':
        return <SuratLiaaGenerator />;
      case 'rekonsiliasi-5-kantong':
        return <RekonsiliasiView />;
      case 'history-penyaluran':
        return <HistoryPenyaluranView />;
      case 'tarif-ta':
        return <TarifTaView />;
      case 'pejabat-template':
        return <PejabatTemplateView />;
      case 'audit-log':
        return <AuditLogView />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F0] text-[#1C1917] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#0E4172] focus:text-white focus:px-3 focus:py-1.5 focus:rounded-[6px] focus:text-[12px] focus:font-bold"
      >
        Langsung ke konten utama
      </a>

      {currentView === 'public' ? (
        <div id="main-content">
          <PortalView />
        </div>
      ) : (
        <StaffAuthGate>
          <div className="min-h-[100dvh] bg-[#F6F5F0]">
            <DashboardSidebar
              mobileOpen={mobileNavOpen}
              onCloseMobile={closeMobileNav}
            />
            <div className="lg:pl-[260px] min-h-[100dvh] flex flex-col min-w-0">
              <TopContextBar onOpenMobileNav={openMobileNav} />
              <main
                id="main-content"
                className="flex-1 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7 max-w-[1400px] w-full mx-auto pb-[max(2rem,env(safe-area-inset-bottom))]"
              >
                {renderDashboardContent()}
              </main>
            </div>
          </div>
        </StaffAuthGate>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 bg-[#1C1917] text-[#FAF8F3] px-4 py-2.5 rounded-[8px] shadow-2 text-[12px] font-semibold flex items-center gap-2.5 border border-[#34302C] max-w-md mb-[env(safe-area-inset-bottom)]"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#FCD34D] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#93C5FD] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
