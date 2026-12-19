/**
 * Layer Adapter REST API untuk Integrasi Backend Laravel
 * - Saat VITE_API_BASE_URL belum disetel, sistem berjalan dalam mode Mock Lokal.
 * - Saat VITE_API_BASE_URL disetel (misal: https://api.gnota.or.id/api/v1),
 *   frontend memanggil endpoint Laravel JSON dengan Bearer Token / Cookie Sanctum.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const isApiConfigured = () => Boolean(API_BASE_URL);

export async function apiRequest(path, { method = 'GET', body, token, headers = {} } = {}) {
  if (!API_BASE_URL) {
    return { mode: 'mock', ok: true, data: null };
  }

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(payload?.message || `API Error ${res.status}`);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  return { mode: 'api', ok: true, data: payload };
}

export const gnotaEndpoints = {
  auth: {
    login: '/auth/login',
    verify2fa: '/auth/2fa/verify',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  otas: {
    list: '/otas',
    create: '/otas',
    update: (id) => `/otas/${id}`,
    history: (id) => `/otas/${id}/history`,
  },
  donations: {
    list: '/donations',
    create: '/donations',
    verifyFinance: (id) => `/donations/${id}/verify`,
    void: (id) => `/donations/${id}/void`,
    printLog: (id) => `/donations/${id}/print-logs`,
  },
  schools: {
    list: '/schools',
    create: '/schools',
    update: (npsn) => `/schools/${npsn}`,
    importExcel: '/schools/import',
    exportExcel: '/schools/export',
    overrideBlacklist: (npsn) => `/schools/${npsn}/blacklist-override`,
  },
  allocations: {
    list: '/allocations',
    create: '/allocations',
    update: (id) => `/allocations/${id}`,
    cancel: (id) => `/allocations/${id}/cancel`,
  },
  memos: {
    list: '/memos',
    create: '/memos',
    approve: (id) => `/memos/${id}/approve`,
  },
  returns: {
    list: '/school-returns',
    update: (id) => `/school-returns/${id}`,
    uploadEvidence: (id) => `/school-returns/${id}/evidences`,
  },
  liaa: {
    list: '/liaa-reports',
    generate: '/liaa-reports',
    send: (id) => `/liaa-reports/${id}/send`,
  },
  histories: {
    list: '/assistance-histories',
    generate: '/assistance-histories/generate',
    togglePublish: (id) => `/assistance-histories/${id}/publish`,
  },
  promotions: {
    list: '/class-promotions',
    preview: '/class-promotions/preview',
    execute: '/class-promotions/execute',
    rollback: (id) => `/class-promotions/${id}/rollback`,
  },
  publicPortal: {
    summary: '/public/summary',
    histories: '/public/histories',
    verifyDocument: '/public/verify-document',
  },
  settings: {
    featureFlags: '/settings/feature-flags',
    auditLogs: '/audit-logs',
  },
};
