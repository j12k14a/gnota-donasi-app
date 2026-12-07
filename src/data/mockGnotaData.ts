export type EducationTier = 'SD' | 'SMP' | 'SMA';
export type FundBucket =
  | 'RESTRICTED_AID'
  | 'OPS_FEE'
  | 'ZAKAT'
  | 'DONASI_UMUM'
  | 'SISA_OPS';

export interface TariffConfig {
  tahunAjaran: string;
  locked: boolean;
  tiers: Record<
    EducationTier,
    { label: string; netAid: number; opsFee: number; grossUnit: number; minAge: number; maxAge: number }
  >;
}

export const TAHUN_AJARAN_CONFIG: TariffConfig[] = [
  {
    tahunAjaran: 'TA 2026/2027',
    locked: true,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19 },
    },
  },
  {
    tahunAjaran: 'TA 2025/2026',
    locked: true,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19 },
    },
  },
];

export const OFFICIAL_SIGNATORIES = {
  ketua: { name: 'Dra. Ratna Kusumawardhani, M.Si.', title: 'Ketua Pengurus Yayasan GNOTA' },
  bendahara: { name: 'Drs. Bambang Sutrisno, Ak., CA.', title: 'Bendahara Yayasan GNOTA' },
  sekretaris: { name: 'Hendra Wijaya, S.Sos.', title: 'Sekretaris Yayasan GNOTA' },
};

export const BUCKET_LABELS: Record<FundBucket, { label: string; short: string; desc: string }> = {
  RESTRICTED_AID: {
    label: 'Kantong 1: Dana Bantuan Anak Asuh (Restricted)',
    short: 'Bantuan AA',
    desc: 'Dana bersih penyaluran SD (225k), SMP (275k), dan SMA (425k).',
  },
  OPS_FEE: {
    label: 'Kantong 2: Biaya Operasional (n × Rp 25.000)',
    short: 'Operasional',
    desc: 'Alokasi tetap Rp 25.000 per unit anak asuh sesuai tarif Tahun Ajaran.',
  },
  ZAKAT: {
    label: 'Kantong 3: Zakat (Terisolasi, 0% Ops, Muslim Only)',
    short: 'Zakat',
    desc: 'Buku besar terpisah tanpa potongan operasional; khusus penerima Muslim.',
  },
  DONASI_UMUM: {
    label: 'Kantong 4: Donasi Umum (Unrestricted)',
    short: 'Donasi Umum',
    desc: 'Dana fleksibel untuk kebutuhan mendesak & daerah 3T.',
  },
  SISA_OPS: {
    label: 'Kantong 5: Sisa Dana ke Operasional',
    short: 'Sisa Dana Ops',
    desc: 'Pecahan sisa transfer di bawah 1 unit anak asuh.',
  },
};

export interface StudentRow {
  id: string;
  schoolNpsn: string;
  tahunAjaran: string;
  nisn: string;
  nama: string;
  gender: 'L' | 'P';
  kelas: string;
  usia: number;
  agama: 'Islam' | 'Kristen' | 'Katolik' | 'Hindu' | 'Buddha';
  pekerjaanOrtu: string;
  isAlm: boolean;
  hasPipPkh: boolean;
  allocatedCode?: string | null;
  e2Status?: 'Diterima' | 'Belum Diambil' | 'Menunggu';
}

export interface SchoolRecord {
  npsn: string;
  nama: string;
  jenjang: EducationTier;
  kabupaten: string;
  provinsi: string;
  kepalaSekolah: string;
  rekening: string;
  tahunAjaran: string;
  tahap: string;
  statusFormA: 'Terverifikasi' | 'Menunggu Review' | 'Draft';
  muslimOnlyEligible: boolean;
  submittedAt: string;
}

export const initialSchools: SchoolRecord[] = [
  {
    npsn: '20300412',
    nama: 'SDN 02 Karanganyar',
    jenjang: 'SD',
    kabupaten: 'Kab. Cilacap',
    provinsi: 'Jawa Tengah',
    kepalaSekolah: 'Supriyadi, S.Pd.',
    rekening: 'BRI 0106-01-004821-53-9',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: true,
    submittedAt: '2026-07-12',
  },
  {
    npsn: '20518823',
    nama: 'SMPN 3 Turen',
    jenjang: 'SMP',
    kabupaten: 'Kab. Malang',
    provinsi: 'Jawa Timur',
    kepalaSekolah: 'Dra. Endang Lestari',
    rekening: 'BNI 0248-1129-3301',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: false,
    submittedAt: '2026-07-15',
  },
  {
    npsn: '50304918',
    nama: 'SMAN 1 Soe (Daerah 3T)',
    jenjang: 'SMA',
    kabupaten: 'Kab. Timor Tengah Selatan',
    provinsi: 'Nusa Tenggara Timur',
    kepalaSekolah: 'Yohanes Benu, M.Pd.',
    rekening: 'Bank NTT 004-02-119402-1',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: false,
    submittedAt: '2026-07-18',
  },
  {
    npsn: '60710294',
    nama: 'MI Al-Huda Cianjur',
    jenjang: 'SD',
    kabupaten: 'Kab. Cianjur',
    provinsi: 'Jawa Barat',
    kepalaSekolah: 'H. Ahmad Fauzi, S.Ag.',
    rekening: 'BSI 7149-2031-88',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: true,
    submittedAt: '2026-07-20',
  },
];

export const initialStudents: StudentRow[] = [
  {
    id: 'AA-2601',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128810',
    nama: 'Siti Aminah',
    gender: 'P',
    kelas: 'Kelas 5',
    usia: 11,
    agama: 'Islam',
    pekerjaanOrtu: 'Buruh Tani',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2602',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128811',
    nama: 'Budi Santoso',
    gender: 'L',
    kelas: 'Kelas 4',
    usia: 10,
    agama: 'Islam',
    pekerjaanOrtu: 'Almarhum',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2603',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128812',
    nama: 'Dewi Lestari',
    gender: 'P',
    kelas: 'Kelas 6',
    usia: 12,
    agama: 'Islam',
    pekerjaanOrtu: 'Pedagang Asongan',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: null,
    e2Status: 'Menunggu',
  },
  {
    id: 'AA-2604',
    schoolNpsn: '20518823',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0081120045',
    nama: 'Rizky Pratama',
    gender: 'L',
    kelas: 'Kelas 7',
    usia: 17, // Age-to-grade outlier warning
    agama: 'Islam',
    pekerjaanOrtu: 'Almarhum',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'T1SL26',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2605',
    schoolNpsn: '20518823',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0081120046',
    nama: 'Putri Ayu Wulandari',
    gender: 'P',
    kelas: 'Kelas 8',
    usia: 14,
    agama: 'Kristen',
    pekerjaanOrtu: 'Buruh Pabrik',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'T1SL26',
    e2Status: 'Belum Diambil',
  },
  {
    id: 'AA-2606',
    schoolNpsn: '50304918',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0079912301',
    nama: 'Yulius Kase',
    gender: 'L',
    kelas: 'Kelas 11',
    usia: 17,
    agama: 'Protestan' as unknown as 'Kristen',
    pekerjaanOrtu: 'Petani Ladang',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    e2Status: 'Menunggu',
  },
  {
    id: 'AA-2607',
    schoolNpsn: '60710294',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0103349102',
    nama: 'Muhammad Farhan',
    gender: 'L',
    kelas: 'Kelas 3',
    usia: 9,
    agama: 'Islam',
    pekerjaanOrtu: 'Almarhum',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'ZKT26',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2608',
    schoolNpsn: '60710294',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0103349103',
    nama: 'Aisyah Nurhaliza',
    gender: 'P',
    kelas: 'Kelas 4',
    usia: 10,
    agama: 'Islam',
    pekerjaanOrtu: 'Penjahit Rumahan',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: null,
    e2Status: 'Menunggu',
  },
];

export interface DonorEmployeeRow {
  id: string;
  nama: string;
  subPool: 'REGULER' | 'RESIGN' | '10_UP';
  nominal: number;
  unitCount: number;
  tier: EducationTier;
}

export interface DonorMaster {
  canonicalId: string;
  nama: string;
  kategori: 'INDIVIDU' | 'CSR_LANGSUNG' | 'PAYROLL_UMBRELLA';
  pic: string;
  email: string;
  kodeAlokasi: string;
  totalKomitmen: number;
  employees?: DonorEmployeeRow[];
}

export const initialDonors: DonorMaster[] = [
  {
    canonicalId: 'OTA-PAY-001',
    nama: 'PT Astra Agro Lestari Tbk (Payroll Karyawan)',
    kategori: 'PAYROLL_UMBRELLA',
    pic: 'Ibu Ratih Pratiwi (HR-CSR)',
    email: 'csr.payroll@astra-agro.co.id',
    kodeAlokasi: 'GFSL26',
    totalKomitmen: 150000000,
    employees: [
      { id: 'EMP-01', nama: 'Karyawan Reguler (485 Staf)', subPool: 'REGULER', nominal: 145500000, unitCount: 485, tier: 'SMP' },
      { id: 'EMP-02', nama: 'Pool RESIGN (Ex-Karyawan)', subPool: 'RESIGN', nominal: 1500000, unitCount: 5, tier: 'SMP' },
      { id: 'EMP-03', nama: 'Pool 10 UP (Komitmen Eksekutif)', subPool: '10_UP', nominal: 3000000, unitCount: 10, tier: 'SMP' },
    ],
  },
  {
    canonicalId: 'OTA-CSR-002',
    nama: 'PT Bank Mandiri (Persero) Tbk',
    kategori: 'CSR_LANGSUNG',
    pic: 'Bapak Dimas Anggara',
    email: 'tjsl@bankmandiri.co.id',
    kodeAlokasi: 'T1SL26',
    totalKomitmen: 112500000,
  },
  {
    canonicalId: 'OTA-IND-003',
    nama: 'Hj. Siti Rahmawati (Program Zakat)',
    kategori: 'INDIVIDU',
    pic: 'Hj. Siti Rahmawati',
    email: 'siti.rahmawati@gmail.com',
    kodeAlokasi: 'ZKT26',
    totalKomitmen: 22500000,
  },
  {
    canonicalId: 'OTA-IND-004',
    nama: 'Ir. Hendra Wijaya',
    kategori: 'INDIVIDU',
    pic: 'Ir. Hendra Wijaya',
    email: 'hendra.w@indo.net.id',
    kodeAlokasi: 'UMM26',
    totalKomitmen: 15000000,
  },
];

export interface DonationRecord {
  id: string;
  utkNo: string;
  kuitansiNo: string;
  donorCanonicalId: string;
  donorNama: string;
  kodeAlokasi: string;
  tahunAjaran: string;
  tahap: string;
  tanggal: string;
  tier: EducationTier;
  bucket: FundBucket;
  grossNominal: number;
  unitCount: number;
  netAid: number;
  opsFee: number;
  sisaOps: number;
  status: 'Terverifikasi' | 'Menunggu Rekonsiliasi';
}

export const initialDonations: DonationRecord[] = [
  {
    id: 'TRX-2026-001',
    utkNo: 'UTK/2026/07/001',
    kuitansiNo: 'KWT/GNOTA/2026/001',
    donorCanonicalId: 'OTA-PAY-001',
    donorNama: 'PT Astra Agro Lestari Tbk (Payroll Karyawan)',
    kodeAlokasi: 'GFSL26',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    tanggal: '2026-07-08',
    tier: 'SMP',
    bucket: 'RESTRICTED_AID',
    grossNominal: 150000000,
    unitCount: 500,
    netAid: 137500000,
    opsFee: 12500000,
    sisaOps: 0,
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-002',
    utkNo: 'UTK/2026/07/002',
    kuitansiNo: 'KWT/GNOTA/2026/002',
    donorCanonicalId: 'OTA-CSR-002',
    donorNama: 'PT Bank Mandiri (Persero) Tbk',
    kodeAlokasi: 'T1SL26',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    tanggal: '2026-07-10',
    tier: 'SMA',
    bucket: 'RESTRICTED_AID',
    grossNominal: 112600000,
    unitCount: 250,
    netAid: 106250000,
    opsFee: 6250000,
    sisaOps: 100000, // fractional remainder < 1 unit -> Kantong 5
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-003',
    utkNo: 'UTK/2026/07/003',
    kuitansiNo: 'KWT/GNOTA/2026/003',
    donorCanonicalId: 'OTA-IND-003',
    donorNama: 'Hj. Siti Rahmawati (Program Zakat)',
    kodeAlokasi: 'ZKT26',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    tanggal: '2026-07-14',
    tier: 'SD',
    bucket: 'ZAKAT',
    grossNominal: 22500000,
    unitCount: 100,
    netAid: 22500000, // 0% Ops deduction
    opsFee: 0,
    sisaOps: 0,
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-004',
    utkNo: 'UTK/2026/07/004',
    kuitansiNo: 'KWT/GNOTA/2026/004',
    donorCanonicalId: 'OTA-IND-004',
    donorNama: 'Ir. Hendra Wijaya',
    kodeAlokasi: 'UMM26',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    tanggal: '2026-07-16',
    tier: 'SD',
    bucket: 'DONASI_UMUM',
    grossNominal: 15000000,
    unitCount: 60,
    netAid: 13500000,
    opsFee: 1500000,
    sisaOps: 0,
    status: 'Terverifikasi',
  },
];

export interface MemoKetuaRecord {
  id: string;
  memoNo: string;
  kodeAlokasi: string;
  donorCategory: 'PAYROLL_UMBRELLA' | 'CSR_LANGSUNG' | 'INDIVIDU';
  donorNama: string;
  schoolNpsn: string;
  schoolNama: string;
  tier: EducationTier;
  bucket: FundBucket;
  studentCount: number;
  netAidAmount: number;
  opsFeeAmount: number;
  signatories: {
    ketua: string;
    bendahara: string;
    sekretaris: string;
  };
  signedPdfName: string | null;
  status: 'Draft' | 'Menunggu TTD & Scan' | 'Siap Cair' | 'Terealisasi';
  bankRef?: string;
  disbursedAt?: string;
}

export const initialMemos: MemoKetuaRecord[] = [
  {
    id: 'MM-014',
    memoNo: 'MEMO/GNOTA/2026/014',
    kodeAlokasi: 'GFSL26',
    donorCategory: 'PAYROLL_UMBRELLA',
    donorNama: 'PT Astra Agro Lestari Tbk (Payroll Karyawan)',
    schoolNpsn: '20300412',
    schoolNama: 'SDN 02 Karanganyar',
    tier: 'SD',
    bucket: 'RESTRICTED_AID',
    studentCount: 40,
    netAidAmount: 9000000,
    opsFeeAmount: 1000000,
    signatories: {
      ketua: OFFICIAL_SIGNATORIES.ketua.name,
      bendahara: OFFICIAL_SIGNATORIES.bendahara.name,
      sekretaris: OFFICIAL_SIGNATORIES.sekretaris.name,
    },
    signedPdfName: 'MEMO_014_SIGNED_ALL_3.pdf',
    status: 'Terealisasi',
    bankRef: 'TRF-MANDIRI-20260722-8841',
    disbursedAt: '2026-07-22',
  },
  {
    id: 'MM-015',
    memoNo: 'MEMO/GNOTA/2026/015',
    kodeAlokasi: 'T1SL26',
    donorCategory: 'CSR_LANGSUNG',
    donorNama: 'PT Bank Mandiri (Persero) Tbk',
    schoolNpsn: '20518823',
    schoolNama: 'SMPN 3 Turen',
    tier: 'SMP',
    bucket: 'RESTRICTED_AID',
    studentCount: 65,
    netAidAmount: 17875000,
    opsFeeAmount: 1625000,
    signatories: {
      ketua: OFFICIAL_SIGNATORIES.ketua.name,
      bendahara: OFFICIAL_SIGNATORIES.bendahara.name,
      sekretaris: OFFICIAL_SIGNATORIES.sekretaris.name,
    },
    signedPdfName: 'MEMO_015_SIGNED.pdf',
    status: 'Terealisasi',
    bankRef: 'TRF-MANDIRI-20260725-9012',
    disbursedAt: '2026-07-25',
  },
  {
    id: 'MM-016',
    memoNo: 'MEMO/GNOTA/2026/016',
    kodeAlokasi: 'ZKT26',
    donorCategory: 'INDIVIDU',
    donorNama: 'Hj. Siti Rahmawati (Program Zakat)',
    schoolNpsn: '60710294',
    schoolNama: 'MI Al-Huda Cianjur',
    tier: 'SD',
    bucket: 'ZAKAT',
    studentCount: 38,
    netAidAmount: 8550000,
    opsFeeAmount: 0,
    signatories: {
      ketua: OFFICIAL_SIGNATORIES.ketua.name,
      bendahara: OFFICIAL_SIGNATORIES.bendahara.name,
      sekretaris: OFFICIAL_SIGNATORIES.sekretaris.name,
    },
    signedPdfName: null,
    status: 'Menunggu TTD & Scan',
  },
];

export interface FormE2Record {
  id: string;
  memoNo: string;
  schoolNpsn: string;
  schoolNama: string;
  tier: EducationTier;
  disbursedAt: string;
  daysElapsed: number;
  totalStudents: number;
  receivedCount: number;
  returnedCount: number;
  returnedAmount: number;
  signedE2Pdf: string | null;
  status: 'Terverifikasi' | 'SLA Peringatan' | 'SLA Terlambat (>30 Hari)';
}

export const initialFormE2: FormE2Record[] = [
  {
    id: 'E2-001',
    memoNo: 'MEMO/GNOTA/2026/014',
    schoolNpsn: '20300412',
    schoolNama: 'SDN 02 Karanganyar',
    tier: 'SD',
    disbursedAt: '2026-07-22',
    daysElapsed: 18,
    totalStudents: 40,
    receivedCount: 40,
    returnedCount: 0,
    returnedAmount: 0,
    signedE2Pdf: 'FORM_E2_SDN02_KARANGANYAR_SIGNED.pdf',
    status: 'Terverifikasi',
  },
  {
    id: 'E2-002',
    memoNo: 'MEMO/GNOTA/2026/015',
    schoolNpsn: '20518823',
    schoolNama: 'SMPN 3 Turen',
    tier: 'SMP',
    disbursedAt: '2026-07-02',
    daysElapsed: 34, // > 30 day SLA alert!
    totalStudents: 65,
    receivedCount: 63,
    returnedCount: 2,
    returnedAmount: 550000, // 2 x 275k uncollected returned
    signedE2Pdf: null,
    status: 'SLA Terlambat (>30 Hari)',
  },
];

export interface LiaaRecord {
  id: string;
  liaaNo: string;
  kodeAlokasi: string;
  donorNama: string;
  schoolNama: string;
  e2Id: string;
  e2Verified: boolean;
  tierRows: {
    tierKey: 'tier_sd_225k' | 'tier_smp_275k' | 'tier_sma_425k';
    label: string;
    unitTariff: number;
    studentCount: number;
    subtotal: number;
  }[];
  generatedAt: string | null;
  status: 'Terkirim ke OTA' | 'Siap Generate' | 'Terkunci (Menunggu Form E-2)';
}

export const initialLiaa: LiaaRecord[] = [
  {
    id: 'LIAA-001',
    liaaNo: 'LIAA/GNOTA/2026/001',
    kodeAlokasi: 'GFSL26',
    donorNama: 'PT Astra Agro Lestari Tbk (Payroll Karyawan)',
    schoolNama: 'SDN 02 Karanganyar',
    e2Id: 'E2-001',
    e2Verified: true,
    tierRows: [
      { tierKey: 'tier_sd_225k', label: 'SD / Sederajat (Net Rp 225.000)', unitTariff: 225000, studentCount: 40, subtotal: 9000000 },
      { tierKey: 'tier_smp_275k', label: 'SMP / Sederajat (Net Rp 275.000)', unitTariff: 275000, studentCount: 0, subtotal: 0 },
      { tierKey: 'tier_sma_425k', label: 'SMA / SMK (Net Rp 425.000)', unitTariff: 425000, studentCount: 0, subtotal: 0 },
    ],
    generatedAt: '2026-08-10',
    status: 'Terkirim ke OTA',
  },
  {
    id: 'LIAA-002',
    liaaNo: 'LIAA/GNOTA/2026/002',
    kodeAlokasi: 'T1SL26',
    donorNama: 'PT Bank Mandiri (Persero) Tbk',
    schoolNama: 'SMPN 3 Turen',
    e2Id: 'E2-002',
    e2Verified: false,
    tierRows: [
      { tierKey: 'tier_sd_225k', label: 'SD / Sederajat (Net Rp 225.000)', unitTariff: 225000, studentCount: 0, subtotal: 0 },
      { tierKey: 'tier_smp_275k', label: 'SMP / Sederajat (Net Rp 275.000)', unitTariff: 275000, studentCount: 63, subtotal: 17325000 },
      { tierKey: 'tier_sma_425k', label: 'SMA / SMK (Net Rp 425.000)', unitTariff: 425000, studentCount: 0, subtotal: 0 },
    ],
    generatedAt: null,
    status: 'Terkunci (Menunggu Form E-2)',
  },
];

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown>;
}

export const initialAuditLogs: AuditLogEntry[] = [
  {
    id: 'AUD-9001',
    timestamp: '2026-08-10 14:22:09 WIB',
    actor: 'Admin Tunggal GNOTA',
    action: 'GENERATE_SURAT_LIAA',
    entity: 'LIAA/GNOTA/2026/001',
    before: { status: 'Siap Generate', generatedAt: null },
    after: { status: 'Terkirim ke OTA', generatedAt: '2026-08-10' },
  },
  {
    id: 'AUD-9000',
    timestamp: '2026-08-09 10:15:44 WIB',
    actor: 'Admin Tunggal GNOTA',
    action: 'VERIFY_FORM_E2',
    entity: 'E2-001 (SDN 02 Karanganyar)',
    before: { status: 'Menunggu Verifikasi', signedE2Pdf: null },
    after: { status: 'Terverifikasi', signedE2Pdf: 'FORM_E2_SDN02_KARANGANYAR_SIGNED.pdf' },
  },
  {
    id: 'AUD-8999',
    timestamp: '2026-07-22 16:04:12 WIB',
    actor: 'Admin Tunggal GNOTA',
    action: 'REALIZE_MEMO_KETUA',
    entity: 'MEMO/GNOTA/2026/014',
    before: { status: 'Siap Cair', bankRef: null },
    after: { status: 'Terealisasi', bankRef: 'TRF-MANDIRI-20260722-8841' },
  },
];

export const PROVINCIAL_STATS = [
  { provinsi: 'Jawa Tengah', sekolah: 118, aaAktif: 4120, netTersalur: 985500000, closurePct: 86.4 },
  { provinsi: 'Jawa Timur', sekolah: 104, aaAktif: 3680, netTersalur: 912750000, closurePct: 82.1 },
  { provinsi: 'Jawa Barat', sekolah: 92, aaAktif: 3290, netTersalur: 794000000, closurePct: 79.5 },
  { provinsi: 'Nusa Tenggara Timur (3T)', sekolah: 54, aaAktif: 2150, netTersalur: 642500000, closurePct: 71.0 },
  { provinsi: 'Sulawesi Selatan & Lainnya', sekolah: 44, aaAktif: 1580, netTersalur: 445250000, closurePct: 75.2 },
];
