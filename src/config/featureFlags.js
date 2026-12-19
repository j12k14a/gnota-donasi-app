/**
 * Konfigurasi Global Feature Flags & Peran RBAC (Sesuai PRD v0.3)
 * Memungkinkan fitur yang masih menunggu keputusan client (Bagian 5.2 & 14)
 * diaktifkan atau dimatikan secara global di seluruh UI tanpa mengubah komponen.
 */

export const DEFAULT_FEATURE_FLAGS = {
  // PRD 5.2 & 14: Pencatatan Zakat & Donasi Umum pada kuitansi, dashboard, dan kalkulator
  enableZakatAndGeneral: true,
  // PRD 5.2 & 14 (FR-38): Simulasi form donasi online di Portal Publik (non-MVP payment gateway)
  enableOnlineDonationPreview: true,
  // Batas waktu pengembalian Form E-2 (hari kalender)
  e2SlaDaysLimit: 30,
};

export const STAFF_ROLES = [
  {
    id: 'SUPER_ADMIN',
    label: 'Super Admin',
    short: 'Admin',
    desc: 'Akses penuh seluruh modul, pengaturan tarif, feature flag, RBAC, dan log audit.',
  },
  {
    id: 'FUNDRAISING',
    label: 'Tim Fundraising',
    short: 'Fundraising',
    desc: 'Input & kelola Master OTA, Donasi/UTK/Kuitansi, dan penerbitan Surat LIAA ke OTA.',
  },
  {
    id: 'KEUANGAN',
    label: 'Tim Keuangan',
    short: 'Keuangan',
    desc: 'Verifikasi mutasi dana masuk, penerimaan FPD, dan rekonsiliasi 5 Kantong Dana.',
  },
  {
    id: 'PUSAT_DATA',
    label: 'Tim Pusat Data',
    short: 'Pusat Data',
    desc: 'Input Form A & A-1, impor/ekspor Excel, monitoring Form E-2, History, dan Naik Kelas Juni.',
  },
  {
    id: 'PROGRAM',
    label: 'Tim Program',
    short: 'Program',
    desc: 'Alokasi 2 lapis anak asuh, cetak Form MKD, pemantauan penyaluran, dan penyusunan LIAA.',
  },
  {
    id: 'PENYETUJU_MEMO',
    label: 'Penyetuju Memo (Ketua)',
    short: 'Penyetuju',
    desc: 'Otorisasi Memorandum Ketua & FPD serta persetujuan pengecualian blokir sekolah.',
  },
];

export const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ['*'],
  FUNDRAISING: [
    'view:overview',
    'manage:ota',
    'manage:donasi',
    'print:utk',
    'manage:liaa',
    'view:sekolah',
    'view:history',
  ],
  KEUANGAN: [
    'view:overview',
    'verify:donasi',
    'void:donasi',
    'print:utk',
    'view:memo',
    'approve:fpd',
    'view:rekonsiliasi',
  ],
  PUSAT_DATA: [
    'view:overview',
    'manage:sekolah',
    'manage:wilayah',
    'manage:alokasi',
    'print:mkd',
    'manage:e2',
    'manage:history',
    'manage:naik-kelas',
  ],
  PROGRAM: [
    'view:overview',
    'view:ota',
    'manage:donasi',
    'view:sekolah',
    'manage:alokasi',
    'print:mkd',
    'manage:memo',
    'manage:e2',
    'manage:liaa',
  ],
  PENYETUJU_MEMO: [
    'view:overview',
    'approve:memo',
    'override:blacklist',
    'view:rekonsiliasi',
    'view:audit',
  ],
};

export function hasRolePermission(roleId, permission) {
  const perms = ROLE_PERMISSIONS[roleId] || [];
  if (perms.includes('*')) return true;
  return perms.includes(permission);
}
