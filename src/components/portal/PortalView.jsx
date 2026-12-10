import React, { useState, useEffect } from 'react';
import { useApp, updateUrlParams } from '../../context/AppContext';
import { calculateDonationSplit, formatRupiah } from '../../utils/gnotaMath';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import DonationModal from '../public/DonationModal';
import {
  CheckCircle2,
  ShieldCheck,
  Search,
  Lock,
  ArrowRight,
  HeartHandshake,
  History,
  Menu,
  X,
  FileSearch,
  Layers,
  GraduationCap,
  Heart,
  School,
} from 'lucide-react';

export default function PortalView() {
  const {
    donations,
    liaaList,
    schools,
    students,
    distributionHistory,
    tahunAjaran,
    urlVerifyCode,
    setUrlVerifyCode,
    navigateTo,
    buildPageUrl,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(Boolean(urlVerifyCode));
  const [verifyInput, setVerifyInput] = useState(urlVerifyCode || '');
  const [simTier, setSimTier] = useState('SD');
  const [simBucket, setSimBucket] = useState('RESTRICTED_AID');
  const [simAmount, setSimAmount] = useState(2500000);
  const [donationModal, setDonationModal] = useState({ open: false, config: null });

  useEffect(() => {
    if (urlVerifyCode) {
      setVerifyInput(urlVerifyCode);
      setVerifyModalOpen(true);
    }
  }, [urlVerifyCode]);

  // Buka DonationModal otomatis jika URL mengandung ?donasi=1&jenjang=...&nominal=...
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('donasi') === '1') {
      const jenjangParam = params.get('jenjang');
      const validTier = jenjangParam === 'SMP' || jenjangParam === 'SMA' ? jenjangParam : 'SD';
      const nomParam = Number(params.get('nominal')) || undefined;
      setDonationModal({ open: true, config: { tier: validTier, nominal: nomParam } });
    }
  }, []);

  const publishedHistory = distributionHistory.filter((h) => h.publishedToWeb);
  const simSplit = calculateDonationSplit(simAmount, simTier, simBucket, tahunAjaran);
  const verifiedSchools = schools.filter((s) => !s.isBlacklisted);
  const activeStudentsCount = students.filter((st) => st.statusSiswa !== 'Lulus').length;

  const openDonationModal = (config = null) => {
    setMobileMenuOpen(false);
    setDonationModal({ open: true, config });
  };

  // Pencarian Kuitansi / UTK / LIAA terverifikasi tanpa membocorkan data pribadi penuh anak asuh
  const matchedReceipt = verifyInput.trim()
    ? donations.find(
        (d) =>
          d.kuitansiNo.toLowerCase().includes(verifyInput.trim().toLowerCase()) ||
          d.utkNo.toLowerCase().includes(verifyInput.trim().toLowerCase()) ||
          d.kodeAlokasi.toLowerCase() === verifyInput.trim().toLowerCase()
      )
    : null;

  const matchedLiaa = verifyInput.trim()
    ? liaaList.find((l) => l.liaaNo.toLowerCase().includes(verifyInput.trim().toLowerCase()))
    : null;

  const openVerify = (prefill = '') => {
    setVerifyInput(prefill);
    setVerifyModalOpen(true);
    updateUrlParams({ page: 'portal', verify: prefill || undefined });
  };

  const closeVerify = () => {
    setVerifyModalOpen(false);
    setUrlVerifyCode('');
    updateUrlParams({ page: 'portal', verify: undefined });
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    navigateTo('public', 'overview', id);
  };

  const maskDonor = (name = '') => {
    if (name.length <= 8) return name;
    return `${name.slice(0, 8)}*** (Identitas Terlindungi)`;
  };

  const tierPackages = [
    {
      tier: 'SD',
      title: 'Satu Demi Satu untuk SD/MI',
      gross: 250000,
      net: 225000,
      schoolsCount: verifiedSchools.filter((s) => s.jenjang === 'SD').length,
      desc: 'Seragam sekolah, sepatu, tas, dan perlengkapan tulis dasar siswa SD Kelas 1–6.',
    },
    {
      tier: 'SMP',
      title: 'Satu Demi Satu untuk SMP/MTs',
      gross: 300000,
      net: 275000,
      schoolsCount: verifiedSchools.filter((s) => s.jenjang === 'SMP').length,
      desc: 'Perlengkapan belajar lengkap agar siswa SMP Kelas 1–3 tidak putus sekolah.',
    },
    {
      tier: 'SMA',
      title: 'Satu Demi Satu untuk SMA/SMK',
      gross: 450000,
      net: 425000,
      schoolsCount: verifiedSchools.filter((s) => s.jenjang === 'SMA').length,
      desc: 'Dukungan pendidikan menengah atas dan kejuruan untuk siswa SMA/SMK Kelas 1–3.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] overflow-x-hidden">
      {/* Banner Privasi & Akreditasi Resmi */}
      <div className="bg-[#0059a4] text-white text-[11px] py-1.5 px-4 text-center font-medium">
        Yayasan Gerakan Nasional Orang Tua Asuh (GNOTA) · Terakreditasi A Kemensos RI · Data Anak Asuh &amp; Donatur Dilindungi Secara Internal
      </div>

      {/* Header Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e5e7eb]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./logo-gnota.png"
              alt="Logo Resmi GNOTA"
              className="w-10 h-10 rounded-full object-cover bg-white shrink-0 border border-[#e2e8f0]"
            />
            <div className="min-w-0">
              <div className="font-extrabold text-[15px] text-[#0059a4] tracking-tight truncate">GNOTA</div>
              <div className="text-[10.5px] text-[#64748b] truncate">Gerakan Nasional Orang Tua Asuh</div>
            </div>
          </div>

          <nav aria-label="Navigasi Portal Publik" className="hidden lg:flex items-center gap-5 text-[12.5px] font-semibold text-[#475569]">
            <a href="#beranda" onClick={(e) => { e.preventDefault(); scrollToSection('beranda'); }} className="hover:text-[#0059a4]">Beranda</a>
            <a href="#paket-donasi" onClick={(e) => { e.preventDefault(); scrollToSection('paket-donasi'); }} className="hover:text-[#0059a4]">Paket Donasi</a>
            <a href="#alur-sop" onClick={(e) => { e.preventDefault(); scrollToSection('alur-sop'); }} className="hover:text-[#0059a4]">Alur 10 Langkah</a>
            <a href="#history-web" onClick={(e) => { e.preventDefault(); scrollToSection('history-web'); }} className="hover:text-[#0059a4]">History Penyaluran</a>
          </nav>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <GnotaButton size="sm" variant="secondary" onClick={() => openVerify('24601/BDH/PP/VII/2026')}>
              <FileSearch className="w-3.5 h-3.5" /> Cek Kuitansi / LIAA
            </GnotaButton>
            <a
              href={buildPageUrl({ page: 'dashboard', menu: 'overview' })}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('dashboard', 'overview');
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-[6px] border border-[#cbd5e1] bg-white hover:bg-[#f8fafc] text-[#1e293b] text-[12px] font-bold transition-colors"
            >
              Dashboard Staf
            </a>
            <GnotaButton size="sm" variant="primary" onClick={() => openDonationModal({ tier: 'SD', nominal: 250000 })}>
              <Heart className="w-3.5 h-3.5 fill-current" /> Beri Donasi
            </GnotaButton>
          </div>

          {/* Mobile Hamburger */}
          <div className="sm:hidden flex items-center gap-1.5">
            <GnotaButton size="xs" variant="primary" onClick={() => openDonationModal({ tier: 'SD', nominal: 250000 })}>
              <Heart className="w-3 h-3 fill-current" /> Donasi
            </GnotaButton>
            <button
              type="button"
              aria-label="Buka Menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-[6px] border border-[#e2e8f0] text-[#1e293b]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-[#e5e7eb] bg-white px-4 py-3 space-y-2 text-[13px]">
            <button type="button" onClick={() => scrollToSection('beranda')} className="block w-full text-left py-1.5 font-semibold">Beranda</button>
            <button type="button" onClick={() => scrollToSection('paket-donasi')} className="block w-full text-left py-1.5 font-semibold">Paket Donasi &amp; Sekolah</button>
            <button type="button" onClick={() => scrollToSection('alur-sop')} className="block w-full text-left py-1.5 font-semibold">Alur 10 Langkah SOP</button>
            <button type="button" onClick={() => scrollToSection('history-web')} className="block w-full text-left py-1.5 font-semibold">History Penyaluran Tahunan</button>
            <div className="pt-2 flex flex-col gap-2">
              <GnotaButton size="sm" variant="primary" className="w-full" onClick={() => openDonationModal({ tier: 'SD', nominal: 250000 })}>
                <Heart className="w-3.5 h-3.5 fill-current" /> Beri Donasi Sekarang
              </GnotaButton>
              <GnotaButton size="sm" variant="secondary" className="w-full" onClick={() => { setMobileMenuOpen(false); openVerify(''); }}>
                Cek Kuitansi / LIAA
              </GnotaButton>
              <GnotaButton size="sm" variant="secondary" className="w-full" onClick={() => { setMobileMenuOpen(false); navigateTo('dashboard', 'overview'); }}>
                Masuk Dashboard Staf
              </GnotaButton>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="beranda" className="bg-gradient-to-br from-[#f0f7ff] via-white to-[#fffbeb] border-b border-[#e5e7eb] py-10 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eff6ff] border border-[#bfdbfe] text-[#0059a4] text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              PROGRAM DONASI PENDIDIKAN {tahunAjaran}
            </div>
            <h1 className="text-[28px] sm:text-[40px] font-extrabold text-[#0f172a] leading-tight tracking-tight">
              Satu Demi Satu Membantu Anak Indonesia{' '}
              <span className="text-[#0059a4]">Tetap Bersekolah</span>
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#475569] leading-relaxed max-w-2xl">
              Jadilah Orang Tua Asuh (OTA). Donasi Anda langsung tercatat di sistem GNOTA, langsung terbit Surat Ucapan Terima Kasih (UTK) &amp; Kuitansi resmi, diverifikasi Tim Keuangan, dan dialokasikan ke sekolah terdata Form A-1 oleh Tim Pusat Data.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GnotaButton variant="primary" size="md" onClick={() => openDonationModal({ tier: 'SD', nominal: 250000 })}>
                <Heart className="w-4 h-4 fill-current" /> Beri Donasi Sekarang
              </GnotaButton>
              <GnotaButton variant="secondary" size="md" onClick={() => openVerify('24601/BDH/PP/VII/2026')}>
                <Search className="w-4 h-4" /> Cek Kuitansi / UTK / LIAA
              </GnotaButton>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-4 shadow-1">
              <div className="text-[11px] font-bold text-[#64748b] uppercase">Cakupan Provinsi</div>
              <div className="text-[24px] font-extrabold text-[#0059a4] tabular-nums mt-1">{publishedHistory[0]?.totalProvinsi || 22} Provinsi</div>
              <div className="text-[11px] text-[#64748b] mt-0.5">Master Wilayah Tetap</div>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-4 shadow-1">
              <div className="text-[11px] font-bold text-[#64748b] uppercase">Sekolah &amp; Calon AA</div>
              <div className="text-[24px] font-extrabold text-[#1e293b] tabular-nums mt-1">{verifiedSchools.length} Sekolah</div>
              <div className="text-[11px] text-[#15803d] font-semibold mt-0.5">{activeStudentsCount} Anak Terdata Form A-1</div>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-4 shadow-1">
              <div className="text-[11px] font-bold text-[#64748b] uppercase">Paket SD / SMP / SMA</div>
              <div className="text-[19px] font-extrabold text-[#1e293b] tabular-nums mt-1">250rb · 300rb · 450rb</div>
              <div className="text-[11px] text-[#15803d] font-semibold mt-0.5">Langsung terbit UTK &amp; Kuitansi</div>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-[10px] p-4 shadow-1">
              <div className="text-[11px] font-bold text-[#64748b] uppercase">Transaksi Terhimpun</div>
              <div className="text-[24px] font-extrabold text-[#0059a4] tabular-nums mt-1">{donations.length} Donasi</div>
              <div className="text-[11px] text-[#64748b] mt-0.5">Sinkron dengan Dashboard Staf</div>
            </div>
          </div>
        </div>
      </section>

      {/* Paket Donasi per Jenjang (SD / SMP / SMA) */}
      <section id="paket-donasi" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-extrabold text-[#1e293b]">Pilih Paket Orang Tua Asuh ({tahunAjaran})</h2>
            <p className="text-[13px] text-[#64748b]">Klik paket di bawah untuk mengisi donasi, langsung mendapatkan Surat UTK &amp; Kuitansi, serta masuk antrean alokasi Tim Program.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
            <School className="w-3.5 h-3.5 text-[#0059a4]" /> Sekolah mitra diverifikasi oleh Pusat Data memakai Master Wilayah tetap
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tierPackages.map((pkg) => (
            <div key={pkg.tier} className="bg-white border border-[#e5e7eb] rounded-[10px] p-5 shadow-1 flex flex-col justify-between space-y-4 hover:border-[#0059a4] transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge status="info">Jenjang {pkg.tier}</StatusBadge>
                  <span className="text-[11px] font-semibold text-[#64748b] tabular-nums">{pkg.schoolsCount} Sekolah Form A-1</span>
                </div>
                <h3 className="text-[16px] font-extrabold text-[#1e293b]">{pkg.title}</h3>
                <p className="text-[12px] text-[#475569] leading-relaxed">{pkg.desc}</p>
              </div>
              <div className="pt-3 border-t border-[#e5e7eb] space-y-3">
                <div>
                  <div className="text-[11px] text-[#64748b]">Mulai dari (1 Tahun Ajaran / Anak)</div>
                  <div className="text-[22px] font-extrabold text-[#0059a4] tabular-nums">{formatRupiah(pkg.gross)}</div>
                  <div className="text-[11px] text-[#15803d] font-semibold">
                    Hak bersih anak: {formatRupiah(pkg.net)} + Ops Rp 25.000
                  </div>
                </div>
                <GnotaButton
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => openDonationModal({ tier: pkg.tier, nominal: pkg.gross })}
                >
                  <HeartHandshake className="w-3.5 h-3.5" /> Pilih Paket {pkg.tier} &amp; Donasi
                </GnotaButton>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kalkulator Transparansi 5 Kantong Dana */}
      <section id="paket" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-5 sm:p-8 shadow-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0059a4] uppercase">
              <Layers className="w-3.5 h-3.5" /> Simulasi Transparansi 5 Kantong Dana
            </div>
            <h2 className="text-[22px] font-extrabold text-[#1e293b]">
              Hitung Otomatis Jumlah Anak Asuh &amp; Biaya Operasional
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#64748b] mb-1">Jenjang</label>
                <select
                  value={simTier}
                  onChange={(e) => setSimTier(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e2e8f0] rounded-[6px] text-[12.5px] font-semibold bg-white"
                >
                  <option value="SD">SD / MI</option>
                  <option value="SMP">SMP / MTs</option>
                  <option value="SMA">SMA / SMK</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#64748b] mb-1">Kantong</label>
                <select
                  value={simBucket}
                  onChange={(e) => setSimBucket(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e2e8f0] rounded-[6px] text-[12.5px] font-semibold bg-white"
                >
                  <option value="RESTRICTED_AID">Bantuan AA Reguler</option>
                  <option value="ZAKAT">Zakat (0% Ops)</option>
                  <option value="DONASI_UMUM">Donasi Umum</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#64748b] mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  step={50000}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#e2e8f0] rounded-[6px] text-[12.5px] font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#f8fafc] border border-[#e2e8f0] rounded-[10px] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-2.5">
              <span className="text-[12px] font-semibold text-[#64748b]">Dampak Pendidikan ({simTier})</span>
              <span className="text-[20px] font-extrabold text-[#0059a4] tabular-nums">{simSplit.unitCount} Anak Asuh</span>
            </div>
            <div className="space-y-1.5 text-[12.5px] tabular-nums">
              <div className="flex justify-between">
                <span>1. Hak Bersih Anak Asuh / Zakat</span>
                <span className="font-bold text-[#15803d]">{formatRupiah(simSplit.netAid)}</span>
              </div>
              <div className="flex justify-between">
                <span>2. Biaya Operasional Penyaluran</span>
                <span className="font-bold">{formatRupiah(simSplit.opsFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>3. Sisa Pecahan ke Operasional</span>
                <span className="font-bold">{formatRupiah(simSplit.sisaOps)}</span>
              </div>
            </div>
            <div className="pt-2">
              <GnotaButton
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => openDonationModal({ tier: simTier, bucket: simBucket, nominal: simAmount })}
              >
                Donasi dengan Konfigurasi Ini ({formatRupiah(simAmount)}) <ArrowRight className="w-3.5 h-3.5" />
              </GnotaButton>
            </div>
          </div>
        </div>
      </section>

      {/* Transparansi 10 Langkah SOP GNOTA */}
      <section id="alur-sop" className="bg-white border-y border-[#e5e7eb] py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-extrabold text-[#1e293b]">Alur Akuntabilitas 10 Langkah GNOTA</h2>
              <p className="text-[13px] text-[#64748b]">Setiap rupiah melalui verifikasi berlapis antara Tim Fundraising, Keuangan, Pusat Data, Sekolah, dan OTA.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#991b1b] bg-[#fef2f2] border border-[#fecaca] px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" /> Privasi PII Anak Asuh &amp; Donatur Terjaga
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-[12px]">
            {[
              ['1. Input Data OTA', 'Fundraising mendata identitas Donatur/OTA & Kode Alokasi (termasuk dari Portal Online).'],
              ['2. Verifikasi Keuangan & UTK', 'Keuangan memverifikasi dana masuk, & langsung terbit Surat UTK + Kuitansi.'],
              ['3. Form A-1 & Master Wilayah', 'Pusat Data mencari & mencatat sekolah/siswa memakai tabel Provinsi–Kab–Kecamatan baku.'],
              ['4. Alokasi Anak Asuh', 'Setelah data OTA, donasi & anak tersedia, dilakukan alokasi ke siswa non-PIP.'],
              ['5. Form MKD, Memo & FPD', 'Cetak MKD pengajuan dana (FPD) ke Keuangan & persetujuan Ketua.'],
              ['6. Cetak Form E-2', 'Daftar 12 kolom dicetak untuk TTD basah di sekolah penerima.'],
              ['7. Audit Kembali E-2 & LPJ', 'Bukti foto & nota wajib kembali; sekolah lalai otomatis diblokir.'],
              ['8. Surat LIAA ke OTA', 'Laporan identitas & bukti serah terima dikirim khusus ke donatur.'],
              ['9. History Penyaluran Web', 'Rekap non-PII dipublikasikan sebagai sejarah penyaluran tahunan.'],
              ['10. Naik Kelas Juni', 'Siswa naik kelas otomatis (SD 1-6, SMP/SMA 1-3) & siap dibantu lagi.'],
            ].map(([title, desc]) => (
              <div key={title} className="p-3.5 rounded-[8px] border border-[#e5e7eb] bg-[#f8fafc]">
                <div className="font-bold text-[#0059a4] mb-1">{title}</div>
                <div className="text-[#475569] text-[11.5px] leading-snug">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEP 9: TABEL HISTORY PENYALURAN PUBLIK (NON-PII) */}
      <section id="history-web" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0059a4] uppercase mb-1">
              <History className="w-3.5 h-3.5" /> Laporan Publik Teragregasi (Langkah 9)
            </div>
            <h2 className="text-[22px] font-extrabold text-[#1e293b]">
              History Penyaluran Bantuan Pendidikan per Tahun Ajaran
            </h2>
          </div>
          <StatusBadge status="verified">
            <GraduationCap className="w-3.5 h-3.5" /> Terbuka untuk Publik (Tanpa Data Pribadi)
          </StatusBadge>
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-[10px] shadow-1 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b] text-[11px] font-bold uppercase">
                  <th className="py-3 px-4">Tahun Ajaran</th>
                  <th className="py-3 px-4 text-right">Provinsi &amp; Sekolah</th>
                  <th className="py-3 px-4 text-right">Anak Asuh (SD / SMP / SMA)</th>
                  <th className="py-3 px-4 text-right">Total Tersalurkan</th>
                  <th className="py-3 px-4 text-right">Kepatuhan LPJ E-2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                {publishedHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f0f7ff]/40">
                    <td className="py-3.5 px-4 font-extrabold text-[#0059a4]">{row.tahunAjaran}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-bold text-[#1e293b]">{row.totalSekolah} Sekolah</span>
                      <div className="text-[11px] text-[#64748b]">{row.totalProvinsi} Provinsi</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-extrabold text-[#1e293b]">{row.totalSiswa.toLocaleString('id-ID')} Siswa</span>
                      <div className="text-[11px] text-[#64748b]">
                        SD {row.siswaSD} · SMP {row.siswaSMP} · SMA {row.siswaSMA}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-[#15803d]">
                      {formatRupiah(row.totalDana)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <StatusBadge status="verified">{row.closureE2Pct}% Valid E-2</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f172a] text-slate-300 py-8 px-4 sm:px-6 text-[12px]">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-9 h-9 rounded-full object-cover bg-white shrink-0" />
            <div>
              <div className="font-bold text-white">Yayasan Lembaga Gerakan Nasional Orang Tua Asuh (YLGN-OTA)</div>
              <div className="text-[11px] text-slate-400">Sistem Manajemen Donasi &amp; Akuntabilitas Penyaluran Pendidikan Indonesia</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigateTo('dashboard', 'overview')} className="text-blue-300 hover:text-white font-semibold">
              Masuk Dashboard Staf →
            </button>
          </div>
        </div>
      </footer>

      {/* Modal Form Donasi Publik -> Langsung Terbit UTK & Kuitansi */}
      <DonationModal
        isOpen={donationModal.open}
        initialConfig={donationModal.config}
        onClose={() => setDonationModal({ open: false, config: null })}
      />

      {/* Modal Verifikasi Kuitansi & Surat LIAA */}
      {verifyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[10px] shadow-2 border border-[#e5e7eb] w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e5e7eb] flex items-center justify-between bg-[#f8fafc]">
              <h3 className="text-[14px] font-bold text-[#1e293b]">Verifikasi Keaslian Kuitansi / UTK / LIAA</h3>
              <button type="button" onClick={closeVerify} className="p-1 text-[#64748b] hover:bg-slate-200 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-[12.5px]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder="Contoh: 24601/BDH/PP/VII/2026 atau 330/PP/YLGN-OTA/VIII/2026"
                  className="flex-1 px-3 py-2 border border-[#cbd5e1] rounded-[6px] text-[12px]"
                />
                <GnotaButton size="sm" variant="primary" onClick={() => openVerify(verifyInput)}>
                  Cek
                </GnotaButton>
              </div>

              {matchedReceipt ? (
                <div className="p-4 rounded-[8px] bg-[#f0fdf4] border border-[#86efac] space-y-1.5">
                  <div className="font-bold text-[#166534] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Kuitansi / UTK Terdaftar Resmi
                  </div>
                  <div>Nomor Kuitansi: <strong>{matchedReceipt.kuitansiNo}</strong></div>
                  <div>Nomor UTK: <strong>{matchedReceipt.utkNo}</strong></div>
                  <div>Donatur: <strong>{maskDonor(matchedReceipt.donorNama)}</strong></div>
                  <div>Nominal: <strong className="tabular-nums">{formatRupiah(matchedReceipt.grossNominal)}</strong> ({matchedReceipt.unitCount} AA {matchedReceipt.tier})</div>
                  <div>Status Keuangan: <strong>{matchedReceipt.verifikasiKeuangan}</strong></div>
                </div>
              ) : matchedLiaa ? (
                <div className="p-4 rounded-[8px] bg-[#f0fdf4] border border-[#86efac] space-y-1.5">
                  <div className="font-bold text-[#166534] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Surat LIAA Terverifikasi Form E-2
                  </div>
                  <div>Nomor LIAA: <strong>{matchedLiaa.liaaNo}</strong></div>
                  <div>Donatur: <strong>{maskDonor(matchedLiaa.donorNama)}</strong></div>
                  <div>Status: <strong>{matchedLiaa.status}</strong> (Ref E-2: {matchedLiaa.e2Id})</div>
                </div>
              ) : verifyInput.trim() ? (
                <div className="p-4 rounded-[8px] bg-[#fffbeb] border border-[#fde68a] text-[#92400e]">
                  Nomor dokumen <strong>{verifyInput}</strong> tidak ditemukan pada arsip aktif simulasi.
                </div>
              ) : (
                <div className="text-[11.5px] text-[#64748b]">
                  Masukkan nomor Kuitansi, nomor UTK, atau nomor Surat LIAA untuk memvalidasi keaslian dokumen GNOTA.
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="text-[#64748b]">Coba cepat:</span>
                <button type="button" onClick={() => setVerifyInput('24601/BDH/PP/VII/2026')} className="text-[#0059a4] underline">
                  24601/BDH/PP/VII/2026
                </button>
                <span>·</span>
                <button type="button" onClick={() => setVerifyInput('330/PP/YLGN-OTA/VIII/2026')} className="text-[#0059a4] underline">
                  330/PP/YLGN-OTA/VIII/2026
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
