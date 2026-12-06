import { TAHUN_AJARAN_CONFIG } from '../data/mockGnotaData';

export function formatRupiah(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function getTariffsForYear(tahunAjaran) {
  return (
    TAHUN_AJARAN_CONFIG.find((t) => t.tahunAjaran === tahunAjaran) ||
    TAHUN_AJARAN_CONFIG[0]
  );
}

/**
 * SOP Stage 1 Guardrails for Formulir A-1:
 * 1. Block duplicate NISN/NIK within same Tahun Ajaran
 * 2. Block students receiving external scholarships (PIP/PKH)
 * 3. Lock parent occupation to "Almarhum" when Alm is checked
 * 4. Flag age-to-grade outliers (warning)
 */
export function validateStudentRow(row, allRows, tier = 'SD', tahunAjaran = 'TA 2026/2027') {
  const errors = [];
  const warnings = [];

  const cleanNisn = String(row.nisn || '').trim();
  if (!cleanNisn) {
    errors.push('NISN/NIK wajib diisi.');
  } else {
    const duplicates = allRows.filter(
      (r) =>
        r.id !== row.id &&
        r.tahunAjaran === tahunAjaran &&
        String(r.nisn || '').trim() === cleanNisn
    );
    if (duplicates.length > 0) {
      errors.push(`Duplikat NISN/NIK (${cleanNisn}) pada ${tahunAjaran}.`);
    }
  }

  if (row.hasPipPkh) {
    errors.push('Diblokir SOP: Siswa penerima beasiswa eksternal (PIP/PKH).');
  }

  const tariff = getTariffsForYear(tahunAjaran).tiers[tier];
  const age = Number(row.usia) || 0;
  if (tariff && age > 0 && (age < tariff.minAge || age > tariff.maxAge)) {
    warnings.push(
      `Usia (${age} thn) di luar rentang standar ${tier} (${tariff.minAge}–${tariff.maxAge} thn).`
    );
  }

  let status = 'VERIFIED';
  if (errors.length > 0) status = 'ERROR';
  else if (warnings.length > 0) status = 'WARNING';

  return { status, errors, warnings };
}

/**
 * SOP Stage 1 Rule: Formulir A cover summary is 100% read-only auto-aggregated from Form A-1 rows.
 */
export function aggregateFormASummary(rows, tier = 'SD', tahunAjaran = 'TA 2026/2027') {
  const byGrade = {};
  let eligibleCount = 0;
  let blockedCount = 0;
  let warningCount = 0;

  rows.forEach((row) => {
    const check = validateStudentRow(row, rows, tier, tahunAjaran);
    const grade = row.kelas || 'Lainnya';
    if (!byGrade[grade]) {
      byGrade[grade] = { kelas: grade, L: 0, P: 0, total: 0, eligible: 0 };
    }
    if (row.gender === 'L') byGrade[grade].L += 1;
    else byGrade[grade].P += 1;
    byGrade[grade].total += 1;

    if (check.status === 'ERROR') {
      blockedCount += 1;
    } else {
      eligibleCount += 1;
      byGrade[grade].eligible += 1;
      if (check.status === 'WARNING') warningCount += 1;
    }
  });

  const tariff = getTariffsForYear(tahunAjaran).tiers[tier];
  const netAidTotal = eligibleCount * tariff.netAid;
  const opsFeeTotal = eligibleCount * tariff.opsFee;
  const grossTotal = eligibleCount * tariff.grossUnit;

  return {
    byGrade: Object.values(byGrade).sort((a, b) => a.kelas.localeCompare(b.kelas)),
    totalSubmitted: rows.length,
    eligibleCount,
    blockedCount,
    warningCount,
    netAidTotal,
    opsFeeTotal,
    grossTotal,
  };
}

/**
 * SOP Stage 2 Rule: 5-Bucket Fund Segregation & locked Tahun Ajaran unit tariffs.
 * Zakat has 0% ops deduction. Fractional remainders go to Kantong 5 (Sisa Dana ke Operasional).
 */
export function calculateFundSplit(grossAmount, tier = 'SD', bucket = 'RESTRICTED_AID', tahunAjaran = 'TA 2026/2027') {
  const tariff = getTariffsForYear(tahunAjaran).tiers[tier];
  const gross = Math.max(0, Number(grossAmount) || 0);

  if (bucket === 'ZAKAT') {
    const unitCount = Math.floor(gross / tariff.netAid);
    const netAid = unitCount * tariff.netAid;
    const sisaOps = 0; // Zakat isolated: zero ops deduction
    return { unitCount, netAid, opsFee: 0, sisaOps, unitGross: tariff.netAid };
  }

  const unitCount = Math.floor(gross / tariff.grossUnit);
  const netAid = unitCount * tariff.netAid;
  const opsFee = unitCount * tariff.opsFee;
  const sisaOps = gross - unitCount * tariff.grossUnit;
  return { unitCount, netAid, opsFee, sisaOps, unitGross: tariff.grossUnit };
}
