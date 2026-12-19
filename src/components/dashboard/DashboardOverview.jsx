import React from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS, PROVINCIAL_STATS } from '../../data/mockGnotaData';
import { formatRupiah } from '../../utils/sopValidators';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Users,
  Receipt,
  School,
  GitCompare,
} from 'lucide-react';

const BUCKET_BAR_COLORS = {
  RESTRICTED_AID: 'bg-[#0E4172]',
  OPS_FEE: 'bg-[#4A6B8A]',
  ZAKAT: 'bg-[#166534]',
  DONASI_UMUM: 'bg-[#B7791F]',
  SISA_OPS: 'bg-[#8C8275]',
};

export default function DashboardOverview() {
  const {
    donations,
    donors,
    memos,
    schools,
    students,
    formE2List,
    liaaList,
    navigateTo,
    tahunAjaran,
    tahap,
    kantongDana,
    setKantongDana,
    featureFlags,
  } = useApp();

  const pendingDonations = donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan');
  const verifiedDonationsCount = donations.length - pendingDonations.length;
  const activeStudents = students.filter((st) => st.statusSiswa !== 'Lulus');
  const allocatedStudentsCount = activeStudents.filter((st) => Boolean(st.allocatedCode)).length;
  const freeStudentsCount = activeStudents.filter((st) => !st.allocatedCode && !st.hasPipPkh).length;

  const totalCollected = donations.reduce((s, d) => s + d.grossNominal, 0);
  const totalNetAid = donations.reduce((s, d) => s + d.netAid, 0);
  const totalOps = donations.reduce((s, d) => s + d.opsFee, 0);
  const totalSisaOps = donations.reduce((s, d) => s + d.sisaOps, 0);
  const disbursedNet = memos
    .filter((m) => m.status === 'Terealisasi')
    .reduce((s, m) => s + m.netAidAmount, 0);
  const disbursedOps = memos
    .filter((m) => m.status === 'Terealisasi')
    .reduce((s, m) => s + m.opsFeeAmount, 0);
  const reservedBalance = totalCollected - (disbursedNet + disbursedOps);

  const verifiedE2Count = formE2List.filter((f) => f.status === 'Terverifikasi').length;
  const closureNum = formE2List.length > 0 ? (verifiedE2Count / formE2List.length) * 100 : 0;
  const closurePct = closureNum.toFixed(1);

  const bucketTotals = {
    RESTRICTED_AID: donations
      .filter((d) => d.bucket === 'RESTRICTED_AID')
      .reduce((s, d) => s + d.netAid, 0),
    OPS_FEE: totalOps,
    ZAKAT: donations.filter((d) => d.bucket === 'ZAKAT').reduce((s, d) => s + d.netAid, 0),
    DONASI_UMUM: donations
      .filter((d) => d.bucket === 'DONASI_UMUM')
      .reduce((s, d) => s + d.netAid, 0),
    SISA_OPS: totalSisaOps,
  };

  const alerts = [
    ...pendingDonations.map((d) => ({
      id: `FIN-${d.id}`,
      severity: 'warning',
      title: `Verifikasi Keuangan Donasi Masuk`,
      code: d.kuitansiNo,
      desc: `${d.donorNama} · ${formatRupiah(d.grossNominal)} (${d.unitCount} AA ${d.tier}) — UTK telah terbit.`,
      target: 'donasi-kuitansi',
    })),
    ...formE2List
      .filter((f) => f.status !== 'Terverifikasi')
      .map((f) => ({
        id: f.id,
        severity: 'error',
        title: `SLA Form E-2 Terlambat (${f.daysElapsed} Hari)`,
        code: f.memoNo,
        desc: `${f.schoolNama} — ${f.returnedCount} paket belum diambil.`,
        target: 'monitoring-e2',
      })),
    ...memos
      .filter((m) => m.status === 'Menunggu TTD & Scan')
      .map((m) => ({
        id: m.id,
        severity: 'warning',
        title: `Memo Ketua Menunggu Scan PDF`,
        code: m.memoNo,
        desc: `${m.schoolNama} · ${formatRupiah(m.netAidAmount)} (${m.studentCount} AA).`,
        target: 'memo-ketua',
      })),
    ...liaaList
      .filter((l) => l.status === 'Terkunci (Menunggu Form E-2)')
      .map((l) => ({
        id: l.id,
        severity: 'info',
        title: `Surat LIAA Menunggu Verifikasi E-2`,
        code: l.liaaNo,
        desc: `${l.schoolNama} perlu menyelesaikan verifikasi Form E-2 sebelum LIAA dicetak.`,
        target: 'surat-liaa',
      })),
  ];

  const moduleShortcuts = [
    {
      label: 'Data OTA / Donatur',
      val: `${donors.length} OTA Aktif`,
      sub: 'Termasuk pendaftaran dari Portal Web',
      tab: 'master-ota',
      icon: Users,
    },
    {
      label: 'Donasi, Verifikasi & UTK',
      val:
        pendingDonations.length > 0
          ? `${pendingDonations.length} Antrean Verifikasi`
          : 'Semua Terverifikasi',
      sub: `${donations.length} UTK & kuitansi diterbitkan`,
      tab: 'donasi-kuitansi',
      icon: Receipt,
      highlight: pendingDonations.length > 0,
    },
    {
      label: 'Pusat Data Sekolah',
      val: `${schools.length} Sekolah · ${freeStudentsCount} Bebas`,
      sub: 'Lokasi mengacu Tabel Master Wilayah',
      tab: 'form-a1-intake',
      icon: School,
    },
    {
      label: 'Alokasi Anak Asuh',
      val: `${allocatedStudentsCount} Teralokasi / ${freeStudentsCount} Bebas`,
      sub: 'Siap cetak Form MKD & ajukan Memo/FPD',
      tab: 'matching-ota',
      icon: GitCompare,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Editorial Executive Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-1">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#0E4172]">
            <span>Akuntabilitas Keuangan</span>
            <span className="text-[#C68B16]" aria-hidden="true">•</span>
            <span className="tabular-nums">{tahunAjaran}</span>
            <span className="text-[#C8C1B4]" aria-hidden="true">/</span>
            <span>{tahap}</span>
          </div>
          <h1 className="font-editorial text-[24px] sm:text-[28px] lg:text-[30px] font-semibold text-[#1C1917] leading-[1.18] tracking-[-0.015em]">
            Ikhtisar Penyaluran &amp; KPI
          </h1>
          <p className="text-[12.5px] sm:text-[13px] text-[#57534E] max-w-2xl leading-relaxed">
            Ringkasan segregasi 5 Kantong Dana, realisasi penyaluran bantuan, kepatuhan SLA Form E-2, dan penutupan Surat LIAA.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <GnotaButton
            variant="secondary"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => navigateTo('dashboard', 'rekonsiliasi-5-kantong')}
          >
            Rekonsiliasi 5 Kantong
          </GnotaButton>
          <GnotaButton
            variant="primary"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => navigateTo('dashboard', 'matching-ota')}
          >
            <span>Buka Matching OTA</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </GnotaButton>
        </div>
      </div>

      {/* Primary Financial Ledger Strip (3 Kolom Rapi — Tidak Pernah Sempit di HP/Laptop) */}
      <section aria-label="Ringkasan Keuangan Utama" className="bg-white border border-[#E6E2D8] rounded-[12px] shadow-1 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#ECE8DF]">
          {/* Dana Terhimpun */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#78716C]">
                Dana Terhimpun
              </span>
              <span className="text-[10.5px] font-semibold text-[#0E4172] bg-[#EEF4FA] px-2 py-0.5 rounded-[4px] tabular-nums whitespace-nowrap shrink-0">
                Bruto
              </span>
            </div>
            <div className="text-[22px] md:text-[19px] lg:text-[21px] xl:text-[25px] font-extrabold text-[#1C1917] tabular-nums tracking-[-0.02em] leading-tight">
              {formatRupiah(totalCollected)}
            </div>
            <div className="text-[11.5px] text-[#57534E] tabular-nums">
              {donations.length} Kuitansi UTK ({verifiedDonationsCount} terverifikasi keuangan)
            </div>
          </div>

          {/* Tersalur (Net Aid) */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#78716C]">
                Tersalur (Net Aid)
              </span>
              <span className="text-[10.5px] font-semibold text-[#166534] bg-[#ECF7F0] px-2 py-0.5 rounded-[4px] whitespace-nowrap shrink-0">
                Terealisasi
              </span>
            </div>
            <div className="text-[22px] md:text-[19px] lg:text-[21px] xl:text-[25px] font-extrabold text-[#166534] tabular-nums tracking-[-0.02em] leading-tight">
              {formatRupiah(disbursedNet)}
            </div>
            <div className="text-[11.5px] text-[#57534E] tabular-nums">
              Operasional terealisasi: {formatRupiah(disbursedOps)}
            </div>
          </div>

          {/* Saldo Cadangan */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 bg-[#FCFBF8] min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#78716C]">
                Saldo Cadangan
              </span>
              <span className="text-[10.5px] font-semibold text-[#9A5B13] bg-[#FDF6E9] px-2 py-0.5 rounded-[4px] whitespace-nowrap shrink-0">
                Siap Alokasi
              </span>
            </div>
            <div className="text-[22px] md:text-[19px] lg:text-[21px] xl:text-[25px] font-extrabold text-[#0E4172] tabular-nums tracking-[-0.02em] leading-tight">
              {formatRupiah(reservedBalance)}
            </div>
            <div className="text-[11.5px] text-[#57534E]">
              Tersedia untuk penempatan di Matching OTA
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Program Health Row: Penerima Aktif & Accountability Closure */}
      <section aria-label="Indikator Program dan Kepatuhan" className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="bg-white border border-[#E6E2D8] rounded-[12px] p-4 sm:p-5 shadow-1 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#78716C]">
              Anak Asuh &amp; Sekolah Aktif
            </span>
            <StatusBadge status="info">Roster Form A-1</StatusBadge>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-[22px] sm:text-[24px] font-extrabold text-[#1C1917] tabular-nums tracking-[-0.02em]">
              {students.length} Anak Asuh
            </span>
            <span className="text-[14px] font-semibold text-[#78716C] tabular-nums">
              di {schools.length} Sekolah Mitra
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#57534E] pt-1 border-t border-[#F0EDE6] tabular-nums">
            <span>
              <strong className="text-[#1C1917]">{allocatedStudentsCount}</strong> sudah teralokasi
            </span>
            <span>
              <strong className="text-[#0E4172]">{freeStudentsCount}</strong> siap dialokasikan
            </span>
            <span className="text-[#78716C]">{tahunAjaran}</span>
          </div>
        </div>

        <div className="bg-white border border-[#E6E2D8] rounded-[12px] p-4 sm:p-5 shadow-1 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#78716C]">
              Penutupan Akuntabilitas (Form E-2)
            </span>
            <StatusBadge status={closureNum >= 80 ? 'verified' : 'warning'}>
              {verifiedE2Count} / {formE2List.length} Terverifikasi
            </StatusBadge>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[22px] sm:text-[24px] font-extrabold text-[#166534] tabular-nums tracking-[-0.02em]">
              {closurePct}%
            </span>
            <span className="text-[11.5px] text-[#57534E] text-right">
              Target kepatuhan LPJ sekolah &le; 30 hari
            </span>
          </div>
          <div className="pt-1">
            <div className="h-2 w-full bg-[#EFECE4] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#166534] rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(closureNum, 4))}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Akses Cepat Modul Operasional (Tanpa Nomor) */}
      <section aria-label="Akses Cepat Modul" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#78716C]">
            Kesiapan Alokasi &amp; Modul Operasional
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {moduleShortcuts.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.tab}
                type="button"
                onClick={() => navigateTo('dashboard', card.tab)}
                className="group text-left bg-white hover:bg-[#FCFBF8] border border-[#E6E2D8] hover:border-[#0E4172]/45 rounded-[10px] p-4 shadow-1 transition-all duration-150 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-[6px] bg-[#F4F1EA] group-hover:bg-[#EEF4FA] text-[#57534E] group-hover:text-[#0E4172] inline-flex items-center justify-center shrink-0 transition-colors">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[12px] font-semibold text-[#57534E] group-hover:text-[#0E4172] truncate transition-colors">
                      {card.label}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A8A29E] group-hover:text-[#0E4172] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <div>
                  <div
                    className={`text-[15px] font-bold tracking-[-0.01em] tabular-nums ${
                      card.highlight ? 'text-[#9A5B13]' : 'text-[#1C1917]'
                    }`}
                  >
                    {card.val}
                  </div>
                  <div className="text-[11.5px] text-[#78716C] mt-0.5 leading-snug">
                    {card.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Baris Tengah: Segregasi 5 Kantong Dana + Antrean Tindak Lanjut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Segregasi 5 Kantong Dana */}
        <section className="lg:col-span-7 bg-white border border-[#E6E2D8] rounded-[12px] p-4 sm:p-5 shadow-1 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 border-b border-[#ECE8DF] pb-3.5">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-[#1C1917]">
                Segregasi 5 Kantong Dana
              </h2>
              <p className="text-[12px] text-[#57534E] mt-0.5">
                Total bruto{' '}
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatRupiah(totalCollected)}
                </span>{' '}
                terpecah otomatis sesuai tarif terkunci {tahunAjaran}.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {kantongDana !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setKantongDana('ALL')}
                  className="text-[11px] font-semibold text-[#0E4172] hover:underline"
                >
                  Tampilkan semua
                </button>
              )}
              <StatusBadge status="verified">100% Rekonsiliasi</StatusBadge>
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(bucketTotals)
              .filter(([key]) => featureFlags.enableZakatAndGeneral || (key !== 'ZAKAT' && key !== 'DONASI_UMUM'))
              .map(([key, amount]) => {
              const pct = totalCollected > 0 ? Math.round((amount / totalCollected) * 100) : 0;
              const info = BUCKET_LABELS[key];
              const isSelected = kantongDana === key;
              const isDimmed = kantongDana !== 'ALL' && !isSelected;

              return (
                <div
                  key={key}
                  className={`rounded-[8px] transition-all duration-150 ${
                    isSelected
                      ? 'p-3 -mx-1 bg-[#EEF4FA]/65 border border-[#C6DAEC]'
                      : isDimmed
                        ? 'opacity-45'
                        : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3 text-[12.5px] mb-1.5">
                    <span className="font-semibold text-[#1C1917] leading-snug">
                      {info.label}
                    </span>
                    <span className="font-bold text-[#1C1917] tabular-nums shrink-0">
                      {formatRupiah(amount)}{' '}
                      <span className="text-[#78716C] font-medium text-[11.5px]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EFECE4] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        BUCKET_BAR_COLORS[key] || 'bg-[#0E4172]'
                      }`}
                      style={{ width: `${Math.max(pct, amount > 0 ? 3 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-3.5 py-2.5 rounded-[8px] bg-[#FAF8F3] border border-[#ECE8DF] flex flex-col xs:flex-row sm:flex-row sm:items-center justify-between gap-1 text-[12px]">
            <span className="text-[#57534E] font-medium">
              Net Aid Tersedia (Kantong 1 + Zakat + Umum)
            </span>
            <span className="font-extrabold text-[#0E4172] tabular-nums text-[14px]">
              {formatRupiah(totalNetAid)}
            </span>
          </div>
        </section>

        {/* Antrean Tindak Lanjut SOP */}
        <section className="lg:col-span-5 bg-white border border-[#E6E2D8] rounded-[12px] p-4 sm:p-5 shadow-1 space-y-3.5">
          <div className="flex items-center justify-between gap-2 border-b border-[#ECE8DF] pb-3.5">
            <h2 className="text-[15px] font-bold text-[#1C1917]">
              Tindak Lanjut &amp; Peringatan
            </h2>
            <StatusBadge status={alerts.length > 0 ? 'warning' : 'verified'}>
              {alerts.length} Item Aktif
            </StatusBadge>
          </div>

          <div className="space-y-2.5">
            {alerts.length === 0 ? (
              <div className="p-4 rounded-[8px] bg-[#ECF7F0] border border-[#C2E5CE] text-[12px] text-[#166534] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Seluruh antrean verifikasi dan kepatuhan SLA telah selesai.</span>
              </div>
            ) : (
              alerts.map((al) => {
                const borderAccent =
                  al.severity === 'error'
                    ? 'border-l-[#9F2B2B]'
                    : al.severity === 'warning'
                      ? 'border-l-[#B7791F]'
                      : 'border-l-[#0E4172]';

                return (
                  <div
                    key={al.id}
                    className={`p-3 sm:p-3.5 rounded-[8px] border border-[#E6E2D8] border-l-[3px] ${borderAccent} bg-[#FCFBF8] hover:bg-[#FAF8F3] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-2.5`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {al.severity === 'error' ? (
                        <AlertCircle className="w-4 h-4 text-[#9F2B2B] shrink-0 mt-0.5" />
                      ) : al.severity === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#0E4172] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[12.5px] font-bold text-[#1C1917] leading-snug">
                          {al.title}
                        </div>
                        {al.code && (
                          <div className="font-mono text-[10.5px] text-[#78716C] break-all">
                            {al.code}
                          </div>
                        )}
                        <div className="text-[11.5px] text-[#57534E] leading-relaxed">
                          {al.desc}
                        </div>
                      </div>
                    </div>
                    <GnotaButton
                      size="xs"
                      variant="secondary"
                      className="w-full sm:w-auto shrink-0"
                      onClick={() => navigateTo('dashboard', al.target)}
                    >
                      Proses
                    </GnotaButton>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Sebaran Penyaluran Nasional per Provinsi (Card di Mobile, Tabel Ledger di Tablet/Laptop) */}
      <section className="bg-white border border-[#E6E2D8] rounded-[12px] shadow-1 overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#ECE8DF] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-[15px] font-bold text-[#1C1917]">
            Sebaran Penyaluran Nasional per Provinsi
          </h2>
          <span className="text-[11.5px] text-[#78716C] tabular-nums">
            Data Agregat Nasional · {tahunAjaran}
          </span>
        </div>

        {/* Tampilan Kartu Mobile (Samsung / iPhone < 768px — Tanpa Scroll Horizontal) */}
        <div className="md:hidden divide-y divide-[#ECE8DF]">
          {PROVINCIAL_STATS.map((row) => (
            <div key={row.provinsi} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-bold text-[#1C1917]">{row.provinsi}</span>
                <StatusBadge status={row.closurePct >= 80 ? 'verified' : 'warning'}>
                  E-2 {row.closurePct.toFixed(1)}%
                </StatusBadge>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11.5px] tabular-nums">
                <div className="bg-[#FAF8F3] rounded-[6px] px-2.5 py-2 border border-[#ECE8DF]">
                  <div className="text-[10px] text-[#78716C] font-medium">Sekolah Mitra</div>
                  <div className="font-bold text-[#1C1917] mt-0.5">{row.sekolah} Sekolah</div>
                </div>
                <div className="bg-[#FAF8F3] rounded-[6px] px-2.5 py-2 border border-[#ECE8DF]">
                  <div className="text-[10px] text-[#78716C] font-medium">Anak Asuh Aktif</div>
                  <div className="font-bold text-[#1C1917] mt-0.5">
                    {row.aaAktif.toLocaleString('id-ID')} AA
                  </div>
                </div>
                <div className="col-span-2 bg-[#FAF8F3] rounded-[6px] px-2.5 py-2 border border-[#ECE8DF] flex items-center justify-between gap-2">
                  <span className="text-[10.5px] text-[#78716C] font-medium">Net Aid Tersalur</span>
                  <span className="font-bold text-[#0E4172] text-[12.5px]">
                    {formatRupiah(row.netTersalur)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tampilan Tabel Ledger (Tablet & Laptop >= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] uppercase tracking-[0.05em]">
                <th className="py-3 px-5 font-semibold">Provinsi</th>
                <th className="py-3 px-4 font-semibold text-right">Sekolah Mitra</th>
                <th className="py-3 px-4 font-semibold text-right">Anak Asuh Aktif</th>
                <th className="py-3 px-4 font-semibold text-right">Net Aid Tersalur</th>
                <th className="py-3 px-5 font-semibold text-right">Closure Form E-2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {PROVINCIAL_STATS.map((row) => (
                <tr key={row.provinsi} className="hover:bg-[#FAF8F3] transition-colors duration-150">
                  <td className="py-3 px-5 font-semibold text-[#1C1917]">{row.provinsi}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#44403C]">
                    {row.sekolah}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#44403C]">
                    {row.aaAktif.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#1C1917]">
                    {formatRupiah(row.netTersalur)}
                  </td>
                  <td className="py-3 px-5 text-right tabular-nums">
                    <StatusBadge status={row.closurePct >= 80 ? 'verified' : 'warning'}>
                      {row.closurePct.toFixed(1)}%
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
