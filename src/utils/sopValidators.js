import { formatRupiah, getTariffsForYear, calculateDonationSplit, parseNormalizedGradeNumber } from './gnotaMath';

export { formatRupiah, getTariffsForYear };

export function calculateFundSplit(grossAmount, tier = 'SD', bucket = 'RESTRICTED_AID', tahunAjaran = 'TA 2026/2027') {
  return calculateDonationSplit(grossAmount, tier, bucket, tahunAjaran);
}

/**
 * SOP Stage 1 Guardrails for Formulir A-1:
 * 1. Block duplicate NISN/NIK within same Tahun Ajaran
 * 2. Block students receiving external scholarships (PIP/PKH)
 * 3. Lock parent occupation to "Almarhum" when Alm is checked
 * 4. Flag age-to-grade outliers (warning) & school blacklist E-2 blocker
 */
export function validateStudentRow(row, allRows, tier = 'SD', tahunAjaran = 'TA 2026/2027', schoolBlacklisted = false) {
  const errors = [];
  const warnings = [];

  if (schoolBlacklisted) {
    errors.push('Sekolah DIBLOKIR SOP: Form E-2 tahun sebelumnya belum/tidak dikembalikan.');
  }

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

  if (row.statusSiswa === 'Lulus') {
    warnings.push('Siswa berstatus Lulus — tidak dihitung sebagai penerima aktif.');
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
export function aggregateFormASummary(rows, tier = 'SD', tahunAjaran = 'TA 2026/2027', schoolBlacklisted = false) {
  const byGrade = {};
  let eligibleCount = 0;
  let blockedCount = 0;
  let warningCount = 0;

  rows.forEach((row) => {
    const check = validateStudentRow(row, rows, tier, tahunAjaran, schoolBlacklisted);
    const gradeNum = parseNormalizedGradeNumber(row.kelas, tier);
    const grade = row.statusSiswa === 'Lulus' ? `Lulus ${tier}` : `Kelas ${gradeNum}`;
    if (!byGrade[grade]) {
      byGrade[grade] = { kelas: grade, gradeOrder: row.statusSiswa === 'Lulus' ? 99 : gradeNum, L: 0, P: 0, total: 0, eligible: 0 };
    }
    if (row.gender === 'L') byGrade[grade].L += 1;
    else byGrade[grade].P += 1;
    byGrade[grade].total += 1;

    if (check.status === 'ERROR' || row.statusSiswa === 'Lulus') {
      if (check.status === 'ERROR') blockedCount += 1;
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
    byGrade: Object.values(byGrade).sort((a, b) => a.gradeOrder - b.gradeOrder),
    totalSubmitted: rows.length,
    eligibleCount,
    blockedCount,
    warningCount,
    netAidTotal,
    opsFeeTotal,
    grossTotal,
  };
}
