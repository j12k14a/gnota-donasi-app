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

  /**
   * Atomic Cross-Module State Sync Helpers (Refinement #6)
   */
  const commitFormA1 = useCallback(
    ({ mode, schoolRecord, studentRows, diffSummary }) => {
      setSchools((prev) => {
        const exists = prev.some((s) => s.npsn === schoolRecord.npsn);
        if (exists) {
          return prev.map((s) => (s.npsn === schoolRecord.npsn ? schoolRecord : s));
        }
        return [schoolRecord, ...prev];
      });
      setStudents((prev) => [
        ...prev.filter(
          (st) => !(st.schoolNpsn === schoolRecord.npsn && st.tahunAjaran === schoolRecord.tahunAjaran)
        ),
        ...studentRows,
      ]);
      logAuditEvent(
        mode === 'edit' ? 'UPDATE_FORM_A_A1' : 'CREATE_FORM_A_A1',
        `${schoolRecord.nama} (${schoolRecord.npsn})`,
        diffSummary?.before || null,
        diffSummary?.after || { statusFormA: schoolRecord.statusFormA, studentCount: studentRows.length }
      );
      showToast(
        `Formulir A & A-1 ${schoolRecord.nama} (${studentRows.length} siswa) berhasil disimpan & dikunci.`,
        'success'
      );
    },
    [logAuditEvent, showToast]
  );

  const commitDonasiUtk = useCallback(
    ({ mode, donationRecord, updatedEmployees, diffSummary }) => {
      setDonations((prev) => {
        const exists = prev.some((d) => d.id === donationRecord.id);
        if (exists) {
          return prev.map((d) => (d.id === donationRecord.id ? donationRecord : d));
        }
        return [donationRecord, ...prev];
      });
      if (updatedEmployees) {
        setDonors((prev) =>
          prev.map((dn) =>
            dn.canonicalId === donationRecord.donorCanonicalId
              ? {
                  ...dn,
                  employees: updatedEmployees,
                  totalKomitmen: updatedEmployees.reduce((s, e) => s + e.nominal, 0),
                }
              : dn
          )
        );
      }
      logAuditEvent(
        mode === 'edit' ? 'UPDATE_DONASI_UTK' : 'CREATE_DONASI_UTK',
        donationRecord.kuitansiNo,
        diffSummary?.before || null,
        diffSummary?.after || {
          grossNominal: donationRecord.grossNominal,
          bucket: donationRecord.bucket,
          unitCount: donationRecord.unitCount,
        }
      );
      showToast(`Kuitansi ${donationRecord.kuitansiNo} (${donationRecord.kodeAlokasi}) tersimpan.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  const commitMemoKetua = useCallback(
    ({ mode, memoRecord, diffSummary }) => {
      setMemos((prev) => {
        const exists = prev.some((m) => m.id === memoRecord.id);
        if (exists) {
          return prev.map((m) => (m.id === memoRecord.id ? memoRecord : m));
        }
        return [memoRecord, ...prev];
      });

      // Atomic sync: mark allocatedCode on up to studentCount unallocated students at target school
      setStudents((prev) => {
        let remaining = memoRecord.studentCount;
        return prev.map((st) => {
          if (
            st.schoolNpsn === memoRecord.schoolNpsn &&
            (!st.allocatedCode || st.allocatedCode === memoRecord.kodeAlokasi) &&
            remaining > 0
          ) {
            remaining -= 1;
            return { ...st, allocatedCode: memoRecord.kodeAlokasi };
          }
          return st;
        });
      });

      // If Memo is realized, auto-ensure a Form E-2 monitoring record exists
      if (memoRecord.status === 'Terealisasi') {
        setFormE2List((prev) => {
          const exists = prev.some((e2) => e2.memoNo === memoRecord.memoNo);
          if (exists) return prev;
          return [
            {
              id: `E2-${String(prev.length + 1).padStart(3, '0')}`,
              memoNo: memoRecord.memoNo,
              schoolNpsn: memoRecord.schoolNpsn,
              schoolNama: memoRecord.schoolNama,
              tier: memoRecord.tier,
              disbursedAt: memoRecord.disbursedAt || '2026-08-12',
              daysElapsed: 0,
              totalStudents: memoRecord.studentCount,
              receivedCount: memoRecord.studentCount,
              returnedCount: 0,
              returnedAmount: 0,
              signedE2Pdf: null,
              status: 'SLA Peringatan',
            },
            ...prev,
          ];
        });
      }

      logAuditEvent(
        mode === 'edit' ? 'UPDATE_MEMO_KETUA' : 'CREATE_MEMO_KETUA',
        memoRecord.memoNo,
        diffSummary?.before || null,
        diffSummary?.after || {
          status: memoRecord.status,
          netAidAmount: memoRecord.netAidAmount,
          studentCount: memoRecord.studentCount,
        }
      );
      showToast(`Memo Ketua ${memoRecord.memoNo} (${memoRecord.status}) tersimpan & disinkronkan.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  const commitFormE2 = useCallback(
    ({ e2Record, diffSummary }) => {
      setFormE2List((prev) => prev.map((item) => (item.id === e2Record.id ? e2Record : item)));

      // Atomic sync: update linked Surat LIAA eligibility & net student count
      const unitNet = e2Record.tier === 'SD' ? 225000 : e2Record.tier === 'SMP' ? 275000 : 425000;
      setLiaaList((prev) =>
        prev.map((l) => {
          if (l.e2Id !== e2Record.id) return l;
          const verified = e2Record.status === 'Terverifikasi';
          return {
            ...l,
            e2Verified: verified,
            status: verified ? (l.generatedAt ? 'Terkirim ke OTA' : 'Siap Generate') : 'Terkunci (Menunggu Form E-2)',
            tierRows: l.tierRows.map((tr) =>
              tr.unitTariff === unitNet
                ? { ...tr, studentCount: e2Record.receivedCount, subtotal: e2Record.receivedCount * unitNet }
                : tr
            ),
          };
        })
      );

      logAuditEvent(
        'VERIFY_UPDATE_FORM_E2',
        `${e2Record.id} (${e2Record.schoolNama})`,
        diffSummary?.before || null,
        diffSummary?.after || {
          status: e2Record.status,
          receivedCount: e2Record.receivedCount,
          returnedCount: e2Record.returnedCount,
        }
      );
      showToast(
        `Form E-2 ${e2Record.schoolNama} disimpan. Status LIAA terkait diperbarui otomatis.`,
        'success'
      );
    },
    [logAuditEvent, showToast]
  );

  const commitSuratLiaa = useCallback(
    ({ mode, liaaRecord, diffSummary }) => {
      setLiaaList((prev) => {
        const exists = prev.some((l) => l.id === liaaRecord.id);
        if (exists) return prev.map((l) => (l.id === liaaRecord.id ? liaaRecord : l));
        return [liaaRecord, ...prev];
      });
      logAuditEvent(
        mode === 'edit' ? 'UPDATE_SURAT_LIAA' : 'GENERATE_SURAT_LIAA',
        liaaRecord.liaaNo,
        diffSummary?.before || null,
        diffSummary?.after || { status: liaaRecord.status, generatedAt: liaaRecord.generatedAt }
      );
      showToast(`Surat LIAA ${liaaRecord.liaaNo} berhasil disimpan & dikunci.`, 'success');
    },
    [logAuditEvent, showToast]
  );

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
        commitFormA1,
        commitDonasiUtk,
        commitMemoKetua,
        commitFormE2,
        commitSuratLiaa,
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
