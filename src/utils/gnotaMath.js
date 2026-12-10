import { TAHUN_AJARAN_CONFIG } from '../data/mockGnotaData';

/**
 * Format angka menjadi mata uang IDR (Rupiah).
 */
export function formatRupiah(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Konversi nominal Rupiah menjadi kalimat Terbilang Bahasa Indonesia (untuk Surat UTK & Kuitansi).
 */
export function terbilangRupiah(angka) {
  const num = Math.floor(Math.abs(Number(angka) || 0));
  if (num === 0) return 'Nol Rupiah';

  const satuan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  const convert = (n) => {
    if (n < 12) return satuan[n];
    if (n < 20) return `${convert(n - 10)} Belas`;
    if (n < 100) {
      const depan = convert(Math.floor(n / 10));
      const sisa = n % 10;
      return `${depan} Puluh${sisa ? ` ${convert(sisa)}` : ''}`;
    }
    if (n < 200) return `Seratus${n - 100 ? ` ${convert(n - 100)}` : ''}`;
    if (n < 1000) {
      const depan = convert(Math.floor(n / 100));
      const sisa = n % 100;
      return `${depan} Ratus${sisa ? ` ${convert(sisa)}` : ''}`;
    }
    if (n < 2000) return `Seribu${n - 1000 ? ` ${convert(n - 1000)}` : ''}`;
    if (n < 1000000) {
      const depan = convert(Math.floor(n / 1000));
      const sisa = n % 1000;
      return `${depan} Ribu${sisa ? ` ${convert(sisa)}` : ''}`;
    }
    if (n < 1000000000) {
      const depan = convert(Math.floor(n / 1000000));
      const sisa = n % 1000000;
      return `${depan} Juta${sisa ? ` ${convert(sisa)}` : ''}`;
    }
    if (n < 1000000000000) {
      const depan = convert(Math.floor(n / 1000000000));
      const sisa = n % 1000000000;
      return `${depan} Miliar${sisa ? ` ${convert(sisa)}` : ''}`;
    }
    const depan = convert(Math.floor(n / 1000000000000));
    const sisa = n % 1000000000000;
    return `${depan} Triliun${sisa ? ` ${convert(sisa)}` : ''}`;
  };

  return `${convert(num).replace(/\s+/g, ' ').trim()} Rupiah`;
}

export function getTariffsForYear(tahunAjaran = 'TA 2026/2027') {
  return (
    TAHUN_AJARAN_CONFIG.find((t) => t.tahunAjaran === tahunAjaran) ||
    TAHUN_AJARAN_CONFIG.find((t) => t.tahunAjaran === 'TA 2026/2027') ||
    TAHUN_AJARAN_CONFIG[0]
  );
}

export function getTierRates(tier = 'SD', tahunAjaran = 'TA 2026/2027') {
  const cfg = getTariffsForYear(tahunAjaran);
  return cfg.tiers[tier] || cfg.tiers.SD;
}

/**
 * 5-Bucket Donation Split Math:
 * - ZAKAT: 0% Ops deduction, 0 sisaOps (isolated Muslim-only ledger)
 * - Other buckets: unitCount = floor(gross / grossUnit), remainder -> Kantong 5 (Sisa Dana ke Operasional)
 */
export function calculateDonationSplit(
  grossAmount,
  tier = 'SD',
  bucket = 'RESTRICTED_AID',
  tahunAjaran = 'TA 2026/2027'
) {
  const rates = getTierRates(tier, tahunAjaran);
  const gross = Math.max(0, Number(grossAmount) || 0);

  if (bucket === 'ZAKAT') {
    const unitCount = Math.floor(gross / rates.netAid);
    const netAid = unitCount * rates.netAid;
    const sisaOps = gross - netAid;
    return {
      unitCount,
      netAid,
      opsFee: 0,
      sisaOps,
      unitNet: rates.netAid,
      unitOps: 0,
      unitGross: rates.netAid,
      buckets: {
        RESTRICTED_AID: 0,
        OPS_FEE: 0,
        ZAKAT: netAid,
        DONASI_UMUM: 0,
        SISA_OPS: sisaOps,
      },
    };
  }

  const unitCount = Math.floor(gross / rates.grossUnit);
  const netAid = unitCount * rates.netAid;
  const opsFee = unitCount * rates.opsFee;
  const sisaOps = gross - unitCount * rates.grossUnit;

  return {
    unitCount,
    netAid,
    opsFee,
    sisaOps,
    unitNet: rates.netAid,
    unitOps: rates.opsFee,
    unitGross: rates.grossUnit,
    buckets: {
      RESTRICTED_AID: bucket === 'RESTRICTED_AID' ? netAid : 0,
      OPS_FEE: opsFee,
      ZAKAT: 0,
      DONASI_UMUM: bucket === 'DONASI_UMUM' ? netAid : 0,
      SISA_OPS: sisaOps,
    },
  };
}

/**
 * Form E-2 Refund & Realization Calculation
 */
export function calculateE2Realization(
  totalStudents,
  returnedCount,
  tier = 'SD',
  tahunAjaran = 'TA 2026/2027'
) {
  const rates = getTierRates(tier, tahunAjaran);
  const total = Math.max(0, Number(totalStudents) || 0);
  const returned = Math.min(total, Math.max(0, Number(returnedCount) || 0));
  const receivedCount = total - returned;
  const realizedNetAmount = receivedCount * rates.netAid;
  const returnedAmount = returned * rates.netAid;
  const realizationPct = total > 0 ? Number(((receivedCount / total) * 100).toFixed(1)) : 0;

  return {
    totalStudents: total,
    receivedCount,
    returnedCount: returned,
    unitNet: rates.netAid,
    realizedNetAmount,
    returnedAmount,
    realizationPct,
  };
}

/**
 * Ekstrak angka tingkat kelas (SD: 1-6, SMP: 1-3 atau konversi VII-IX, SMA: 1-3 atau konversi X-XII).
 */
export function parseNormalizedGradeNumber(kelasStr = '', tier = 'SD') {
  const match = String(kelasStr || '').match(/\d+/);
  if (!match) return 1;
  let num = Number(match[0]);
  if (tier === 'SMP' && num >= 7 && num <= 9) num = num - 6;
  if (tier === 'SMA' && num >= 10 && num <= 12) num = num - 9;
  const maxG = tier === 'SD' ? 6 : 3;
  return Math.max(1, Math.min(maxG, num));
}

/**
 * Hitung simulasi & hasil proses Naik Kelas Bulan Juni (SOP Step 10):
 * - SD: Kelas 1-5 -> +1, Kelas 6 -> Lulus SD
 * - SMP: Kelas 1-2 -> +1, Kelas 3 -> Lulus SMP
 * - SMA: Kelas 1-2 -> +1, Kelas 3 -> Lulus SMA
 * - Siswa yang naik kelas otomatis dibebaskan dari alokasi sebelumnya (siap dibantu di tahun berikutnya).
 */
export function computeJunePromotionPreview(student, tier = 'SD', targetTahunAjaran = 'TA 2027/2028', schoolBlacklisted = false) {
  if (student.statusSiswa === 'Lulus') {
    return {
      outcome: 'SUDAH_LULUS',
      nextKelas: student.kelas,
      nextUsia: student.usia,
      nextStatusSiswa: 'Lulus',
      nextAllocatedCode: null,
      nextE2Status: student.e2Status || 'Diterima',
      nextTahunAjaran: student.tahunAjaran,
    };
  }

  const currentGrade = parseNormalizedGradeNumber(student.kelas, tier);
  const maxGrade = tier === 'SD' ? 6 : 3;

  if (currentGrade >= maxGrade) {
    return {
      outcome: 'LULUS',
      nextKelas: `Lulus ${tier}`,
      nextUsia: (Number(student.usia) || 0) + 1,
      nextStatusSiswa: 'Lulus',
      nextAllocatedCode: null,
      nextAllocatedDonorId: null,
      nextE2Status: student.e2Status === 'Tidak Kembali' ? 'Tidak Kembali' : 'Diterima',
      nextTahunAjaran: student.tahunAjaran,
    };
  }

  return {
    outcome: schoolBlacklisted ? 'TERTAHAN_BLACKLIST' : 'NAIK_KELAS',
    nextKelas: `Kelas ${currentGrade + 1}`,
    nextUsia: (Number(student.usia) || 0) + 1,
    nextStatusSiswa: 'Aktif',
    nextAllocatedCode: null, // Bebas siap dibantu tahun berikutnya!
    nextAllocatedDonorId: null,
    nextE2Status: 'Menunggu',
    nextTahunAjaran: targetTahunAjaran,
  };
}
