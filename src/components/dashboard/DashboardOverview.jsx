import React from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS, PROVINCIAL_STATS } from '../../data/mockGnotaData';
import { formatRupiah } from '../../utils/sopValidators';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import {
  Wallet,
  ArrowUpRight,
  Lock,
  GraduationCap,
  FileCheck2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export default function DashboardOverview() {
  const { donations, donors, memos, schools, students, formE2List, liaaList, navigateTo, tahunAjaran, tahap } = useApp();

  const pendingDonations = donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan');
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
  const closurePct =
    formE2List.length > 0 ? ((verifiedE2Count / formE2List.length) * 100).toFixed(1) : '0.0';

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
      title: `Donasi Masuk Menunggu Verifikasi Keuangan (${d.kuitansiNo})`,
      desc: `${d.donorNama} · ${formatRupiah(d.grossNominal)} (${d.unitCount} AA ${d.tier}) — UTK telah terbit.`,
      target: 'donasi-kuitansi',
    })),
    ...formE2List
      .filter((f) => f.status !== 'Terverifikasi')
      .map((f) => ({
        id: f.id,
        severity: 'error',
        title: `SLA Form E-2 Terlambat (${f.daysElapsed} Hari)`,
        desc: `${f.schoolNama} (${f.memoNo}) — ${f.returnedCount} paket belum diambil.`,
        target: 'monitoring-e2',
      })),
    ...memos
      .filter((m) => m.status === 'Menunggu TTD & Scan')
      .map((m) => ({
        id: m.id,
        severity: 'warning',
        title: `Memo Ketua Menunggu Scan PDF (${m.memoNo})`,
        desc: `${m.schoolNama} · ${formatRupiah(m.netAidAmount)} (${m.studentCount} AA).`,
        target: 'memo-ketua',
      })),
    ...liaaList
      .filter((l) => l.status === 'Terkunci (Menunggu Form E-2)')
      .map((l) => ({
        id: l.id,
        severity: 'info',
        title: `Surat LIAA Terkunci (${l.liaaNo})`,
        desc: `Menunggu verifikasi Form E-2 ${l.schoolNama} sebelum dapat dicetak.`,
        target: 'surat-liaa',
      })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Command Center — Akuntabilitas Keuangan ({tahunAjaran} · {tahap})
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Ringkasan eksekutif 5 Kantong Dana, realisasi penyaluran, kepatuhan SLA Form E-2, dan penutupan Surat LIAA.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <GnotaButton variant="secondary" size="sm" onClick={() => navigateTo('dashboard', 'rekonsiliasi-5-kantong')}>
            Lihat Rekonsiliasi 5 Kantong
          </GnotaButton>
          <GnotaButton variant="primary" size="sm" onClick={() => navigateTo('dashboard', 'matching-ota')}>
            Buka Matching OTA ↔ Sekolah
            <ArrowRight className="w-3.5 h-3.5" />
          </GnotaButton>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
            <span>DANA TERHIMPUN (COLLECTED)</span>
            <Wallet className="w-4 h-4 text-[#0059a4]" />
          </div>
          <div className="text-[20px] font-bold text-[#1e293b] tabular-nums">{formatRupiah(totalCollected)}</div>
          <div className="text-[11px] text-[#64748b] tabular-nums">
            {donations.length} Kuitansi UTK Terverifikasi
          </div>
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
            <span>TERSALUR (NET AID / OPS)</span>
            <ArrowUpRight className="w-4 h-4 text-[#15803d]" />
          </div>
          <div className="text-[20px] font-bold text-[#1e293b] tabular-nums">{formatRupiah(disbursedNet)}</div>
          <div className="text-[11px] text-[#64748b] tabular-nums">
            + Ops Terealisasi: {formatRupiah(disbursedOps)}
          </div>
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
            <span>SALDO CADANGAN (RESERVED)</span>
            <Lock className="w-4 h-4 text-[#0070cc]" />
          </div>
          <div className="text-[20px] font-bold text-[#1e293b] tabular-nums">{formatRupiah(reservedBalance)}</div>
          <div className="text-[11px] text-[#64748b] tabular-nums">
            Siap dialokasikan di Matching OTA
          </div>
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
            <span>ANAK ASUH / SEKOLAH AKTIF</span>
            <GraduationCap className="w-4 h-4 text-[#0059a4]" />
          </div>
          <div className="text-[20px] font-bold text-[#1e293b] tabular-nums">
            {students.length} AA / {schools.length} Sekolah
          </div>
          <div className="text-[11px] text-[#64748b] tabular-nums">
            Roster Form A-1 TA 2026/2027
          </div>
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-4 shadow-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
            <span>ACCOUNTABILITY CLOSURE</span>
            <FileCheck2 className="w-4 h-4 text-[#15803d]" />
          </div>
          <div className="text-[20px] font-bold text-[#15803d] tabular-nums">{closurePct}%</div>
          <div className="text-[11px] text-[#64748b] tabular-nums">
            {verifiedE2Count} dari {formE2List.length} Form E-2 Terverifikasi
          </div>
        </div>
      </div>

      {/* Strip Kesiapan Alokasi: OTA -> Donasi & UTK -> Form A1 & Wilayah -> Alokasi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            step: '1. Data OTA / Donatur',
            val: `${donors.length} OTA Aktif`,
            sub: 'Termasuk pendaftaran dari Portal Web',
            tab: 'master-ota',
          },
          {
            step: '2. Donasi, Verifikasi Keuangan & UTK',
            val: pendingDonations.length > 0 ? `${pendingDonations.length} Antrean Verifikasi` : 'Semua Terverifikasi',
            sub: `${donations.length} UTK & Kuitansi sudah diterbitkan`,
            tab: 'donasi-kuitansi',
          },
          {
            step: '3. Pusat Data Sekolah (Form A-1 & Wilayah)',
            val: `${schools.length} Sekolah · ${freeStudentsCount} Siswa Bebas`,
            sub: 'Lokasi memakai Tabel Master Wilayah baku',
            tab: 'form-a1-intake',
          },
          {
            step: '4. Alokasi Anak Asuh (OTA ↔ Siswa)',
            val: `${allocatedStudentsCount} Teralokasi / ${freeStudentsCount} Bebas`,
            sub: 'Siap cetak Form MKD & ajukan Memo/FPD',
            tab: 'matching-ota',
          },
        ].map((card) => (
          <button
            key={card.tab}
            type="button"
            onClick={() => navigateTo('dashboard', card.tab)}
            className="text-left bg-[#f8fafc] hover:bg-[#eff6ff] border border-[#cbd5e1] hover:border-[#0059a4] rounded-[8px] p-3.5 transition-all"
          >
            <div className="text-[11px] font-bold text-[#0059a4]">{card.step}</div>
            <div className="text-[14px] font-extrabold text-[#1e293b] mt-0.5">{card.val}</div>
            <div className="text-[11px] text-[#64748b] mt-0.5">{card.sub}</div>
          </button>
        ))}
      </div>

      {/* Middle Row: 5-Bucket Fund Flow + SOP Alert Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 5-Bucket Fund Flow */}
        <div className="lg:col-span-7 bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
            <div>
              <h2 className="text-[14px] font-bold text-[#1e293b]">
                Aliran &amp; Segregasi 5 Kantong Dana (SOP Akuntansi GNOTA)
              </h2>
              <p className="text-[11px] text-[#64748b]">
                Total Bruto {formatRupiah(totalCollected)} terpecah otomatis sesuai tarif terkunci {tahunAjaran}.
              </p>
            </div>
            <StatusBadge status="verified">100% Rekonsiliasi</StatusBadge>
          </div>

          <div className="space-y-3">
            {Object.entries(bucketTotals).map(([key, amount]) => {
              const pct = totalCollected > 0 ? Math.round((amount / totalCollected) * 100) : 0;
              const info = BUCKET_LABELS[key];
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-[#1e293b]">{info.label}</span>
                    <span className="font-bold text-[#1e293b] tabular-nums">
                      {formatRupiah(amount)} <span className="text-[#64748b] font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#f1f5f9] rounded-[4px] overflow-hidden">
                    <div
                      className={`h-full rounded-[4px] transition-all duration-150 ${
                        key === 'ZAKAT'
                          ? 'bg-[#15803d]'
                          : key === 'OPS_FEE' || key === 'SISA_OPS'
                            ? 'bg-[#0070cc]'
                            : 'bg-[#0059a4]'
                      }`}
                      style={{ width: `${Math.max(pct, amount > 0 ? 3 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-2 border-t border-[#e5e7eb] flex items-center justify-between text-[11px] text-[#64748b]">
            <span>Net Aid Tersedia (Kantong 1 + Zakat + Umum):</span>
            <span className="font-bold text-[#1e293b] tabular-nums">{formatRupiah(totalNetAid)}</span>
          </div>
        </div>

        {/* SOP Alert Feed */}
        <div className="lg:col-span-5 bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-1 space-y-3">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
            <h2 className="text-[14px] font-bold text-[#1e293b]">SOP Alert Feed &amp; Tindak Lanjut</h2>
            <StatusBadge status={alerts.length > 0 ? 'warning' : 'verified'}>
              {alerts.length} Item Aktif
            </StatusBadge>
          </div>

          <div className="space-y-2.5">
            {alerts.map((al) => (
              <div
                key={al.id}
                className="p-3 rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#f0f7ff] hover:border-[#7cc3fd] transition-all duration-150 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {al.severity === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-[#b91c1c] shrink-0 mt-0.5" />
                  ) : al.severity === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#0059a4] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#1e293b]">{al.title}</div>
                    <div className="text-[11px] text-[#64748b]">{al.desc}</div>
                  </div>
                </div>
                <GnotaButton
                  size="xs"
                  variant="secondary"
                  onClick={() => navigateTo('dashboard', al.target)}
                >
                  Proses
                </GnotaButton>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Provincial Breakdown Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#e5e7eb] flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-[#1e293b]">Sebaran Penyaluran Nasional per Provinsi</h2>
          <span className="text-[11px] text-[#64748b]">Data Agregat Nasional {tahunAjaran}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
                <th className="py-2.5 px-4 font-semibold">Provinsi</th>
                <th className="py-2.5 px-4 font-semibold text-right">Sekolah Mitra</th>
                <th className="py-2.5 px-4 font-semibold text-right">Anak Asuh Aktif</th>
                <th className="py-2.5 px-4 font-semibold text-right">Net Aid Tersalur</th>
                <th className="py-2.5 px-4 font-semibold text-right">Closure Form E-2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {PROVINCIAL_STATS.map((row) => (
                <tr key={row.provinsi} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                  <td className="py-2.5 px-4 font-semibold text-[#1e293b]">{row.provinsi}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums">{row.sekolah}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    {row.aaAktif.toLocaleString('id-ID')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold tabular-nums">
                    {formatRupiah(row.netTersalur)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    <StatusBadge status={row.closurePct >= 80 ? 'verified' : 'warning'}>
                      {row.closurePct.toFixed(1)}%
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
