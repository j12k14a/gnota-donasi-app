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
    { label: string; netAid: number; opsFee: number; grossUnit: number; minAge: number; maxAge: number; maxGrade: number }
  >;
}

export const TAHUN_AJARAN_CONFIG: TariffConfig[] = [
  {
    tahunAjaran: 'TA 2027/2028',
    locked: false,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13, maxGrade: 6 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16, maxGrade: 3 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19, maxGrade: 3 },
    },
  },
  {
    tahunAjaran: 'TA 2026/2027',
    locked: true,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13, maxGrade: 6 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16, maxGrade: 3 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19, maxGrade: 3 },
    },
  },
  {
    tahunAjaran: 'TA 2025/2026',
    locked: true,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13, maxGrade: 6 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16, maxGrade: 3 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19, maxGrade: 3 },
    },
  },
  {
    tahunAjaran: 'TA 2024/2025',
    locked: true,
    tiers: {
      SD: { label: 'SD / Sederajat', netAid: 225000, opsFee: 25000, grossUnit: 250000, minAge: 6, maxAge: 13, maxGrade: 6 },
      SMP: { label: 'SMP / Sederajat', netAid: 275000, opsFee: 25000, grossUnit: 300000, minAge: 12, maxAge: 16, maxGrade: 3 },
      SMA: { label: 'SMA / SMK / Sederajat', netAid: 425000, opsFee: 25000, grossUnit: 450000, minAge: 15, maxAge: 19, maxGrade: 3 },
    },
  },
];

export const OFFICIAL_SIGNATORIES = {
  ketua: { name: 'Dra. Ratna Kusumawardhani, M.Si.', title: 'Ketua Pengurus Yayasan GNOTA' },
  bendahara: { name: 'Drs. Bambang Sutrisno, Ak., CA.', title: 'Bendahara Yayasan GNOTA' },
  sekretaris: { name: 'Hendra Wijaya, S.Sos.', title: 'Sekretaris Yayasan GNOTA' },
};

export const YAYASAN_INFO = {
  namaResmi: 'YAYASAN LEMBAGA GERAKAN NASIONAL ORANG TUA ASUH',
  namaSingkat: 'Yayasan GNOTA',
  alamat: 'Kantor Taman A-9, Unit D, Jl. DR. Ide Anak Agung Gde Agung Lot 8,9 / A9, Kawasan Mega Kuningan, Jakarta Selatan 12950',
  telp: '(021) 3900 900 (Hunting)',
  fax: '(021) 576 4442',
  website: 'http://www.gn-ota.or.id',
  email: 'pusat@gn-ota.or.id',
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
  kelas: string; // SD: Kelas 1..6 | SMP & SMA: Kelas 1..3
  usia: number;
  tglLahir?: string;
  agama: 'Islam' | 'Kristen' | 'Katolik' | 'Hindu' | 'Buddha';
  namaAyah?: string;
  pekerjaanOrtu: string;
  namaIbu?: string;
  pekerjaanIbu?: string;
  isAlm: boolean;
  hasPipPkh: boolean;
  allocatedCode?: string | null;
  allocatedDonorId?: string | null;
  statusSiswa?: 'Aktif' | 'Lulus';
  e2Status?: 'Diterima' | 'Belum Diambil' | 'Menunggu' | 'Tidak Kembali';
}

export interface SchoolRecord {
  npsn: string;
  nama: string;
  jenjang: EducationTier;
  provinceId: string;
  provinsi: string;
  regencyId: string;
  kabupaten: string;
  districtId?: string;
  kecamatan: string;
  alamat?: string;
  kodePos?: string;
  telp?: string;
  kepalaSekolah: string;
  rekening: string;
  tahunAjaran: string;
  tahap: string;
  statusFormA: 'Terverifikasi' | 'Menunggu Review' | 'Draft' | 'Diblokir E-2';
  muslimOnlyEligible: boolean;
  isBlacklisted?: boolean;
  blacklistReason?: string | null;
  blacklistedAt?: string | null;
  submittedAt: string;
}

export const initialSchools: SchoolRecord[] = [
  {
    npsn: '20300412',
    nama: 'SDN 02 Karanganyar (Simulasi)',
    jenjang: 'SD',
    provinceId: '33',
    provinsi: 'Jawa Tengah',
    regencyId: '3301',
    kabupaten: 'Kab. Cilacap',
    districtId: '330101',
    kecamatan: 'Karanganyar',
    alamat: 'Jl. Pendidikan No. 14, Ds. Karanganyar',
    kodePos: '53255',
    telp: '0812-0000-0412',
    kepalaSekolah: 'Supriyadi, S.Pd.',
    rekening: 'BRI 0106-01-004821-53-9',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: true,
    isBlacklisted: false,
    blacklistReason: null,
    submittedAt: '2026-07-12',
  },
  {
    npsn: '20518823',
    nama: 'SMPN 3 Turen (Simulasi)',
    jenjang: 'SMP',
    provinceId: '35',
    provinsi: 'Jawa Timur',
    regencyId: '3507',
    kabupaten: 'Kab. Malang',
    districtId: '350701',
    kecamatan: 'Turen',
    alamat: 'Jl. Raya Turen No. 88, Kec. Turen',
    kodePos: '65175',
    telp: '0812-0000-8823',
    kepalaSekolah: 'Dra. Endang Lestari',
    rekening: 'BNI 0248-1129-3301',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: false,
    isBlacklisted: false,
    blacklistReason: null,
    submittedAt: '2026-07-15',
  },
  {
    npsn: '50304918',
    nama: 'SMAN 1 Kota Soe (Simulasi 3T)',
    jenjang: 'SMA',
    provinceId: '53',
    provinsi: 'Nusa Tenggara Timur',
    regencyId: '5302',
    kabupaten: 'Kab. Timor Tengah Selatan',
    districtId: '530201',
    kecamatan: 'Kota Soe',
    alamat: 'Jl. Pendidikan Terpadu No. 5, Kota Soe',
    kodePos: '85511',
    telp: '0813-0000-4918',
    kepalaSekolah: 'Yohanes Benu, M.Pd.',
    rekening: 'Bank NTT 004-02-119402-1',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: false,
    isBlacklisted: false,
    blacklistReason: null,
    submittedAt: '2026-07-18',
  },
  {
    npsn: '60710294',
    nama: 'MI Al-Huda Cianjur (Simulasi)',
    jenjang: 'SD',
    provinceId: '32',
    provinsi: 'Jawa Barat',
    regencyId: '3203',
    kabupaten: 'Kab. Cianjur',
    districtId: '320301',
    kecamatan: 'Cianjur',
    alamat: 'Kp. Harapan Baru RT 02/04, Kec. Cianjur',
    kodePos: '43211',
    telp: '0852-0000-0294',
    kepalaSekolah: 'H. Ahmad Fauzi, S.Ag.',
    rekening: 'BSI 7149-2031-88',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    statusFormA: 'Terverifikasi',
    muslimOnlyEligible: true,
    isBlacklisted: false,
    blacklistReason: null,
    submittedAt: '2026-07-20',
  },
];

export const initialStudents: StudentRow[] = [
  {
    id: 'AA-2601',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128810',
    nama: 'Siti Aminah (Contoh)',
    gender: 'P',
    kelas: 'Kelas 5',
    usia: 11,
    tglLahir: '14/05/2015',
    agama: 'Islam',
    namaAyah: 'Slamet Riyadi',
    pekerjaanOrtu: 'Buruh Tani',
    namaIbu: 'Marni',
    pekerjaanIbu: 'IRT',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    allocatedDonorId: 'OTA-PAY-001',
    statusSiswa: 'Aktif',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2602',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128811',
    nama: 'Budi Santoso (Contoh)',
    gender: 'L',
    kelas: 'Kelas 4',
    usia: 10,
    tglLahir: '03/08/2016',
    agama: 'Islam',
    namaAyah: 'Wagiman',
    pekerjaanOrtu: 'Almarhum',
    namaIbu: 'Sukinah',
    pekerjaanIbu: 'Pedagang Kecil',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    allocatedDonorId: 'OTA-PAY-001',
    statusSiswa: 'Aktif',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2603',
    schoolNpsn: '20300412',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0094128812',
    nama: 'Dewi Lestari (Contoh)',
    gender: 'P',
    kelas: 'Kelas 6',
    usia: 12,
    tglLahir: '22/02/2014',
    agama: 'Islam',
    namaAyah: 'Tono',
    pekerjaanOrtu: 'Pedagang Asongan',
    namaIbu: 'Wati',
    pekerjaanIbu: 'IRT',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: null,
    allocatedDonorId: null,
    statusSiswa: 'Aktif',
    e2Status: 'Menunggu',
  },
  {
    id: 'AA-2604',
    schoolNpsn: '20518823',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0081120045',
    nama: 'Rizky Pratama (Contoh)',
    gender: 'L',
    kelas: 'Kelas 1', // SMP Kelas 1-3
    usia: 17, // Age-to-grade outlier warning
    tglLahir: '10/09/2009',
    agama: 'Islam',
    namaAyah: 'Suparno',
    pekerjaanOrtu: 'Almarhum',
    namaIbu: 'Sulastri',
    pekerjaanIbu: 'Buruh Jahit',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'T1SL26',
    allocatedDonorId: 'OTA-CSR-002',
    statusSiswa: 'Aktif',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2605',
    schoolNpsn: '20518823',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0081120046',
    nama: 'Putri Ayu Wulandari (Contoh)',
    gender: 'P',
    kelas: 'Kelas 2', // SMP Kelas 1-3
    usia: 14,
    tglLahir: '19/11/2012',
    agama: 'Kristen',
    namaAyah: 'Hendra S.',
    pekerjaanOrtu: 'Buruh Pabrik',
    namaIbu: 'Christina',
    pekerjaanIbu: 'IRT',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'T1SL26',
    allocatedDonorId: 'OTA-CSR-002',
    statusSiswa: 'Aktif',
    e2Status: 'Belum Diambil',
  },
  {
    id: 'AA-2606',
    schoolNpsn: '50304918',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0079912301',
    nama: 'Yulius Kase (Contoh)',
    gender: 'L',
    kelas: 'Kelas 2', // SMA Kelas 1-3
    usia: 17,
    tglLahir: '05/04/2009',
    agama: 'Kristen',
    namaAyah: 'Markus Kase',
    pekerjaanOrtu: 'Petani Ladang',
    namaIbu: 'Maria Kase',
    pekerjaanIbu: 'IRT',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: 'GFSL26',
    allocatedDonorId: 'OTA-PAY-001',
    statusSiswa: 'Aktif',
    e2Status: 'Menunggu',
  },
  {
    id: 'AA-2607',
    schoolNpsn: '60710294',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0103349102',
    nama: 'Muhammad Farhan (Contoh)',
    gender: 'L',
    kelas: 'Kelas 3',
    usia: 9,
    tglLahir: '12/06/2017',
    agama: 'Islam',
    namaAyah: 'Ridwan',
    pekerjaanOrtu: 'Almarhum',
    namaIbu: 'Khadijah',
    pekerjaanIbu: 'Penjahit',
    isAlm: true,
    hasPipPkh: false,
    allocatedCode: 'ZKT26',
    allocatedDonorId: 'OTA-IND-003',
    statusSiswa: 'Aktif',
    e2Status: 'Diterima',
  },
  {
    id: 'AA-2608',
    schoolNpsn: '60710294',
    tahunAjaran: 'TA 2026/2027',
    nisn: '0103349103',
    nama: 'Aisyah Nurhaliza (Contoh)',
    gender: 'P',
    kelas: 'Kelas 4',
    usia: 10,
    tglLahir: '27/01/2016',
    agama: 'Islam',
    namaAyah: 'Hasanudin',
    pekerjaanOrtu: 'Buruh Lepas',
    namaIbu: 'Siti Amina',
    pekerjaanIbu: 'IRT',
    isAlm: false,
    hasPipPkh: false,
    allocatedCode: null,
    allocatedDonorId: null,
    statusSiswa: 'Aktif',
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
  telepon: string;
  alamat: string;
  kota: string;
  kodeAlokasi: string;
  totalKomitmen: number;
  employees?: DonorEmployeeRow[];
}

export const initialDonors: DonorMaster[] = [
  {
    canonicalId: 'OTA-PAY-001',
    nama: 'PT Nusantara Sejahtera Tbk (Contoh Payroll)',
    kategori: 'PAYROLL_UMBRELLA',
    pic: 'Ibu Ratih Pratiwi (HR-CSR)',
    email: 'csr.payroll@nusantara-contoh.co.id',
    telepon: '021-555-0101',
    alamat: 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan',
    kota: 'Jakarta Selatan',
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
    nama: 'PT Bank Karya Mandiri (Contoh CSR)',
    kategori: 'CSR_LANGSUNG',
    pic: 'Bapak Dimas Anggara',
    email: 'tjsl@bankkarya-contoh.co.id',
    telepon: '021-555-0202',
    alamat: 'Jl. MH Thamrin No. 12, Jakarta Pusat',
    kota: 'Jakarta Pusat',
    kodeAlokasi: 'T1SL26',
    totalKomitmen: 112500000,
  },
  {
    canonicalId: 'OTA-IND-003',
    nama: 'Hj. Siti Rahmawati (Contoh Zakat)',
    kategori: 'INDIVIDU',
    pic: 'Hj. Siti Rahmawati',
    email: 'siti.rahmawati@contoh.mail',
    telepon: '0812-9900-1122',
    alamat: 'Jl. Melati Indah No. 7, Bandung',
    kota: 'Bandung',
    kodeAlokasi: 'ZKT26',
    totalKomitmen: 22500000,
  },
  {
    canonicalId: 'OTA-IND-004',
    nama: 'Ir. Hendra Wijaya (Contoh Individu)',
    kategori: 'INDIVIDU',
    pic: 'Ir. Hendra Wijaya',
    email: 'hendra.w@contoh.mail',
    telepon: '0813-8800-3344',
    alamat: 'Jl. Kaliurang Km. 6, Sleman',
    kota: 'Yogyakarta',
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
  verifikasiKeuangan: 'Terverifikasi Keuangan' | 'Menunggu Verifikasi Keuangan';
  verifikatorKeuangan: string;
  tglVerifikasiKeuangan?: string | null;
  buktiTransferRef: string;
  keterangan: string;
  status: 'Terverifikasi' | 'Menunggu Verifikasi Keuangan';
}

export const initialDonations: DonationRecord[] = [
  {
    id: 'TRX-2026-001',
    utkNo: '608/PP/YLGN-OTA/VII/2026',
    kuitansiNo: '24601/BDH/PP/VII/2026',
    donorCanonicalId: 'OTA-PAY-001',
    donorNama: 'PT Nusantara Sejahtera Tbk (Contoh Payroll)',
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
    verifikasiKeuangan: 'Terverifikasi Keuangan',
    verifikatorKeuangan: 'Divisi Keuangan (Fitri S.)',
    tglVerifikasiKeuangan: '2026-07-08',
    buktiTransferRef: 'MUTASI-BCA-20260708-001',
    keterangan: 'Program Karyawan Peduli TA 2026/2027 Tahap 1',
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-002',
    utkNo: '609/PP/YLGN-OTA/VII/2026',
    kuitansiNo: '24602/BDH/PP/VII/2026',
    donorCanonicalId: 'OTA-CSR-002',
    donorNama: 'PT Bank Karya Mandiri (Contoh CSR)',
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
    sisaOps: 100000,
    verifikasiKeuangan: 'Terverifikasi Keuangan',
    verifikatorKeuangan: 'Divisi Keuangan (Fitri S.)',
    tglVerifikasiKeuangan: '2026-07-10',
    buktiTransferRef: 'MUTASI-MDR-20260710-019',
    keterangan: 'CSR Pendidikan SMA/SMK Wilayah Jawa & NTT',
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-003',
    utkNo: '610/PP/YLGN-OTA/VII/2026',
    kuitansiNo: '24603/BDH/PP/VII/2026',
    donorCanonicalId: 'OTA-IND-003',
    donorNama: 'Hj. Siti Rahmawati (Contoh Zakat)',
    kodeAlokasi: 'ZKT26',
    tahunAjaran: 'TA 2026/2027',
    tahap: 'Tahap-1',
    tanggal: '2026-07-14',
    tier: 'SD',
    bucket: 'ZAKAT',
    grossNominal: 22500000,
    unitCount: 100,
    netAid: 22500000,
    opsFee: 0,
    sisaOps: 0,
    verifikasiKeuangan: 'Terverifikasi Keuangan',
    verifikatorKeuangan: 'Divisi Keuangan (Fitri S.)',
    tglVerifikasiKeuangan: '2026-07-14',
    buktiTransferRef: 'MUTASI-BSI-20260714-082',
    keterangan: 'Penyaluran Zakat Pendidikan Siswa SD/MI Muslim',
    status: 'Terverifikasi',
  },
  {
    id: 'TRX-2026-004',
    utkNo: '611/PP/YLGN-OTA/VII/2026',
    kuitansiNo: '24604/BDH/PP/VII/2026',
    donorCanonicalId: 'OTA-IND-004',
    donorNama: 'Ir. Hendra Wijaya (Contoh Individu)',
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
    verifikasiKeuangan: 'Menunggu Verifikasi Keuangan',
    verifikatorKeuangan: 'Menunggu Divisi Keuangan',
    tglVerifikasiKeuangan: null,
    buktiTransferRef: 'TRF-BCA-PENDING-044',
    keterangan: 'Donasi Umum Anak Asuh Daerah 3T',
    status: 'Menunggu Verifikasi Keuangan',
  },
];

export interface MemoKetuaRecord {
  id: string;
  memoNo: string;
  fpdNo?: string;
  mkdNo?: string;
  fpdStatus?: 'Diajukan ke Keuangan' | 'Disetujui Keuangan' | 'Dicairkan';
  kodeAlokasi: string;
  donorCategory: 'PAYROLL_UMBRELLA' | 'CSR_LANGSUNG' | 'INDIVIDU';
  donorNama: string;
  schoolNpsn: string;
  schoolNama: string;
  tier: EducationTier;
  bucket: FundBucket;
  studentCount: number;
  studentIds?: string[];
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
  tglMemo?: string;
}

export const initialMemos: MemoKetuaRecord[] = [
  {
    id: 'MM-014',
    memoNo: '014/Ket/VII/2026',
    fpdNo: 'FPD/2026/07/014',
    mkdNo: 'MKD/2026/014',
    fpdStatus: 'Dicairkan',
    kodeAlokasi: 'GFSL26',
    donorCategory: 'PAYROLL_UMBRELLA',
    donorNama: 'PT Nusantara Sejahtera Tbk (Contoh Payroll)',
    schoolNpsn: '20300412',
    schoolNama: 'SDN 02 Karanganyar (Simulasi)',
    tier: 'SD',
    bucket: 'RESTRICTED_AID',
    studentCount: 40,
    studentIds: ['AA-2601', 'AA-2602'],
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
    tglMemo: '2026-07-20',
  },
  {
    id: 'MM-015',
    memoNo: '015/Ket/VII/2026',
    fpdNo: 'FPD/2026/07/015',
    mkdNo: 'MKD/2026/015',
    fpdStatus: 'Dicairkan',
    kodeAlokasi: 'T1SL26',
    donorCategory: 'CSR_LANGSUNG',
    donorNama: 'PT Bank Karya Mandiri (Contoh CSR)',
    schoolNpsn: '20518823',
    schoolNama: 'SMPN 3 Turen (Simulasi)',
    tier: 'SMP',
    bucket: 'RESTRICTED_AID',
    studentCount: 65,
    studentIds: ['AA-2604', 'AA-2605'],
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
    tglMemo: '2026-07-23',
  },
  {
    id: 'MM-016',
    memoNo: '016/Ket/VII/2026',
    fpdNo: 'FPD/2026/07/016',
    mkdNo: 'MKD/2026/016',
    fpdStatus: 'Diajukan ke Keuangan',
    kodeAlokasi: 'ZKT26',
    donorCategory: 'INDIVIDU',
    donorNama: 'Hj. Siti Rahmawati (Contoh Zakat)',
    schoolNpsn: '60710294',
    schoolNama: 'MI Al-Huda Cianjur (Simulasi)',
    tier: 'SD',
    bucket: 'ZAKAT',
    studentCount: 38,
    studentIds: ['AA-2607'],
    netAidAmount: 8550000,
    opsFeeAmount: 0,
    signatories: {
      ketua: OFFICIAL_SIGNATORIES.ketua.name,
      bendahara: OFFICIAL_SIGNATORIES.bendahara.name,
      sekretaris: OFFICIAL_SIGNATORIES.sekretaris.name,
    },
    signedPdfName: null,
    status: 'Menunggu TTD & Scan',
    tglMemo: '2026-07-28',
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
  fotoDokumentasi?: string | null;
  buktiPembelian?: string | null;
  tglKembaliE2?: string | null;
  isReturned: boolean;
  status: 'Terverifikasi' | 'SLA Peringatan' | 'SLA Terlambat (>30 Hari)' | 'Tidak Kembali (Blokir)';
  catatanLpj?: string;
}

export const initialFormE2: FormE2Record[] = [
  {
    id: 'E2-001',
    memoNo: '014/Ket/VII/2026',
    schoolNpsn: '20300412',
    schoolNama: 'SDN 02 Karanganyar (Simulasi)',
    tier: 'SD',
    disbursedAt: '2026-07-22',
    daysElapsed: 18,
    totalStudents: 40,
    receivedCount: 40,
    returnedCount: 0,
    returnedAmount: 0,
    signedE2Pdf: 'FORM_E2_SDN02_KARANGANYAR_TTD.pdf',
    fotoDokumentasi: 'FOTO_PENYERAHAN_SDN02_2026.jpg',
    buktiPembelian: 'NOTA_SERAGAM_SEPATU_SDN02.pdf',
    tglKembaliE2: '2026-08-09',
    isReturned: true,
    status: 'Terverifikasi',
    catatanLpj: 'Form E-2 bertanda tangan Kepsek/Komite, foto penyerahan & kuitansi pembelian lengkap.',
  },
  {
    id: 'E2-002',
    memoNo: '015/Ket/VII/2026',
    schoolNpsn: '20518823',
    schoolNama: 'SMPN 3 Turen (Simulasi)',
    tier: 'SMP',
    disbursedAt: '2026-07-02',
    daysElapsed: 34,
    totalStudents: 65,
    receivedCount: 63,
    returnedCount: 2,
    returnedAmount: 550000,
    signedE2Pdf: null,
    fotoDokumentasi: null,
    buktiPembelian: null,
    tglKembaliE2: null,
    isReturned: false,
    status: 'SLA Terlambat (>30 Hari)',
    catatanLpj: 'Menunggu pengembalian fisik Form E-2 bertanda tangan & bukti pembelian dari sekolah.',
  },
];

export interface LiaaRecord {
  id: string;
  liaaNo: string;
  kodeAlokasi: string;
  donorNama: string;
  donorEmail?: string;
  schoolNama: string;
  schoolNpsn?: string;
  e2Id: string;
  e2Verified: boolean;
  tierRows: {
    tierKey: 'tier_sd_225k' | 'tier_smp_275k' | 'tier_sma_425k';
    label: string;
    unitTariff: number;
    studentCount: number;
    subtotal: number;
  }[];
  opsFeeAmount?: number;
  sisaOpsAmount?: number;
  generatedAt: string | null;
  status: 'Terkirim ke OTA' | 'Siap Generate' | 'Terkunci (Menunggu Form E-2)';
}

export const initialLiaa: LiaaRecord[] = [
  {
    id: 'LIAA-001',
    liaaNo: '330/PP/YLGN-OTA/VIII/2026',
    kodeAlokasi: 'GFSL26',
    donorNama: 'PT Nusantara Sejahtera Tbk (Contoh Payroll)',
    donorEmail: 'csr.payroll@nusantara-contoh.co.id',
    schoolNama: 'SDN 02 Karanganyar (Simulasi)',
    schoolNpsn: '20300412',
    e2Id: 'E2-001',
    e2Verified: true,
    tierRows: [
      { tierKey: 'tier_sd_225k', label: 'SD / Sederajat (Net Rp 225.000)', unitTariff: 225000, studentCount: 40, subtotal: 9000000 },
      { tierKey: 'tier_smp_275k', label: 'SMP / Sederajat (Net Rp 275.000)', unitTariff: 275000, studentCount: 0, subtotal: 0 },
      { tierKey: 'tier_sma_425k', label: 'SMA / SMK (Net Rp 425.000)', unitTariff: 425000, studentCount: 0, subtotal: 0 },
    ],
    opsFeeAmount: 1000000,
    sisaOpsAmount: 0,
    generatedAt: '2026-08-10',
    status: 'Terkirim ke OTA',
  },
  {
    id: 'LIAA-002',
    liaaNo: '331/PP/YLGN-OTA/VIII/2026',
    kodeAlokasi: 'T1SL26',
    donorNama: 'PT Bank Karya Mandiri (Contoh CSR)',
    donorEmail: 'tjsl@bankkarya-contoh.co.id',
    schoolNama: 'SMPN 3 Turen (Simulasi)',
    schoolNpsn: '20518823',
    e2Id: 'E2-002',
    e2Verified: false,
    tierRows: [
      { tierKey: 'tier_sd_225k', label: 'SD / Sederajat (Net Rp 225.000)', unitTariff: 225000, studentCount: 0, subtotal: 0 },
      { tierKey: 'tier_smp_275k', label: 'SMP / Sederajat (Net Rp 275.000)', unitTariff: 275000, studentCount: 63, subtotal: 17325000 },
      { tierKey: 'tier_sma_425k', label: 'SMA / SMK (Net Rp 425.000)', unitTariff: 425000, studentCount: 0, subtotal: 0 },
    ],
    opsFeeAmount: 1625000,
    sisaOpsAmount: 0,
    generatedAt: null,
    status: 'Terkunci (Menunggu Form E-2)',
  },
];

export interface DistributionHistoryRecord {
  id: string;
  tahunAjaran: string;
  totalProvinsi: number;
  totalSekolah: number;
  siswaSD: number;
  siswaSMP: number;
  siswaSMA: number;
  totalSiswa: number;
  totalNetAid: number;
  totalOpsFee: number;
  totalDana: number;
  closureE2Pct: number;
  generatedBy: string;
  generatedAt: string;
  publishedToWeb: boolean;
}

export const initialDistributionHistory: DistributionHistoryRecord[] = [
  {
    id: 'HIS-2025',
    tahunAjaran: 'TA 2025/2026',
    totalProvinsi: 22,
    totalSekolah: 71,
    siswaSD: 1613,
    siswaSMP: 384,
    siswaSMA: 139,
    totalSiswa: 2136,
    totalNetAid: 527600000,
    totalOpsFee: 53400000,
    totalDana: 581000000,
    closureE2Pct: 96.2,
    generatedBy: 'Tim Pusat Data GNOTA',
    generatedAt: '2026-05-28',
    publishedToWeb: true,
  },
  {
    id: 'HIS-2024',
    tahunAjaran: 'TA 2024/2025',
    totalProvinsi: 20,
    totalSekolah: 64,
    siswaSD: 1480,
    siswaSMP: 340,
    siswaSMA: 112,
    totalSiswa: 1932,
    totalNetAid: 474100000,
    totalOpsFee: 48300000,
    totalDana: 522400000,
    closureE2Pct: 98.4,
    generatedBy: 'Tim Pusat Data GNOTA',
    generatedAt: '2025-06-05',
    publishedToWeb: true,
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
    actor: 'Tim Fundraising & Program',
    action: 'GENERATE_SURAT_LIAA',
    entity: '330/PP/YLGN-OTA/VIII/2026',
    before: { status: 'Siap Generate', generatedAt: null },
    after: { status: 'Terkirim ke OTA', generatedAt: '2026-08-10' },
  },
  {
    id: 'AUD-9000',
    timestamp: '2026-08-09 10:15:44 WIB',
    actor: 'Tim Pusat Data GNOTA',
    action: 'VERIFY_FORM_E2',
    entity: 'E2-001 (SDN 02 Karanganyar)',
    before: { status: 'Menunggu Verifikasi', isReturned: false },
    after: { status: 'Terverifikasi', isReturned: true, signedE2Pdf: 'FORM_E2_SDN02_KARANGANYAR_TTD.pdf' },
  },
  {
    id: 'AUD-8999',
    timestamp: '2026-07-22 16:04:12 WIB',
    actor: 'Divisi Keuangan GNOTA',
    action: 'REALIZE_MEMO_FPD',
    entity: '014/Ket/VII/2026',
    before: { status: 'Siap Cair', fpdStatus: 'Disetujui Keuangan' },
    after: { status: 'Terealisasi', fpdStatus: 'Dicairkan', bankRef: 'TRF-MANDIRI-20260722-8841' },
  },
];

export const PROVINCIAL_STATS = [
  { provinsi: 'Jawa Tengah', sekolah: 118, aaAktif: 4120, netTersalur: 985500000, closurePct: 86.4 },
  { provinsi: 'Jawa Timur', sekolah: 104, aaAktif: 3680, netTersalur: 912750000, closurePct: 82.1 },
  { provinsi: 'Jawa Barat', sekolah: 92, aaAktif: 3290, netTersalur: 794000000, closurePct: 79.5 },
  { provinsi: 'Nusa Tenggara Timur (3T)', sekolah: 54, aaAktif: 2150, netTersalur: 642500000, closurePct: 71.0 },
  { provinsi: 'Sulawesi Selatan & Lainnya', sekolah: 44, aaAktif: 1580, netTersalur: 445250000, closurePct: 75.2 },
];
