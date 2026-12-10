import React from 'react';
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
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export default function App() {
  const { currentView, dashboardTab, toast } = useApp();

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
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#0059a4] focus:text-white focus:px-3 focus:py-1.5 focus:rounded-[4px] focus:text-[12px] focus:font-bold"
      >
        Langsung ke konten utama
      </a>

      {currentView === 'public' ? (
        <div id="main-content">
          <PortalView />
        </div>
      ) : (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc] overflow-x-hidden">
          <DashboardSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <TopContextBar />
            <main id="main-content" className="flex-1 p-3 sm:p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
              {renderDashboardContent()}
            </main>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 bg-[#1e293b] text-white px-4 py-2.5 rounded-[8px] shadow-2 text-[12px] font-semibold flex items-center gap-2 border border-[#334155] max-w-md"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#facc15] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#7cc3fd] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
