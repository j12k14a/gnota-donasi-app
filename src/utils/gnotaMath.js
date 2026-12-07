import { TAHUN_AJARAN_CONFIG } from '../data/mockGnotaData';

/**
 * Centralized SOP Tariff & 5-Bucket Accounting Utility (Refinement #5)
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

export function getTariffsForYear(tahunAjaran = 'TA 2026/2027') {
  return (
    TAHUN_AJARAN_CONFIG.find((t) => t.tahunAjaran === tahunAjaran) ||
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
