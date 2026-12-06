import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  initialSchools,
  initialStudents,
  initialDonors,
  initialDonations,
  initialMemos,
  initialFormE2,
  initialLiaa,
  initialAuditLogs,
} from '../data/mockGnotaData';

const AppContext = createContext(null);

export const VALID_DASHBOARD_TABS = [
  'overview',
  'form-a1-intake',
  'sekolah-roster',
  'monitoring-e2',
  'donasi-kuitansi',
  'master-ota',
  'matching-ota',
  'memo-ketua',
  'surat-liaa',
  'rekonsiliasi-5-kantong',
  'tarif-ta',
  'pejabat-template',
  'audit-log',
];

export const parseUrlRoute = () => {
  if (typeof window === 'undefined') {
    return { view: 'public', tab: 'overview', section: null };
  }
  const params = new URLSearchParams(window.location.search);
  const pageParam = params.get('page');
  const menuParam = params.get('menu') || params.get('tab');
  const sectionParam = params.get('section');

  if (pageParam === 'dashboard') {
    const tabName = menuParam || 'overview';
    return {
      view: 'dashboard',
      tab: VALID_DASHBOARD_TABS.includes(tabName) ? tabName : 'overview',
      section: null,
    };
  }

  return {
    view: 'public',
    tab: 'overview',
    section: sectionParam || null,
  };
};

export const updateUrlParams = (updates = {}, { replace = false } = {}) => {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);

  Object.entries(updates).forEach(([key, val]) => {
    if (val === undefined || val === null || val === '') {
      params.delete(key);
    } else {
      params.set(key, String(val));
    }
  });

  if (!params.get('page')) {
    params.set('page', 'portal');
  }

  const nextSearch = `?${params.toString()}`;
  const nextUrl = `${window.location.pathname}${nextSearch}`;

  if (window.location.search !== nextSearch) {
    if (replace) {
      window.history.replaceState(null, '', nextUrl);
    } else {
      window.history.pushState(null, '', nextUrl);
    }
  }
};

export function AppProvider({ children }) {
  const initialNav = parseUrlRoute();
  const [currentView, setCurrentView] = useState(initialNav.view);
  const [dashboardTab, setDashboardTab] = useState(initialNav.tab);
  const [toast, setToast] = useState(null);

  // Global Context Filters (Top Context Bar)
  const [tahunAjaran, setTahunAjaran] = useState('TA 2026/2027');
  const [tahap, setTahap] = useState('Tahap-1');
  const [kantongDana, setKantongDana] = useState('ALL');

  // Strictly In-Memory React State (Mock Prototype)
  const [schools, setSchools] = useState(initialSchools);
  const [students, setStudents] = useState(initialStudents);
  const [donors, setDonors] = useState(initialDonors);
  const [donations, setDonations] = useState(initialDonations);
  const [memos, setMemos] = useState(initialMemos);
  const [formE2List, setFormE2List] = useState(initialFormE2);
  const [liaaList, setLiaaList] = useState(initialLiaa);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);

  useEffect(() => {
    const nav = parseUrlRoute();
    updateUrlParams(
      {
        page: nav.view === 'dashboard' ? 'dashboard' : 'portal',
        menu: nav.view === 'dashboard' ? nav.tab : undefined,
      },
      { replace: true }
    );
  }, []);

  useEffect(() => {
    const handlePop = () => {
      const nav = parseUrlRoute();
      setCurrentView(nav.view);
      setDashboardTab(nav.tab);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  const navigateTo = useCallback((view, tab = 'overview', section = null) => {
    const nextView = view === 'dashboard' ? 'dashboard' : 'public';
    const nextTab = VALID_DASHBOARD_TABS.includes(tab) ? tab : 'overview';
    setCurrentView(nextView);
    setDashboardTab(nextTab);
    updateUrlParams({
      page: nextView === 'dashboard' ? 'dashboard' : 'portal',
      menu: nextView === 'dashboard' ? nextTab : undefined,
      section: nextView === 'public' && section ? section : undefined,
    });
    if (nextView === 'public' && section) {
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const logAuditEvent = useCallback((action, entity, beforeObj, afterObj) => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())} WIB`;

    setAuditLogs((prev) => [
      {
        id: `AUD-${9000 + prev.length + 1}`,
        timestamp: ts,
        actor: 'Admin Tunggal GNOTA',
        action,
        entity,
        before: beforeObj,
        after: afterObj,
      },
      ...prev,
    ]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentView,
        dashboardTab,
        navigateTo,
        toast,
        showToast,
        tahunAjaran,
        setTahunAjaran,
        tahap,
        setTahap,
        kantongDana,
        setKantongDana,
        schools,
        setSchools,
        students,
        setStudents,
        donors,
        setDonors,
        donations,
        setDonations,
        memos,
        setMemos,
        formE2List,
        setFormE2List,
        liaaList,
        setLiaaList,
        auditLogs,
        logAuditEvent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
