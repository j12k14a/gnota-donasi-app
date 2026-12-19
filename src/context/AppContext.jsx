import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  TAHUN_AJARAN_CONFIG,
  initialSchools,
  initialStudents,
  initialDonors,
  initialDonations,
  initialMemos,
  initialFormE2,
  initialLiaa,
  initialDistributionHistory,
  initialAuditLogs,
} from '../data/mockGnotaData';
import { computeJunePromotionPreview, calculateDonationSplit } from '../utils/gnotaMath';
import { DEFAULT_FEATURE_FLAGS, STAFF_ROLES, hasRolePermission } from '../config/featureFlags';

const AppContext = createContext(null);

export const VALID_DASHBOARD_TABS = [
  'overview',
  'form-a1-intake',
  'sekolah-roster',
  'master-wilayah',
  'monitoring-e2',
  'naik-kelas',
  'donasi-kuitansi',
  'master-ota',
  'matching-ota',
  'memo-ketua',
  'surat-liaa',
  'rekonsiliasi-5-kantong',
  'history-penyaluran',
  'tarif-ta',
  'pejabat-template',
  'audit-log',
];

export const parseUrlRoute = () => {
  if (typeof window === 'undefined') {
    return { view: 'public', tab: 'overview', section: null, verify: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const pageParam = params.get('page');
  const menuParam = params.get('menu') || params.get('tab');
  const sectionParam = params.get('section');
  const verifyParam = params.get('verify') || '';

  if (hash.startsWith('dashboard')) {
    const parts = hash.split('/');
    const tabName = parts[1] || 'overview';
    return {
      view: 'dashboard',
      tab: VALID_DASHBOARD_TABS.includes(tabName) ? tabName : 'overview',
      section: null,
      verify: '',
      legacyHash: true,
    };
  }

  if (pageParam === 'dashboard') {
    const tabName = menuParam || 'overview';
    return {
      view: 'dashboard',
      tab: VALID_DASHBOARD_TABS.includes(tabName) ? tabName : 'overview',
      section: null,
      verify: '',
      legacyHash: false,
    };
  }

  return {
    view: 'public',
    tab: 'overview',
    section: sectionParam || null,
    verify: verifyParam,
    legacyHash: Boolean(hash),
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

  if (window.location.search !== nextSearch || window.location.hash) {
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
  const [urlVerifyCode, setUrlVerifyCode] = useState(initialNav.verify || '');
  const [toast, setToast] = useState(null);

  // Global Context Filters (Top Context Bar)
  const [tahunAjaran, setTahunAjaran] = useState('TA 2026/2027');
  const [tahap, setTahap] = useState('Tahap-1');
  const [kantongDana, setKantongDana] = useState('ALL');
  const [availableYears, setAvailableYears] = useState(() =>
    TAHUN_AJARAN_CONFIG.map((t) => t.tahunAjaran)
  );

  // Global Feature Flags (keputusan terbuka PRD v0.3)
  const [featureFlags, setFeatureFlags] = useState(DEFAULT_FEATURE_FLAGS);

  // Sesi Staf, 2FA & RBAC (FR-39) — default aktif agar preview langsung terbuka, dapat dikunci/uji per peran
  const [staffSession, setStaffSession] = useState({
    loggedIn: true,
    twoFactorVerified: true,
    user: { id: 'USR-01', nama: 'Admin Operasional GNOTA', email: 'operasional@gn-ota.or.id' },
    role: 'SUPER_ADMIN',
  });

  // In-Memory Mock State (Strictly dummy data — no external PII)
  const [schools, setSchools] = useState(initialSchools);
  const [students, setStudents] = useState(initialStudents);
  const [donors, setDonors] = useState(initialDonors);
  const [donations, setDonations] = useState(() =>
    initialDonations.map((d) => ({
      ...d,
      prdStatus: d.prdStatus || 'teralokasi',
      printLogs: d.printLogs || [],
    }))
  );
  const [allocations, setAllocations] = useState(() =>
    initialMemos.map((m, idx) => ({
      id: `ALC-2026-${String(idx + 1).padStart(3, '0')}`,
      kodeAlokasi: m.kodeAlokasi,
      donationId: initialDonations.find((d) => d.kodeAlokasi === m.kodeAlokasi)?.id || initialDonations[0]?.id,
      donorCanonicalId:
        initialDonations.find((d) => d.kodeAlokasi === m.kodeAlokasi)?.donorCanonicalId || initialDonors[0]?.canonicalId,
      donorNama: m.donorNama,
      schoolNpsn: m.schoolNpsn,
      schoolNama: m.schoolNama,
      tahunAjaran: m.tahunAjaran || 'TA 2026/2027',
      tahap: m.tahap || 'Tahap-1',
      tier: m.tier,
      studentCount: m.studentCount,
      classBreakdown: {},
      studentIds: m.studentIds || [],
      status:
        m.status === 'Terealisasi'
          ? 'selesai'
          : m.status === 'Siap Cair'
            ? 'memo disetujui (terkunci)'
            : 'MKD dicetak',
      memoNo: m.memoNo,
      updatedAt: m.tglMemo || '2026-07-20',
    }))
  );
  const [memos, setMemos] = useState(initialMemos);
  const [formE2List, setFormE2List] = useState(initialFormE2);
  const [liaaList, setLiaaList] = useState(() =>
    initialLiaa.map((l) => ({
      ...l,
      deliveryLogs: l.deliveryLogs || [],
    }))
  );
  const [distributionHistory, setDistributionHistory] = useState(() =>
    initialDistributionHistory.map((h) => ({ ...h, isLocked: true }))
  );
  const [classPromotions, setClassPromotions] = useState([]);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);

  useEffect(() => {
    const nav = parseUrlRoute();
    updateUrlParams(
      {
        page: nav.view === 'dashboard' ? 'dashboard' : 'portal',
        menu: nav.view === 'dashboard' ? nav.tab : undefined,
        section: nav.view === 'public' && nav.section ? nav.section : undefined,
        verify: nav.view === 'public' && nav.verify ? nav.verify : undefined,
      },
      { replace: true }
    );
    if (nav.view === 'public' && nav.section) {
      setTimeout(() => {
        document.getElementById(nav.section)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  useEffect(() => {
    const handlePop = () => {
      const nav = parseUrlRoute();
      setCurrentView(nav.view);
      setDashboardTab(nav.tab);
      setUrlVerifyCode(nav.verify || '');
    };
    window.addEventListener('popstate', handlePop);
    window.addEventListener('hashchange', handlePop);
    return () => {
      window.removeEventListener('popstate', handlePop);
      window.removeEventListener('hashchange', handlePop);
    };
  }, []);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  const buildPageUrl = useCallback((paramsObj = {}) => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams();
    Object.entries(paramsObj).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v));
      }
    });
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }, []);

  const copyToClipboard = useCallback(
    (text, label = 'Link halaman') => {
      navigator.clipboard
        ?.writeText(text)
        .then(() => showToast(`${label} berhasil disalin!`, 'success'))
        .catch(() => {
          const input = document.createElement('input');
          input.value = text;
          document.body.appendChild(input);
          input.select();
          document.execCommand('copy');
          document.body.removeChild(input);
          showToast(`${label} berhasil disalin!`, 'success');
        });
    },
    [showToast]
  );

  const navigateTo = useCallback((view, tab = 'overview', section = null) => {
    const nextView = view === 'dashboard' ? 'dashboard' : 'public';
    const nextTab = VALID_DASHBOARD_TABS.includes(tab) ? tab : 'overview';
    setCurrentView(nextView);
    setDashboardTab(nextTab);
    updateUrlParams({
      page: nextView === 'dashboard' ? 'dashboard' : 'portal',
      menu: nextView === 'dashboard' ? nextTab : undefined,
      section: nextView === 'public' && section ? section : undefined,
      verify: undefined,
    });
    if (nextView === 'public' && section) {
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const logAuditEvent = useCallback((action, entity, beforeObj, afterObj, actor = 'Tim Operasional GNOTA') => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())} WIB`;

    setAuditLogs((prev) => [
      {
        id: `AUD-${9000 + prev.length + 1}`,
        timestamp: ts,
        actor,
        action,
        entity,
        before: beforeObj,
        after: afterObj,
      },
      ...prev,
    ]);
  }, []);

  const toggleFeatureFlag = useCallback(
    (flagKey) => {
      setFeatureFlags((prev) => {
        const nextVal = !prev[flagKey];
        logAuditEvent(
          'TOGGLE_FEATURE_FLAG',
          flagKey,
          { [flagKey]: prev[flagKey] },
          { [flagKey]: nextVal },
          staffSession.user?.nama || 'Super Admin'
        );
        showToast(`Konfigurasi "${flagKey}" diubah menjadi ${nextVal ? 'AKTIF' : 'NONAKTIF'}.`, 'info');
        return { ...prev, [flagKey]: nextVal };
      });
    },
    [logAuditEvent, showToast, staffSession.user]
  );

  const can = useCallback(
    (permission) => hasRolePermission(staffSession.role, permission),
    [staffSession.role]
  );

  const switchStaffRole = useCallback(
    (roleId) => {
      const roleObj = STAFF_ROLES.find((r) => r.id === roleId);
      if (!roleObj) return;
      setStaffSession((prev) => ({
        ...prev,
        loggedIn: true,
        twoFactorVerified: true,
        role: roleId,
        user: {
          ...prev.user,
          nama: `Staf ${roleObj.label}`,
        },
      }));
      logAuditEvent('SWITCH_DEMO_ROLE', roleObj.label, null, { role: roleId }, 'RBAC Preview');
      showToast(`Peran aktif beralih ke ${roleObj.label}.`, 'info');
    },
    [logAuditEvent, showToast]
  );

  const logoutStaff = useCallback(() => {
    setStaffSession((prev) => ({ ...prev, loggedIn: false, twoFactorVerified: false }));
    showToast('Sesi staf dikunci. Silakan login & verifikasi 2FA kembali.', 'info');
  }, [showToast]);

  const loginStaff = useCallback(({ email, role = 'SUPER_ADMIN' }) => {
    const roleObj = STAFF_ROLES.find((r) => r.id === role) || STAFF_ROLES[0];
    setStaffSession({
      loggedIn: true,
      twoFactorVerified: false,
      role: roleObj.id,
      user: {
        id: 'USR-LOGIN',
        nama: `Staf ${roleObj.label}`,
        email: email || 'staf@gn-ota.or.id',
      },
    });
  }, []);

  const verify2faStaff = useCallback(
    (otpCode) => {
      if (!/^\d{6}$/.test(String(otpCode || '').trim())) {
        showToast('Masukkan 6 digit kode OTP 2FA yang valid.', 'warning');
        return false;
      }
      setStaffSession((prev) => ({ ...prev, twoFactorVerified: true }));
      logAuditEvent(
        'STAFF_LOGIN_2FA_VERIFIED',
        staffSession.user?.email || 'staf@gn-ota.or.id',
        null,
        { role: staffSession.role },
        'Auth & 2FA'
      );
      showToast('Verifikasi 2FA berhasil. Selamat bertugas!', 'success');
      return true;
    },
    [logAuditEvent, showToast, staffSession.role, staffSession.user]
  );

  /**
   * STEP 1: Commit Master Data OTA / Donatur
   */
  const commitMasterOta = useCallback(
    ({ mode, donorRecord, diffSummary }) => {
      setDonors((prev) => {
        const exists = prev.some((d) => d.canonicalId === donorRecord.canonicalId);
        if (exists) {
          return prev.map((d) => (d.canonicalId === donorRecord.canonicalId ? donorRecord : d));
        }
        return [donorRecord, ...prev];
      });
      logAuditEvent(
        mode === 'edit' ? 'UPDATE_MASTER_OTA' : 'CREATE_MASTER_OTA',
        `${donorRecord.canonicalId} — ${donorRecord.nama}`,
        diffSummary?.before || null,
        diffSummary?.after || {
          kategori: donorRecord.kategori,
          kodeAlokasi: donorRecord.kodeAlokasi,
          email: donorRecord.email,
        },
        'Tim Fundraising'
      );
      showToast(`Data OTA ${donorRecord.nama} (${donorRecord.canonicalId}) tersimpan.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  /**
   * STEP 2: Commit Donasi, Verifikasi Keuangan & UTK/Kuitansi
   */
  const commitDonasiUtk = useCallback(
    ({ mode, donationRecord, updatedEmployees, diffSummary }) => {
      setDonations((prev) => {
        const exists = prev.some((d) => d.id === donationRecord.id);
        if (exists) {
          return prev.map((d) => (d.id === donationRecord.id ? donationRecord : d));
        }
        return [donationRecord, ...prev];
      });
      setDonors((prev) =>
        prev.map((dn) => {
          if (dn.canonicalId !== donationRecord.donorCanonicalId) return dn;
          if (updatedEmployees) {
            return {
              ...dn,
              employees: updatedEmployees,
              totalKomitmen: updatedEmployees.reduce((s, e) => s + e.nominal, 0),
            };
          }
          if (mode === 'create') {
            return { ...dn, totalKomitmen: (dn.totalKomitmen || 0) + Number(donationRecord.grossNominal || 0) };
          }
          return dn;
        })
      );
      logAuditEvent(
        mode === 'edit' ? 'UPDATE_DONASI_UTK' : 'CREATE_DONASI_UTK',
        donationRecord.kuitansiNo,
        diffSummary?.before || null,
        diffSummary?.after || {
          grossNominal: donationRecord.grossNominal,
          verifikasiKeuangan: donationRecord.verifikasiKeuangan,
          bucket: donationRecord.bucket,
          unitCount: donationRecord.unitCount,
        },
        'Tim Fundraising & Keuangan'
      );
      showToast(`Kuitansi ${donationRecord.kuitansiNo} (${donationRecord.kodeAlokasi}) tersimpan.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  const verifyDonationKeuangan = useCallback(
    ({ donationId, verifikator = 'Divisi Keuangan GNOTA', buktiRef }) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) return;
      const today = new Date().toISOString().split('T')[0];
      setDonations((prev) =>
        prev.map((d) =>
          d.id === donationId
            ? {
                ...d,
                verifikasiKeuangan: 'Terverifikasi Keuangan',
                verifikatorKeuangan: verifikator,
                tglVerifikasiKeuangan: today,
                buktiTransferRef: buktiRef || d.buktiTransferRef,
                status: 'Terverifikasi',
              }
            : d
        )
      );
      logAuditEvent(
        'VERIFY_KEUANGAN_DANA_MASUK',
        target.kuitansiNo,
        { verifikasiKeuangan: target.verifikasiKeuangan },
        { verifikasiKeuangan: 'Terverifikasi Keuangan', buktiTransferRef: buktiRef || target.buktiTransferRef },
        'Tim Keuangan'
      );
      showToast(`Dana ${target.kuitansiNo} diverifikasi Tim Keuangan & siap diterbitkan UTK.`, 'success');
    },
    [donations, logAuditEvent, showToast]
  );

  /**
   * PRD FR-07 & Aturan #10: Dokumen resmi tidak diedit; koreksi lewat Pembatalan (Void) tercatat
   */
  const voidDonation = useCallback(
    ({ donationId, reason }) => {
      const target = donations.find((d) => d.id === donationId);
      if (!target) return;
      const cleanReason = String(reason || '').trim();
      if (!cleanReason) {
        showToast('Alasan pembatalan wajib diisi.', 'warning');
        return;
      }
      const now = new Date().toISOString().split('T')[0];
      setDonations((prev) =>
        prev.map((d) =>
          d.id === donationId
            ? {
                ...d,
                prdStatus: 'dibatalkan',
                status: 'Dibatalkan (Void)',
                voidReason: cleanReason,
                voidedAt: now,
                voidedBy: staffSession.user?.nama || 'Tim Keuangan & Fundraising',
              }
            : d
        )
      );
      logAuditEvent(
        'VOID_DONASI_RESMI',
        target.kuitansiNo,
        { status: target.status, prdStatus: target.prdStatus || 'diinput' },
        { prdStatus: 'dibatalkan', voidReason: cleanReason, voidedAt: now },
        staffSession.user?.nama || 'Tim Keuangan'
      );
      showToast(`Dokumen ${target.kuitansiNo} dibatalkan (void) & tercatat di Audit Log.`, 'warning');
    },
    [donations, logAuditEvent, showToast, staffSession.user]
  );

  /**
   * PRD FR-21: Jejak cetak dokumen (nomor, versi, siapa, kapan)
   */
  const recordDocumentPrint = useCallback(
    ({ docType, docId, docNo }) => {
      const timestamp = new Date().toLocaleString('id-ID');
      const actor = staffSession.user?.nama || 'Staf GNOTA';
      if (docType === 'UTK' || docType === 'KUITANSI') {
        setDonations((prev) =>
          prev.map((d) => {
            if (d.id !== docId) return d;
            const prevLogs = d.printLogs || [];
            const version = `v${prevLogs.length + 1}`;
            return {
              ...d,
              printLogs: [{ docType, docNo, version, actor, timestamp }, ...prevLogs],
            };
          })
        );
      }
      logAuditEvent(
        `PRINT_${docType}`,
        docNo,
        null,
        { docType, actor, timestamp },
        actor
      );
    },
    [logAuditEvent, staffSession.user]
  );

  /**
   * PORTAL PUBLIK -> ADMIN: Donatur mengisi form donasi online, otomatis masuk Master OTA,
   * Ledger Donasi (Menunggu Verifikasi Keuangan), & langsung dibuatkan Surat UTK + Kuitansi.
   */
  const submitPublicDonation = useCallback(
    ({
      nama,
      isAnonim = false,
      kategori = 'INDIVIDU',
      email,
      telepon,
      kota,
      alamat,
      pic,
      tier = 'SD',
      bucket = 'RESTRICTED_AID',
      grossNominal = 250000,
      metode = 'QRIS GNOTA',
      buktiTransferRef,
      keterangan,
    }) => {
      const displayNama = isAnonim ? 'Hamba Allah (Anonim)' : String(nama || 'Donatur GNOTA').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const existingDonor = donors.find(
        (d) =>
          (cleanEmail && d.email?.toLowerCase() === cleanEmail) ||
          (!isAnonim && d.nama.toLowerCase() === displayNama.toLowerCase())
      );

      const donorSeq = String(donors.length + 1).padStart(3, '0');
      const donorPrefix = kategori === 'PAYROLL_UMBRELLA' ? 'OTA-PAY' : kategori === 'CSR_LANGSUNG' ? 'OTA-CSR' : 'OTA-IND';
      const donorCanonicalId = existingDonor ? existingDonor.canonicalId : `${donorPrefix}-${donorSeq}`;
      const kodeAlokasi = existingDonor ? existingDonor.kodeAlokasi : `WEB26${donorSeq}`;
      const gross = Math.max(0, Number(grossNominal) || 0);

      const donorRecord = existingDonor
        ? {
            ...existingDonor,
            telepon: telepon || existingDonor.telepon,
            kota: kota || existingDonor.kota,
            alamat: alamat || existingDonor.alamat,
            totalKomitmen: (existingDonor.totalKomitmen || 0) + gross,
          }
        : {
            canonicalId: donorCanonicalId,
            nama: displayNama,
            kategori,
            pic: String(pic || displayNama).trim(),
            email: String(email || 'donatur@gn-ota.or.id').trim(),
            telepon: String(telepon || '-').trim(),
            alamat: String(alamat || kota || 'Indonesia').trim(),
            kota: String(kota || 'Indonesia').trim(),
            kodeAlokasi,
            totalKomitmen: gross,
          };

      setDonors((prev) =>
        existingDonor
          ? prev.map((d) => (d.canonicalId === donorCanonicalId ? donorRecord : d))
          : [donorRecord, ...prev]
      );

      const split = calculateDonationSplit(gross, tier, bucket, tahunAjaran);
      const seqNum = donations.length + 1;
      const utkSeq = 607 + seqNum;
      const kwSeq = 24600 + seqNum;
      const today = new Date().toISOString().split('T')[0];

      const donationRecord = {
        id: `TRX-2026-${String(seqNum).padStart(3, '0')}`,
        utkNo: `${utkSeq}/PP/YLGN-OTA/VII/2026`,
        kuitansiNo: `${kwSeq}/BDH/PP/VII/2026`,
        donorCanonicalId,
        donorNama: displayNama,
        kodeAlokasi,
        tahunAjaran,
        tahap,
        tanggal: today,
        tier,
        bucket,
        grossNominal: gross,
        unitCount: split.unitCount,
        netAid: split.netAid,
        opsFee: split.opsFee,
        sisaOps: split.sisaOps,
        verifikasiKeuangan: 'Menunggu Verifikasi Keuangan',
        verifikatorKeuangan: 'Antrean Verifikasi Keuangan',
        tglVerifikasiKeuangan: null,
        buktiTransferRef:
          String(buktiTransferRef || '').trim() ||
          `${String(metode).replace(/\s+/g, '-').toUpperCase()}-${Date.now().toString().slice(-6)}`,
        keterangan:
          String(keterangan || '').trim() ||
          `Donasi Online (${metode}) Program ${tier} ${tahunAjaran}`,
        status: 'Menunggu Verifikasi Keuangan',
      };

      setDonations((prev) => [donationRecord, ...prev]);

      logAuditEvent(
        'PORTAL_DONATION_SUBMITTED',
        donationRecord.kuitansiNo,
        null,
        {
          donorNama: displayNama,
          kodeAlokasi,
          grossNominal: gross,
          tier,
          bucket,
          verifikasiKeuangan: donationRecord.verifikasiKeuangan,
        },
        'Portal Donatur Publik'
      );

      showToast(
        `Donasi ${donationRecord.kuitansiNo} masuk ke Dashboard Staf! Surat UTK & Kuitansi siap dicetak/diunduh.`,
        'success'
      );

      return { donationRecord, donorRecord };
    },
    [donors, donations.length, tahunAjaran, tahap, logAuditEvent, showToast]
  );

  /**
   * STEP 3: Commit Form A & A-1 Sekolah & Siswa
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
        diffSummary?.after || { statusFormA: schoolRecord.statusFormA, studentCount: studentRows.length },
        'Tim Pusat Data'
      );
      showToast(
        `Formulir A & A-1 ${schoolRecord.nama} (${studentRows.length} siswa) berhasil disimpan & dikunci.`,
        'success'
      );
    },
    [logAuditEvent, showToast]
  );

  /**
   * STEP 4: Alokasi 2 Lapis (Lapis 1 Kuota per OTA/Sekolah/Kelas + Lapis 2 Siswa Form A-1)
   */
  const commitStudentAllocation = useCallback(
    ({
      allocationId,
      donationId,
      kodeAlokasi,
      donorCanonicalId,
      donorNama,
      schoolNpsn,
      tier,
      studentIds,
      classBreakdown = {},
      status = 'draf',
    }) => {
      const idSet = new Set(studentIds);
      const sch = schools.find((s) => s.npsn === schoolNpsn);
      const targetDonor = donors.find((d) => d.canonicalId === donorCanonicalId);

      setStudents((prev) =>
        prev.map((st) => {
          if (idSet.has(st.id)) {
            return { ...st, allocatedCode: kodeAlokasi, allocatedDonorId: donorCanonicalId };
          }
          // Lepaskan siswa di sekolah yang sama bila sebelumnya terikat kode ini namun dihapus dari pilihan sebelum terkunci
          if (
            st.schoolNpsn === schoolNpsn &&
            st.tahunAjaran === tahunAjaran &&
            st.allocatedCode === kodeAlokasi &&
            !idSet.has(st.id)
          ) {
            return { ...st, allocatedCode: null, allocatedDonorId: null };
          }
          return st;
        })
      );

      setAllocations((prev) => {
        const nextRec = {
          id: allocationId || `ALC-${Date.now().toString().slice(-5)}`,
          kodeAlokasi,
          donationId,
          donorCanonicalId,
          donorNama: donorNama || targetDonor?.nama || kodeAlokasi,
          schoolNpsn,
          schoolNama: sch?.nama || schoolNpsn,
          tahunAjaran,
          tahap,
          tier: tier || sch?.jenjang || 'SD',
          studentCount: studentIds.length,
          classBreakdown,
          studentIds,
          status,
          updatedAt: new Date().toISOString().split('T')[0],
        };
        const exists = prev.some(
          (a) => a.id === nextRec.id || (a.kodeAlokasi === kodeAlokasi && a.schoolNpsn === schoolNpsn && a.tahunAjaran === tahunAjaran)
        );
        if (exists) {
          return prev.map((a) =>
            a.id === nextRec.id || (a.kodeAlokasi === kodeAlokasi && a.schoolNpsn === schoolNpsn && a.tahunAjaran === tahunAjaran)
              ? { ...a, ...nextRec }
              : a
          );
        }
        return [nextRec, ...prev];
      });

      // Sinkronkan status donasi (diinput / sebagian teralokasi / teralokasi)
      if (donationId) {
        setDonations((prev) =>
          prev.map((d) => {
            if (d.id !== donationId || d.prdStatus === 'dibatalkan') return d;
            const totalAllocatedForDon = studentIds.length;
            const nextPrdStatus =
              totalAllocatedForDon >= (d.unitCount || 0) && d.unitCount > 0
                ? 'teralokasi'
                : totalAllocatedForDon > 0
                  ? 'sebagian teralokasi'
                  : 'diinput';
            return { ...d, prdStatus: nextPrdStatus };
          })
        );
      }

      logAuditEvent(
        'ALLOCATE_ANAK_ASUH_OTA',
        `${kodeAlokasi} -> ${sch?.nama || schoolNpsn}`,
        null,
        { kodeAlokasi, schoolNpsn, allocatedStudents: studentIds.length, status, classBreakdown },
        staffSession.user?.nama || 'Tim Pusat Data & Program'
      );
      showToast(
        `${studentIds.length} anak asuh di ${sch?.nama || schoolNpsn} berhasil dialokasikan (${status}).`,
        'success'
      );
    },
    [schools, donors, tahunAjaran, tahap, logAuditEvent, showToast, staffSession.user]
  );

  /**
   * PRD FR-17: Revisi atau pembatalan alokasi sebelum Memo disetujui (terkunci)
   */
  const cancelAllocation = useCallback(
    ({ allocationId, kodeAlokasi, schoolNpsn }) => {
      const target = allocations.find(
        (a) => a.id === allocationId || (a.kodeAlokasi === kodeAlokasi && a.schoolNpsn === schoolNpsn)
      );
      if (target && (target.status === 'memo disetujui (terkunci)' || target.status === 'E2 dikirim' || target.status === 'selesai')) {
        showToast('Alokasi sudah terkunci oleh Memo yang disetujui dan tidak dapat dibatalkan.', 'warning');
        return;
      }
      setStudents((prev) =>
        prev.map((st) =>
          st.schoolNpsn === schoolNpsn && st.tahunAjaran === tahunAjaran && st.allocatedCode === kodeAlokasi
            ? { ...st, allocatedCode: null, allocatedDonorId: null }
            : st
        )
      );
      setAllocations((prev) =>
        prev.filter((a) => !(a.kodeAlokasi === kodeAlokasi && a.schoolNpsn === schoolNpsn && a.tahunAjaran === tahunAjaran))
      );
      logAuditEvent(
        'CANCEL_ALLOCATION',
        `${kodeAlokasi} -> ${schoolNpsn}`,
        { allocatedStudents: target?.studentCount || 0 },
        { status: 'dibatalkan' },
        staffSession.user?.nama || 'Tim Program'
      );
      showToast(`Alokasi ${kodeAlokasi} pada sekolah terkait dibatalkan; siswa kembali berstatus bebas.`, 'info');
    },
    [allocations, tahunAjaran, logAuditEvent, showToast, staffSession.user]
  );

  /**
   * PRD FR-25: Pengecualian blokir sekolah Form E-2 oleh peran berwenang
   */
  const overrideSchoolBlacklist = useCallback(
    ({ schoolNpsn, reason }) => {
      const cleanReason = String(reason || '').trim();
      if (!cleanReason) {
        showToast('Alasan pengecualian blokir wajib diisi.', 'warning');
        return;
      }
      const target = schools.find((s) => s.npsn === schoolNpsn);
      setSchools((prev) =>
        prev.map((s) =>
          s.npsn === schoolNpsn
            ? {
                ...s,
                isBlacklisted: false,
                statusFormA: 'Terverifikasi (Pengecualian)',
                blacklistReason: null,
                blacklistOverrideReason: cleanReason,
                blacklistOverrideBy: staffSession.user?.nama || 'Penyetuju Memo',
              }
            : s
        )
      );
      logAuditEvent(
        'OVERRIDE_SCHOOL_BLACKLIST_E2',
        `${target?.nama || schoolNpsn} (${schoolNpsn})`,
        { isBlacklisted: true, reason: target?.blacklistReason },
        { isBlacklisted: false, overrideReason: cleanReason },
        staffSession.user?.nama || 'Penyetuju Memo'
      );
      showToast(`Blokir Form E-2 untuk ${target?.nama || schoolNpsn} dibuka dengan pengecualian tercatat.`, 'success');
    },
    [schools, logAuditEvent, showToast, staffSession.user]
  );

  /**
   * PRD FR-28: Catat pengiriman Surat LIAA (PDF, Email, WhatsApp)
   */
  const recordLiaaDelivery = useCallback(
    ({ liaaId, channel, recipient }) => {
      const now = new Date().toLocaleString('id-ID');
      const actor = staffSession.user?.nama || 'Tim Fundraising';
      setLiaaList((prev) =>
        prev.map((l) =>
          l.id === liaaId
            ? {
                ...l,
                status: 'Terkirim ke OTA',
                deliveryLogs: [{ channel, recipient, sentAt: now, actor }, ...(l.deliveryLogs || [])],
              }
            : l
        )
      );
      logAuditEvent('SEND_LIAA_TO_OTA', liaaId, null, { channel, recipient, sentAt: now }, actor);
      showToast(`Pengiriman LIAA via ${channel} ke ${recipient} berhasil dicatat.`, 'success');
    },
    [logAuditEvent, showToast, staffSession.user]
  );

  /**
   * STEP 5 & 6: Commit Memo Ketua, FPD Keuangan & Auto-Generate Form E-2 Monitoring
   */
  const commitMemoKetua = useCallback(
    ({ mode, memoRecord, diffSummary }) => {
      setMemos((prev) => {
        const exists = prev.some((m) => m.id === memoRecord.id);
        if (exists) {
          return prev.map((m) => (m.id === memoRecord.id ? memoRecord : m));
        }
        return [memoRecord, ...prev];
      });

      // Atomic sync: tandai anak asuh di sekolah tersebut (prioritaskan studentIds yang dipilih saat alokasi)
      setStudents((prev) => {
        const explicitIds = new Set(memoRecord.studentIds || []);
        let remaining = memoRecord.studentCount;
        return prev.map((st) => {
          if (explicitIds.size > 0 && explicitIds.has(st.id)) {
            remaining = Math.max(0, remaining - 1);
            return { ...st, allocatedCode: memoRecord.kodeAlokasi };
          }
          if (
            explicitIds.size === 0 &&
            st.schoolNpsn === memoRecord.schoolNpsn &&
            st.statusSiswa !== 'Lulus' &&
            (!st.allocatedCode || st.allocatedCode === memoRecord.kodeAlokasi) &&
            remaining > 0
          ) {
            remaining -= 1;
            return { ...st, allocatedCode: memoRecord.kodeAlokasi };
          }
          return st;
        });
      });

      // Ketika Memo disetujui (Siap Cair / Terealisasi), kunci alokasi & buat record Monitoring Form E-2 untuk sekolah
      if (memoRecord.status === 'Siap Cair' || memoRecord.status === 'Terealisasi') {
        setAllocations((prev) =>
          prev.map((a) =>
            a.kodeAlokasi === memoRecord.kodeAlokasi && a.schoolNpsn === memoRecord.schoolNpsn
              ? {
                  ...a,
                  status: memoRecord.status === 'Terealisasi' ? 'E2 dikirim' : 'memo disetujui (terkunci)',
                  memoNo: memoRecord.memoNo,
                }
              : a
          )
        );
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
              disbursedAt: memoRecord.disbursedAt || new Date().toISOString().split('T')[0],
              daysElapsed: 0,
              totalStudents: memoRecord.studentCount,
              receivedCount: memoRecord.studentCount,
              returnedCount: 0,
              returnedAmount: 0,
              signedE2Pdf: null,
              fotoDokumentasi: null,
              buktiPembelian: null,
              tglKembaliE2: null,
              isReturned: false,
              status: 'SLA Peringatan',
              catatanLpj: 'Form E-2 siap dicetak & dikirim ke sekolah untuk ditandatangani.',
            },
            ...prev,
          ];
        });
      }

      logAuditEvent(
        mode === 'edit' ? 'UPDATE_MEMO_FPD' : 'CREATE_MEMO_FPD',
        memoRecord.memoNo,
        diffSummary?.before || null,
        diffSummary?.after || {
          status: memoRecord.status,
          fpdStatus: memoRecord.fpdStatus,
          netAidAmount: memoRecord.netAidAmount,
          studentCount: memoRecord.studentCount,
        },
        'Pengurus & Keuangan GNOTA'
      );
      showToast(`Memo ${memoRecord.memoNo} & FPD (${memoRecord.status}) tersimpan.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  /**
   * STEP 7: Commit Form E-2 + LPJ Foto/Bukti Beli + Cascade Blacklist jika Tidak Kembali!
   */
  const commitFormE2 = useCallback(
    ({ e2Record, diffSummary }) => {
      setFormE2List((prev) => prev.map((item) => (item.id === e2Record.id ? e2Record : item)));

      const isBlacklistStatus = e2Record.status === 'Tidak Kembali (Blokir)';

      // Update status sekolah otomatis (Blokir jika Form E-2 tidak dikembalikan)
      setSchools((prev) =>
        prev.map((sch) => {
          if (sch.npsn !== e2Record.schoolNpsn) return sch;
          if (isBlacklistStatus) {
            return {
              ...sch,
              isBlacklisted: true,
              statusFormA: 'Diblokir E-2',
              blacklistReason: `Form E-2 (${e2Record.id} / ${e2Record.memoNo}) tidak dikembalikan sekolah.`,
              blacklistedAt: new Date().toISOString().split('T')[0],
            };
          }
          if (e2Record.status === 'Terverifikasi' && sch.isBlacklisted) {
            return {
              ...sch,
              isBlacklisted: false,
              statusFormA: 'Terverifikasi',
              blacklistReason: null,
              blacklistedAt: null,
            };
          }
          return sch;
        })
      );

      // Update status penerima E-2 di baris siswa
      if (isBlacklistStatus) {
        setStudents((prev) =>
          prev.map((st) =>
            st.schoolNpsn === e2Record.schoolNpsn && st.tahunAjaran === tahunAjaran
              ? { ...st, e2Status: 'Tidak Kembali' }
              : st
          )
        );
      }

      // Sinkronkan ke Surat LIAA (Stage 5)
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
        isBlacklistStatus ? 'BLACKLIST_SCHOOL_E2_NOT_RETURNED' : 'VERIFY_UPDATE_FORM_E2',
        `${e2Record.id} (${e2Record.schoolNama})`,
        diffSummary?.before || null,
        diffSummary?.after || {
          status: e2Record.status,
          isReturned: e2Record.isReturned,
          receivedCount: e2Record.receivedCount,
          returnedCount: e2Record.returnedCount,
        },
        'Tim Pusat Data GNOTA'
      );
      showToast(
        isBlacklistStatus
          ? `PERINGATAN: ${e2Record.schoolNama} ditandai Form E-2 Tidak Kembali & DIBLOKIR untuk penyaluran tahun depan.`
          : `LPJ Form E-2 ${e2Record.schoolNama} diperbarui & disinkronkan ke LIAA.`,
        isBlacklistStatus ? 'warning' : 'success'
      );
    },
    [logAuditEvent, showToast, tahunAjaran]
  );

  /**
   * STEP 8: Commit Generator Surat LIAA & Detil Anak Asuh
   */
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
        diffSummary?.after || { status: liaaRecord.status, generatedAt: liaaRecord.generatedAt },
        'Tim Fundraising & Program'
      );
      showToast(`Surat LIAA ${liaaRecord.liaaNo} berhasil diterbitkan & dikunci.`, 'success');
    },
    [logAuditEvent, showToast]
  );

  /**
   * STEP 9: Generate & Publish Tabel History Penyaluran per Tahun Ajaran
   */
  const generateYearlyHistory = useCallback(
    ({ targetTa, publishToWeb = true }) => {
      const taStudents = students.filter((st) => st.tahunAjaran === targetTa);
      const schoolMap = Object.fromEntries(schools.map((s) => [s.npsn, s]));
      const activeSchoolSet = new Set(taStudents.map((st) => st.schoolNpsn));
      const provSet = new Set(Array.from(activeSchoolSet).map((npsn) => schoolMap[npsn]?.provinsi).filter(Boolean));

      let siswaSD = 0;
      let siswaSMP = 0;
      let siswaSMA = 0;
      taStudents.forEach((st) => {
        const jen = schoolMap[st.schoolNpsn]?.jenjang || 'SD';
        if (jen === 'SD') siswaSD += 1;
        else if (jen === 'SMP') siswaSMP += 1;
        else siswaSMA += 1;
      });

      const taMemos = memos.filter((m) => m.status === 'Terealisasi');
      const totalNetAid = taMemos.reduce((s, m) => s + (m.netAidAmount || 0), 0);
      const totalOpsFee = taMemos.reduce((s, m) => s + (m.opsFeeAmount || 0), 0);
      const totalDana = totalNetAid + totalOpsFee;
      const verifiedE2 = formE2List.filter((e) => e.status === 'Terverifikasi').length;
      const closureE2Pct =
        formE2List.length > 0 ? Number(((verifiedE2 / formE2List.length) * 100).toFixed(1)) : 100;

      const today = new Date().toISOString().split('T')[0];
      const historyRecord = {
        id: `HIS-${targetTa.replace(/\D+/g, '').slice(0, 4)}`,
        tahunAjaran: targetTa,
        totalProvinsi: Math.max(provSet.size, 1),
        totalSekolah: Math.max(activeSchoolSet.size, schools.length),
        siswaSD,
        siswaSMP,
        siswaSMA,
        totalSiswa: taStudents.length,
        totalNetAid,
        totalOpsFee,
        totalDana,
        closureE2Pct,
        generatedBy: staffSession.user?.nama || 'Tim Pusat Data GNOTA',
        generatedAt: today,
        lockedAt: today,
        isLocked: true,
        publishedToWeb: publishToWeb,
      };

      setDistributionHistory((prev) => {
        const exists = prev.some((h) => h.tahunAjaran === targetTa);
        if (exists) return prev.map((h) => (h.tahunAjaran === targetTa ? historyRecord : h));
        return [historyRecord, ...prev];
      });

      logAuditEvent(
        'GENERATE_YEARLY_HISTORY',
        targetTa,
        null,
        {
          totalSiswa: historyRecord.totalSiswa,
          totalDana: historyRecord.totalDana,
          publishedToWeb: historyRecord.publishedToWeb,
        },
        'Tim Pusat Data'
      );
      showToast(`Tabel History Penyaluran ${targetTa} berhasil di-generate & ${publishToWeb ? 'ditampilkan di Portal Web' : 'disimpan internal'}.`, 'success');
    },
    [students, schools, memos, formE2List, logAuditEvent, showToast]
  );

  const toggleHistoryPublish = useCallback(
    (historyId) => {
      setDistributionHistory((prev) =>
        prev.map((h) => (h.id === historyId ? { ...h, publishedToWeb: !h.publishedToWeb } : h))
      );
      showToast('Status publikasi History di Portal Web diperbarui.', 'info');
    },
    [showToast]
  );

  /**
   * STEP 10: Proses Naik Kelas Bulan Juni + Simpan Snapshot untuk Rollback (PRD FR-33)
   */
  const runJuneGradePromotion = useCallback(
    ({ fromTa, toTa }) => {
      const schoolMap = Object.fromEntries(schools.map((s) => [s.npsn, s]));
      const previousStudentsSnapshot = students.map((st) => ({ ...st }));
      let promotedCount = 0;
      let graduatedCount = 0;
      let skippedBlacklistCount = 0;

      const nextStudents = students.map((st) => {
        if (st.tahunAjaran !== fromTa) return st;
        const sch = schoolMap[st.schoolNpsn];
        const tier = sch?.jenjang || 'SD';
        const isBlacklisted = Boolean(sch?.isBlacklisted);
        const sim = computeJunePromotionPreview(st, tier, toTa, isBlacklisted);

        if (sim.outcome === 'SUDAH_LULUS') return st;
        if (sim.outcome === 'LULUS') {
          graduatedCount += 1;
          return {
            ...st,
            kelas: sim.nextKelas,
            usia: sim.nextUsia,
            statusSiswa: 'Lulus',
            allocatedCode: null,
            allocatedDonorId: null,
          };
        }

        if (isBlacklisted) {
          skippedBlacklistCount += 1;
        } else {
          promotedCount += 1;
        }

        return {
          ...st,
          tahunAjaran: toTa,
          kelas: sim.nextKelas,
          usia: sim.nextUsia,
          statusSiswa: 'Aktif',
          allocatedCode: null, // Otomatis BEBAS / siap dibantu tahun berikutnya!
          allocatedDonorId: null,
          e2Status: isBlacklisted ? 'Tidak Kembali' : 'Menunggu',
        };
      });

      const batchId = `PROMO-${Date.now().toString().slice(-6)}`;
      setStudents(nextStudents);
      setAvailableYears((prev) => (prev.includes(toTa) ? prev : [toTa, ...prev]));
      setClassPromotions((prev) => [
        {
          id: batchId,
          fromTa,
          toTa,
          executedAt: new Date().toLocaleString('id-ID'),
          executedBy: staffSession.user?.nama || 'Tim Pusat Data GNOTA',
          promotedCount,
          graduatedCount,
          skippedBlacklistCount,
          status: 'Selesai',
          snapshotStudents: previousStudentsSnapshot,
        },
        ...prev,
      ]);

      logAuditEvent(
        'PROSES_NAIK_KELAS_JUNI',
        `${fromTa} -> ${toTa} (${batchId})`,
        { activeTa: fromTa },
        { batchId, toTa, promotedCount, graduatedCount, skippedBlacklistCount },
        staffSession.user?.nama || 'Tim Pusat Data GNOTA'
      );

      showToast(
        `Naik Kelas Juni selesai: ${promotedCount} siswa naik kelas & bebas alokasi ke ${toTa}, ${graduatedCount} siswa lulus.`,
        'success'
      );
      return batchId;
    },
    [schools, students, logAuditEvent, showToast, staffSession.user]
  );

  const rollbackJunePromotion = useCallback(
    (batchId) => {
      const targetBatch = classPromotions.find((b) => b.id === batchId);
      if (!targetBatch || targetBatch.status === 'Dibatalkan') return;
      setStudents(targetBatch.snapshotStudents);
      setClassPromotions((prev) =>
        prev.map((b) =>
          b.id === batchId
            ? {
                ...b,
                status: 'Dibatalkan',
                rolledBackAt: new Date().toLocaleString('id-ID'),
                rolledBackBy: staffSession.user?.nama || 'Tim Pusat Data GNOTA',
              }
            : b
        )
      );
      logAuditEvent(
        'ROLLBACK_NAIK_KELAS_JUNI',
        batchId,
        { toTa: targetBatch.toTa, promotedCount: targetBatch.promotedCount },
        { restoredTa: targetBatch.fromTa, status: 'Dibatalkan' },
        staffSession.user?.nama || 'Tim Pusat Data GNOTA'
      );
      showToast(`Batch Naik Kelas ${batchId} berhasil dibatalkan (rollback) & data siswa dipulihkan.`, 'warning');
    },
    [classPromotions, logAuditEvent, showToast, staffSession.user]
  );

  return (
    <AppContext.Provider
      value={{
        currentView,
        dashboardTab,
        urlVerifyCode,
        setUrlVerifyCode,
        navigateTo,
        buildPageUrl,
        copyToClipboard,
        toast,
        showToast,
        featureFlags,
        toggleFeatureFlag,
        staffSession,
        can,
        switchStaffRole,
        logoutStaff,
        loginStaff,
        verify2faStaff,
        tahunAjaran,
        setTahunAjaran,
        availableYears,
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
        allocations,
        setAllocations,
        memos,
        setMemos,
        formE2List,
        setFormE2List,
        liaaList,
        setLiaaList,
        distributionHistory,
        generateYearlyHistory,
        toggleHistoryPublish,
        classPromotions,
        rollbackJunePromotion,
        auditLogs,
        logAuditEvent,
        commitMasterOta,
        commitDonasiUtk,
        voidDonation,
        recordDocumentPrint,
        submitPublicDonation,
        verifyDonationKeuangan,
        commitFormA1,
        commitStudentAllocation,
        cancelAllocation,
        overrideSchoolBlacklist,
        commitMemoKetua,
        commitFormE2,
        commitSuratLiaa,
        recordLiaaDelivery,
        runJuneGradePromotion,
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
