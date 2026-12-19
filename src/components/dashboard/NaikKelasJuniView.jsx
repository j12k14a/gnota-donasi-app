import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { computeJunePromotionPreview } from '../../utils/gnotaMath';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import { GraduationCap, AlertTriangle, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';

function deriveNextTa(taStr = 'TA 2026/2027') {
  const m = String(taStr).match(/(\d{4})\/(\d{4})/);
  if (!m) return 'TA 2027/2028';
  const y1 = Number(m[1]) + 1;
  const y2 = Number(m[2]) + 1;
  return `TA ${y1}/${y2}`;
}

export default function NaikKelasJuniView() {
  const {
    tahunAjaran,
    setTahunAjaran,
    availableYears,
    schools,
    students,
    distributionHistory,
    classPromotions,
    runJuneGradePromotion,
    rollbackJunePromotion,
    navigateTo,
  } = useApp();

  const [fromTa, setFromTa] = useState(tahunAjaran);
  const [toTa, setToTa] = useState(deriveNextTa(tahunAjaran));
  const [lastCompleted, setLastCompleted] = useState(null);

  const schoolMap = useMemo(() => Object.fromEntries(schools.map((s) => [s.npsn, s])), [schools]);
  const hasHistoryForFromTa = distributionHistory.some((h) => h.tahunAjaran === fromTa);

  const previewRows = useMemo(() => {
    return students
      .filter((st) => st.tahunAjaran === fromTa)
      .map((st) => {
        const sch = schoolMap[st.schoolNpsn];
        const tier = sch?.jenjang || 'SD';
        const isBlacklisted = Boolean(sch?.isBlacklisted);
        const sim = computeJunePromotionPreview(st, tier, toTa, isBlacklisted);
        return { student: st, school: sch, tier, isBlacklisted, sim };
      });
  }, [students, schoolMap, fromTa, toTa]);

  const counts = useMemo(() => {
    let promote = 0;
    let graduate = 0;
    let blacklistHold = 0;
    previewRows.forEach((r) => {
      if (r.sim.outcome === 'NAIK_KELAS') promote += 1;
      else if (r.sim.outcome === 'LULUS') graduate += 1;
      else if (r.sim.outcome === 'TERTAHAN_BLACKLIST') blacklistHold += 1;
    });
    return { promote, graduate, blacklistHold };
  }, [previewRows]);

  const handleExecutePromotion = () => {
    runJuneGradePromotion({ fromTa, toTa });
    setLastCompleted({
      fromTa,
      toTa,
      promoted: counts.promote,
      graduated: counts.graduate,
      blacklistHold: counts.blacklistHold,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Proses Naik Kelas Bulan Juni &amp; Pembebasan Data Anak Asuh
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Dilaksanakan tiap Juni setelah Tabel History dibuat: Kelas naik +1 (SD 1–6, SMP 1–3, SMA 1–3), kelas akhir berstatus Lulus, dan anak asuh otomatis dibebaskan dari alokasi sebelumnya agar siap dibantu tahun berikutnya.
          </p>
        </div>
      </div>

      {/* Peringatan Prasyarat History */}
      {!hasHistoryForFromTa && (
        <div className="p-3.5 bg-[#FDF6E9] border border-[#EED3A7] rounded-[8px] text-[#9A5B13] text-[12px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Prasyarat History Tahunan:</strong> Tabel History untuk <strong>{fromTa}</strong> belum di-generate. Disarankan men-generate Tabel History terlebih dahulu sebelum melakukan transisi Naik Kelas Juni.
            </div>
          </div>
          <GnotaButton size="xs" variant="secondary" onClick={() => navigateTo('dashboard', 'history-penyaluran')}>
            Ke Menu History Penyaluran
          </GnotaButton>
        </div>
      )}

      {/* Banner Hasil Eksekusi */}
      {lastCompleted && (
        <div className="p-4 bg-[#ECF7F0] border border-[#C2E5CE] rounded-[8px] text-[#166534] text-[12.5px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Proses Naik Kelas Juni ({lastCompleted.fromTa} → {lastCompleted.toTa}) Berhasil!</div>
              <div>
                {lastCompleted.promoted} siswa naik kelas &amp; berstatus Bebas (siap alokasi), {lastCompleted.graduated} siswa Lulus.
              </div>
            </div>
          </div>
          <GnotaButton
            size="sm"
            variant="primary"
            onClick={() => {
              setTahunAjaran(lastCompleted.toTa);
              navigateTo('dashboard', 'matching-ota');
            }}
          >
            Aktifkan {lastCompleted.toTa} &amp; Alokasi OTA <ArrowRight className="w-3.5 h-3.5" />
          </GnotaButton>
        </div>
      )}

      {/* Panel Kontrol Tahun Ajaran & Eksekusi */}
      <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#78716C] mb-1">Dari Tahun Ajaran</label>
            <select
              value={fromTa}
              onChange={(e) => {
                setFromTa(e.target.value);
                setToTa(deriveNextTa(e.target.value));
              }}
              className="px-3 py-1.5 text-[12px] font-bold border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>
          <ArrowRight className="w-4 h-4 text-[#78716C] mb-2" />
          <div>
            <label className="block text-[11px] font-semibold text-[#78716C] mb-1">Ke Tahun Ajaran Baru</label>
            <input
              type="text"
              value={toTa}
              onChange={(e) => setToTa(e.target.value)}
              className="px-3 py-1.5 text-[12px] font-bold border border-[#ECE8DF] rounded-[4px] bg-white w-36 tabular-nums"
            />
          </div>
        </div>

        <GnotaButton
          variant="primary"
          size="md"
          disabled={counts.promote + counts.graduate === 0}
          onClick={handleExecutePromotion}
        >
          <GraduationCap className="w-4 h-4" />
          Jalankan Proses Naik Kelas Juni ({counts.promote + counts.graduate} Siswa)
        </GnotaButton>
      </div>

      {/* Ringkasan Simulasi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Naik Kelas (+1) &amp; Bebas Alokasi</div>
          <div className="text-[20px] font-extrabold text-[#0E4172] tabular-nums">{counts.promote} Siswa</div>
        </div>
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Tamat / Lulus Jenjang (Kls 6 SD / Kls 3 SMP &amp; SMA)</div>
          <div className="text-[20px] font-extrabold text-[#166534] tabular-nums">{counts.graduate} Siswa</div>
        </div>
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#78716C]">Sekolah Diblokir Form E-2 (Ditahan)</div>
          <div className="text-[20px] font-extrabold text-[#9F2B2B] tabular-nums">{counts.blacklistHold} Siswa</div>
        </div>
      </div>

      {/* Preview Table Sebelum -> Sesudah */}
      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E6E2D8] bg-[#FAF8F3] font-bold text-[13px] text-[#1C1917] flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-[#0E4172]" />
          Pratinjau Transisi Siswa ({fromTa} → {toTa})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] font-bold">
                <th className="py-2.5 px-4">Nama Anak Asuh &amp; Sekolah</th>
                <th className="py-2.5 px-4">Jenjang</th>
                <th className="py-2.5 px-4">Kelas Sebelum ({fromTa})</th>
                <th className="py-2.5 px-4">Kelas Sesudah ({toTa})</th>
                <th className="py-2.5 px-4">Status Alokasi Baru</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {previewRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#78716C]">
                    Tidak ada siswa aktif tersisa pada {fromTa} (sudah naik kelas ke tahun berikutnya).
                  </td>
                </tr>
              ) : (
                previewRows.map(({ student, school, tier, sim }) => (
                  <tr key={student.id} className="hover:bg-[#EEF4FA]/40">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-[#1C1917]">{student.nama}</div>
                      <div className="text-[10.5px] text-[#78716C]">{school?.nama || student.schoolNpsn}</div>
                    </td>
                    <td className="py-2.5 px-4 font-semibold">{tier}</td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {student.kelas} ({student.usia} thn) · {student.allocatedCode ? `OTA: ${student.allocatedCode}` : 'Bebas'}
                    </td>
                    <td className="py-2.5 px-4 font-bold tabular-nums text-[#0E4172]">
                      {sim.nextKelas} ({sim.nextUsia} thn)
                    </td>
                    <td className="py-2.5 px-4">
                      {sim.outcome === 'LULUS' || sim.outcome === 'SUDAH_LULUS' ? (
                        <StatusBadge status="neutral">Lulus ({tier})</StatusBadge>
                      ) : sim.outcome === 'TERTAHAN_BLACKLIST' ? (
                        <StatusBadge status="danger">Sekolah Diblokir E-2</StatusBadge>
                      ) : (
                        <StatusBadge status="verified">Bebas — Siap Dibantu {toTa}</StatusBadge>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Riwayat Batch Naik Kelas & Rollback (PRD FR-33) */}
      {classPromotions.length > 0 && (
        <div className="bg-white border border-[#E6E2D8] rounded-[10px] shadow-1 overflow-hidden">
          <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6E2D8] flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-[#1C1917]">Riwayat Batch Naik Kelas &amp; Pembatalan (Rollback)</h2>
            <span className="text-[11px] text-[#78716C] tabular-nums">{classPromotions.length} Batch</span>
          </div>
          <div className="divide-y divide-[#ECE8DF] text-[12px]">
            {classPromotions.map((batch) => (
              <div key={batch.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#1C1917] tabular-nums">
                    {batch.id} · {batch.fromTa} → {batch.toTa}
                  </div>
                  <div className="text-[11px] text-[#57534E]">
                    Oleh {batch.executedBy} ({batch.executedAt}) · {batch.promotedCount} naik kelas, {batch.graduatedCount} lulus
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={batch.status === 'Dibatalkan' ? 'warning' : 'verified'}>
                    {batch.status}
                  </StatusBadge>
                  {batch.status !== 'Dibatalkan' && (
                    <GnotaButton size="xs" variant="danger" onClick={() => rollbackJunePromotion(batch.id)}>
                      <RefreshCw className="w-3 h-3" /> Rollback Batch
                    </GnotaButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
