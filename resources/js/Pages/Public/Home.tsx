import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { HeartHandshake, Users, ShieldCheck, ArrowRight } from 'lucide-react';

interface PackageRate {
  id: number;
  academic_year: string;
  level: 'SD' | 'SMP' | 'SMA';
  net_aid: number;
  ops_fee: number;
  total_price: number;
}

interface Impact {
  students: number;
  schools: number;
  provinces: number;
}

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const fiveSteps = [
  { step: '1', title: 'Pilih paket & donasi', desc: 'Tentukan jenjang SD, SMP, atau SMA dan jumlah anak asuh.' },
  { step: '2', title: 'Verifikasi Keuangan', desc: 'Tim Keuangan memvalidasi dana masuk sebelum menerbitkan dokumen.' },
  { step: '3', title: 'Terbit UTK & Kuitansi', desc: 'Dokumen resmi bernomor atomik dapat dicek keasliannya.' },
  { step: '4', title: 'Penyaluran & Form E-2', desc: 'Bantuan disalurkan ke sekolah; Form E-2 wajib kembali bertanda tangan.' },
  { step: '5', title: 'Laporan LIAA', desc: 'Setelah Form E-2 sah, Laporan Identitas Anak Asuh (LIAA) dibuka untuk OTA.' },
];

export default function Home({ rates, impact }: { rates: PackageRate[]; impact?: Impact }) {
  const [selectedLevel, setSelectedLevel] = useState<'SD' | 'SMP' | 'SMA'>('SD');
  const [count, setCount] = useState<number>(1);

  const activeRate = rates.find((r) => r.level === selectedLevel) ?? rates[0];
  const total = activeRate ? activeRate.total_price * count : 0;
  const aidPct = activeRate ? Math.round((activeRate.net_aid / activeRate.total_price) * 100) : 90;
  const opsPct = 100 - aidPct;

  return (
    <PublicLayout>
      <Head title="Beranda" />

      {/* 1. Hero Section — Deep Blue #104B82 matching gn-ota.or.id */}
      <section className="relative overflow-hidden bg-gnota-navy text-white py-16 sm:py-20 px-4 sm:px-6">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-gnota-blue/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-gnota-yellow/15 blur-3xl" />
        <div className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-gnota-yellow px-4 py-1 text-xs font-extrabold text-gnota-yellowText">
              Yayasan Lembaga GNOTA
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.12] tracking-tight">
              Selamat Datang di Yayasan Lembaga GNOTA
            </h1>
            <p className="text-white/90 text-base sm:text-lg leading-relaxed max-w-xl">
              Bantuan sekecil apapun, besar artinya. Satu donasi, satu anak, tetap sekolah melalui Program Satu Demi Satu.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/donasi"
                className="inline-flex items-center justify-center rounded-full bg-gnota-yellow px-6 py-3 text-sm font-extrabold text-gnota-yellowText hover:brightness-95 transition shadow-sm"
              >
                Donasi Sekarang
              </Link>
              <Link
                href="/akuntabilitas"
                className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white hover:bg-white/10 transition"
              >
                Cara menjadi OTA
              </Link>
            </div>
          </div>

          <div className="liquid-glass p-6 sm:p-8 space-y-5 text-gnota-text">
            <div>
              <h2 className="font-extrabold text-xl text-gnota-navy">Hitung donasi</h2>
              <p className="text-xs text-gnota-muted mt-0.5">Estimasi sesuai tarif paket aktif tahun ajaran berjalan.</p>
            </div>
            <div className="flex gap-2">
              {rates.map((r) => (
                <button
                  key={r.level}
                  type="button"
                  onClick={() => setSelectedLevel(r.level)}
                  className={`flex-1 rounded-full py-2.5 text-sm font-bold border transition-all duration-200 ease-expressive ${
                    selectedLevel === r.level
                      ? 'bg-gnota-blue text-white border-gnota-blue shadow-sm'
                      : 'bg-white text-gnota-text border-gnota-border hover:bg-gnota-chip'
                  }`}
                >
                  {r.level}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="child-count" className="block text-sm font-semibold text-gnota-muted mb-1.5">
                Jumlah anak
              </label>
              <input
                id="child-count"
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-2xl border border-gnota-border bg-white px-4 py-3 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-gnota-blue"
              />
            </div>
            <div className="liquid-glass-inner p-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-gnota-muted">Total donasi</span>
              <span className="text-2xl font-extrabold text-gnota-blue tabular-nums">{formatRupiah(total)}</span>
            </div>
            <Link href={`/donasi?level=${selectedLevel}&count=${count}`} className="btn-primary w-full">
              Lanjut berdonasi
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Quick Action Bar — 3 items matching gn-ota.or.id */}
      <section className="bg-white border-b border-gnota-border/60 py-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6 text-center">
          <Link href="/donasi" className="group flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-gnota-surface transition">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gnota-chip text-gnota-blue">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-gnota-blue px-5 py-2 text-sm font-bold text-white group-hover:bg-gnota-navy transition">
              Donasi Sekarang
            </span>
          </Link>

          <Link href="/akuntabilitas" className="group flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-gnota-surface transition">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gnota-chip text-gnota-blue">
              <Users className="h-6 w-6" />
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-gnota-blue px-5 py-2 text-sm font-bold text-white group-hover:bg-gnota-navy transition">
              Cara menjadi OTA
            </span>
          </Link>

          <Link href="/cek-dokumen" className="group flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-gnota-surface transition">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gnota-chip text-gnota-blue">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-gnota-blue px-5 py-2 text-sm font-bold text-white group-hover:bg-gnota-navy transition">
              Cek Dokumen
            </span>
          </Link>
        </div>
      </section>

      {/* 3. Potensi Anak Indonesia Section with Yellow Highlight Pill */}
      <section className="bg-white py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold text-gnota-navy">Potensi Anak Indonesia</h2>
            <p className="inline-block rounded-lg bg-gnota-yellow px-3 py-1 text-base font-extrabold text-gnota-yellowText">
              Cerdas, Semangat, dan Ceria
            </p>
            <p className="text-gnota-muted leading-relaxed">
              Setiap anak berhak mendapatkan pendidikan dasar yang layak. Melalui Program Satu Demi Satu, donasi Anda disalurkan secara terverifikasi dan akuntabel langsung ke siswa melalui sekolah mitra resmi.
            </p>
          </div>
          <div className="rounded-[24px] bg-gnota-surface p-6 sm:p-8 space-y-4 border border-gnota-border/60">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-lg text-gnota-navy">Ke mana donasi Anda pergi?</h3>
              <span className="text-xs font-bold rounded-full bg-white px-3 py-1 text-gnota-navy border border-gnota-border">
                Paket {activeRate?.level ?? 'SD'}
              </span>
            </div>
            <div className="w-full h-5 rounded-full overflow-hidden flex bg-white border border-gnota-border/60">
              <div className="bg-gnota-blue h-full transition-all duration-300 ease-expressive" style={{ width: `${aidPct}%` }} />
              <div className="bg-gnota-yellow h-full transition-all duration-300 ease-expressive" style={{ width: `${opsPct}%` }} />
            </div>
            <div className="flex flex-wrap gap-6 text-sm tabular-nums">
              <p className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-gnota-blue inline-block" />
                <span>Hak bersih anak: <strong>{aidPct}%</strong> ({formatRupiah(activeRate?.net_aid ?? 0)})</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-gnota-yellow inline-block border border-gnota-border" />
                <span>Operasional: <strong>{opsPct}%</strong> ({formatRupiah(activeRate?.ops_fee ?? 0)})</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pencapaian Kami — Full-bleed #1C64A6 matching gn-ota.or.id */}
      <section className="bg-gnota-blue text-white py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold">Pencapaian Kami</h2>
              <p className="text-white/85 text-sm mt-1">Data agregat penyaluran yang telah dikunci tanpa menampilkan identitas anak.</p>
            </div>
            <Link
              href="/penyaluran"
              className="inline-flex items-center gap-2 rounded-full bg-gnota-yellow px-5 py-2.5 text-sm font-extrabold text-gnota-yellowText hover:brightness-95 transition self-start sm:self-auto"
            >
              History Penyaluran <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 text-center">
            <div className="rounded-[24px] bg-white/10 border border-white/20 p-6">
              <p className="text-4xl font-extrabold tabular-nums">{impact?.students ?? 0}</p>
              <p className="text-sm font-semibold text-white/90 mt-2">Anak Dibantu</p>
            </div>
            <div className="rounded-[24px] bg-white/10 border border-white/20 p-6">
              <p className="text-4xl font-extrabold tabular-nums">{impact?.schools ?? 0}</p>
              <p className="text-sm font-semibold text-white/90 mt-2">Sekolah Mitra</p>
            </div>
            <div className="rounded-[24px] bg-white/10 border border-white/20 p-6">
              <p className="text-4xl font-extrabold tabular-nums">{impact?.provinces ?? 0}</p>
              <p className="text-sm font-semibold text-white/90 mt-2">Provinsi Jangkauan</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Peran GNOTA & Paket per Jenjang */}
      <section id="paket" className="bg-white py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-gnota-navy">Peran GNOTA & Paket Bantuan</h2>
            <p className="inline-block rounded-lg bg-gnota-yellow px-3 py-1 text-base font-extrabold text-gnota-yellowText">
              Mendampingi Mereka Meraih Cita-Cita
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {rates.map((rate) => (
              <div key={rate.id} className="card space-y-4">
                <span className="inline-block rounded-full bg-gnota-chip px-3.5 py-1 text-xs font-bold text-gnota-blue">
                  Jenjang {rate.level}
                </span>
                <p className="text-3xl font-extrabold text-gnota-blue tabular-nums">
                  {formatRupiah(rate.total_price)}
                </p>
                <div className="text-sm text-gnota-muted space-y-2 border-t border-gnota-border pt-4 tabular-nums">
                  <p className="flex justify-between">
                    <span>Hak bersih anak</span>
                    <span className="font-semibold text-gnota-text">{formatRupiah(rate.net_aid)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Biaya operasional</span>
                    <span className="font-semibold text-gnota-text">{formatRupiah(rate.ops_fee)}</span>
                  </p>
                </div>
                <Link href={`/donasi?level=${rate.level}&count=1`} className="btn-primary w-full">
                  Pilih {rate.level}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Aktivitas / 5 Langkah Donasi sampai Laporan (#F4F4F4) */}
      <section className="bg-gnota-bg py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-3xl font-extrabold text-gnota-navy">Alur Donasi Sampai Laporan</h2>
            <Link
              href="/akuntabilitas"
              className="inline-flex items-center justify-center rounded-full bg-gnota-yellow px-5 py-2.5 text-sm font-extrabold text-gnota-yellowText hover:brightness-95 transition self-start sm:self-auto"
            >
              Lihat Semua Tahap
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {fiveSteps.map((s) => (
              <div key={s.step} className="rounded-[20px] bg-white p-5 border border-gnota-border/70 space-y-2 shadow-sm">
                <span className="inline-flex w-8 h-8 items-center justify-center rounded-full bg-gnota-blue text-xs font-extrabold text-white">
                  {s.step}
                </span>
                <h3 className="font-extrabold text-sm text-gnota-navy">{s.title}</h3>
                <p className="text-xs text-gnota-muted leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
