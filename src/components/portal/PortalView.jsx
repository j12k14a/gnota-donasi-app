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
    featureFlags,
    navigateTo,
    buildPageUrl,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(Boolean(urlVerifyCode));
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [manualDonateInfoOpen, setManualDonateInfoOpen] = useState(false);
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
    if (!featureFlags.enableOnlineDonationPreview) {
      setManualDonateInfoOpen(true);
      return;
    }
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
    <div className="min-h-[100dvh] bg-[#F6F5F0] text-[#1C1917] overflow-x-clip">
      {/* Banner Privasi & Akreditasi Resmi */}
      <div className="bg-[#0B2545] text-[#F4F1EA] text-[11px] py-1.5 px-4 text-center font-medium border-b-2 border-[#C68B16]">
        Yayasan Gerakan Nasional Orang Tua Asuh (GNOTA) · Terakreditasi A Kemensos RI · Data Anak Asuh &amp; Donatur Dilindungi Secara Internal
      </div>

      {/* Header Navbar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E6E2D8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./logo-gnota.png"
              alt="Logo Resmi GNOTA"
              className="w-10 h-10 rounded-full object-cover bg-white shrink-0 border border-[#DFDBD0] shadow-1"
            />
            <div className="min-w-0">
              <div className="font-editorial font-semibold text-[17px] text-[#0E4172] leading-tight tracking-[-0.01em] truncate">
                Yayasan GNOTA
              </div>
              <div className="text-[10.5px] text-[#57534E] truncate">Gerakan Nasional Orang Tua Asuh</div>
            </div>
          </div>

          <nav aria-label="Navigasi Portal Publik" className="hidden lg:flex items-center gap-6 text-[13px] font-semibold text-[#57534E]">
            <a href="#beranda" onClick={(e) => { e.preventDefault(); scrollToSection('beranda'); }} className="hover:text-[#0E4172] transition-colors">Beranda</a>
            <a href="#paket-donasi" onClick={(e) => { e.preventDefault(); scrollToSection('paket-donasi'); }} className="hover:text-[#0E4172] transition-colors">Paket Donasi</a>
            <a href="#alur-sop" onClick={(e) => { e.preventDefault(); scrollToSection('alur-sop'); }} className="hover:text-[#0E4172] transition-colors">Alur Akuntabilitas</a>
            <a href="#history-web" onClick={(e) => { e.preventDefault(); scrollToSection('history-web'); }} className="hover:text-[#0E4172] transition-colors">History Penyaluran</a>
            <button type="button" onClick={() => setLegalModalOpen(true)} className="hover:text-[#0E4172] transition-colors">Legal &amp; Privasi</button>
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
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-[6px] border border-[#DFDBD0] bg-white hover:bg-[#F2EFE8] text-[#1C1917] text-[12px] font-semibold transition-colors shadow-1"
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
              className="w-9 h-9 inline-flex items-center justify-center rounded-[7px] border border-[#DFDBD0] bg-white text-[#1C1917]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-[#E6E2D8] bg-[#FAF8F3] px-4 py-3 space-y-2 text-[13px]">
            <button type="button" onClick={() => scrollToSection('beranda')} className="block w-full text-left py-1.5 font-semibold text-[#1C1917]">Beranda</button>
            <button type="button" onClick={() => scrollToSection('paket-donasi')} className="block w-full text-left py-1.5 font-semibold text-[#1C1917]">Paket Donasi &amp; Sekolah</button>
            <button type="button" onClick={() => scrollToSection('alur-sop')} className="block w-full text-left py-1.5 font-semibold text-[#1C1917]">Alur Akuntabilitas</button>
            <button type="button" onClick={() => scrollToSection('history-web')} className="block w-full text-left py-1.5 font-semibold text-[#1C1917]">History Penyaluran Tahunan</button>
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
      <section id="beranda" className="bg-[#FAF8F3] border-b border-[#E6E2D8] py-10 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#EEF4FA] border border-[#C6DAEC] text-[#0E4172] text-[11px] font-bold tracking-[0.04em]">
              <ShieldCheck className="w-3.5 h-3.5" />
              PROGRAM DONASI PENDIDIKAN {tahunAjaran}
            </div>
            <h1 className="font-editorial text-[30px] sm:text-[42px] font-semibold text-[#1C1917] leading-[1.12] tracking-[-0.02em]">
              Satu Demi Satu Membantu Anak Indonesia{' '}
              <span className="text-[#0E4172] italic">Tetap Bersekolah</span>
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#57534E] leading-relaxed max-w-2xl">
              Jadilah Orang Tua Asuh (OTA). Donasi Anda langsung tercatat di sistem GNOTA, langsung terbit Surat Ucapan Terima Kasih (UTK) &amp; Kuitansi resmi, diverifikasi Tim Keuangan, dan dialokasikan ke sekolah terdata Form A-1 oleh Tim Pusat Data.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
              <GnotaButton variant="primary" size="md" onClick={() => openDonationModal({ tier: 'SD', nominal: 250000 })}>
                <Heart className="w-4 h-4 fill-current" /> Beri Donasi Sekarang
              </GnotaButton>
              <GnotaButton variant="secondary" size="md" onClick={() => openVerify('24601/BDH/PP/VII/2026')}>
                <Search className="w-4 h-4" /> Cek Kuitansi / UTK / LIAA
              </GnotaButton>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-white border border-[#E6E2D8] rounded-[10px] p-4 shadow-1">
              <div className="text-[10.5px] font-bold text-[#78716C] uppercase tracking-[0.05em]">Cakupan Provinsi</div>
              <div className="text-[22px] sm:text-[24px] font-extrabold text-[#0E4172] tabular-nums mt-1">{publishedHistory[0]?.totalProvinsi || 22} Provinsi</div>
              <div className="text-[11px] text-[#57534E] mt-0.5">Master Wilayah Tetap</div>
            </div>
            <div className="bg-white border border-[#E6E2D8] rounded-[10px] p-4 shadow-1">
              <div className="text-[10.5px] font-bold text-[#78716C] uppercase tracking-[0.05em]">Sekolah &amp; Calon AA</div>
              <div className="text-[22px] sm:text-[24px] font-extrabold text-[#1C1917] tabular-nums mt-1">{verifiedSchools.length} Sekolah</div>
              <div className="text-[11px] text-[#166534] font-semibold mt-0.5">{activeStudentsCount} Anak Terdata Form A-1</div>
            </div>
            <div className="bg-white border border-[#E6E2D8] rounded-[10px] p-4 shadow-1">
              <div className="text-[10.5px] font-bold text-[#78716C] uppercase tracking-[0.05em]">Paket SD / SMP / SMA</div>
              <div className="text-[17px] sm:text-[19px] font-extrabold text-[#1C1917] tabular-nums mt-1">250rb · 300rb · 450rb</div>
              <div className="text-[11px] text-[#166534] font-semibold mt-0.5">Langsung terbit UTK &amp; Kuitansi</div>
            </div>
            <div className="bg-white border border-[#E6E2D8] rounded-[10px] p-4 shadow-1">
              <div className="text-[10.5px] font-bold text-[#78716C] uppercase tracking-[0.05em]">Transaksi Terhimpun</div>
              <div className="text-[22px] sm:text-[24px] font-extrabold text-[#0E4172] tabular-nums mt-1">{donations.length} Donasi</div>
              <div className="text-[11px] text-[#57534E] mt-0.5">Sinkron dengan Dashboard Staf</div>
            </div>
          </div>
        </div>
      </section>

      {/* Paket Donasi per Jenjang (SD / SMP / SMA) */}
      <section id="paket-donasi" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-extrabold text-[#1C1917]">Pilih Paket Orang Tua Asuh ({tahunAjaran})</h2>
            <p className="text-[13px] text-[#78716C]">Klik paket di bawah untuk mengisi donasi, langsung mendapatkan Surat UTK &amp; Kuitansi, serta masuk antrean alokasi Tim Program.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#57534E]">
            <School className="w-3.5 h-3.5 text-[#0E4172]" /> Sekolah mitra diverifikasi oleh Pusat Data memakai Master Wilayah tetap
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tierPackages.map((pkg) => (
            <div key={pkg.tier} className="bg-white border border-[#E6E2D8] rounded-[10px] p-5 shadow-1 flex flex-col justify-between space-y-4 hover:border-[#0E4172] transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge status="info">Jenjang {pkg.tier}</StatusBadge>
                  <span className="text-[11px] font-semibold text-[#78716C] tabular-nums">{pkg.schoolsCount} Sekolah Form A-1</span>
                </div>
                <h3 className="text-[16px] font-extrabold text-[#1C1917]">{pkg.title}</h3>
                <p className="text-[12px] text-[#57534E] leading-relaxed">{pkg.desc}</p>
              </div>
              <div className="pt-3 border-t border-[#E6E2D8] space-y-3">
                <div>
                  <div className="text-[11px] text-[#78716C]">Mulai dari (1 Tahun Ajaran / Anak)</div>
                  <div className="text-[22px] font-extrabold text-[#0E4172] tabular-nums">{formatRupiah(pkg.gross)}</div>
                  <div className="text-[11px] text-[#166534] font-semibold">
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
        <div className="bg-white border border-[#E6E2D8] rounded-[12px] p-5 sm:p-8 shadow-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0E4172] uppercase">
              <Layers className="w-3.5 h-3.5" /> Simulasi Transparansi 5 Kantong Dana
            </div>
            <h2 className="text-[22px] font-extrabold text-[#1C1917]">
              Hitung Otomatis Jumlah Anak Asuh &amp; Biaya Operasional
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#78716C] mb-1">Jenjang</label>
                <select
                  value={simTier}
                  onChange={(e) => setSimTier(e.target.value)}
                  className="w-full px-3 py-2 border border-[#ECE8DF] rounded-[6px] text-[12.5px] font-semibold bg-white"
                >
                  <option value="SD">SD / MI</option>
                  <option value="SMP">SMP / MTs</option>
                  <option value="SMA">SMA / SMK</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#78716C] mb-1">Kantong</label>
                <select
                  value={simBucket}
                  onChange={(e) => setSimBucket(e.target.value)}
                  className="w-full px-3 py-2 border border-[#ECE8DF] rounded-[6px] text-[12.5px] font-semibold bg-white"
                >
                  <option value="RESTRICTED_AID">Bantuan AA Reguler</option>
                  {featureFlags.enableZakatAndGeneral && (
                    <>
                      <option value="ZAKAT">Zakat (0% Ops)</option>
                      <option value="DONASI_UMUM">Donasi Umum</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#78716C] mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  step={50000}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#ECE8DF] rounded-[6px] text-[12.5px] font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#FAF8F3] border border-[#ECE8DF] rounded-[10px] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#ECE8DF] pb-2.5">
              <span className="text-[12px] font-semibold text-[#78716C]">Dampak Pendidikan ({simTier})</span>
              <span className="text-[20px] font-extrabold text-[#0E4172] tabular-nums">{simSplit.unitCount} Anak Asuh</span>
            </div>
            <div className="space-y-1.5 text-[12.5px] tabular-nums">
              <div className="flex justify-between">
                <span>1. Hak Bersih Anak Asuh / Zakat</span>
                <span className="font-bold text-[#166534]">{formatRupiah(simSplit.netAid)}</span>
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
      <section id="alur-sop" className="bg-white border-y border-[#E6E2D8] py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-extrabold text-[#1C1917]">Alur Akuntabilitas 10 Langkah GNOTA</h2>
              <p className="text-[13px] text-[#78716C]">Setiap rupiah melalui verifikasi berlapis antara Tim Fundraising, Keuangan, Pusat Data, Sekolah, dan OTA.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#9F2B2B] bg-[#FCF0F0] border border-[#F0C2C2] px-3 py-1 rounded-full">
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
              <div key={title} className="p-3.5 rounded-[8px] border border-[#E6E2D8] bg-[#FAF8F3]">
                <div className="font-bold text-[#0E4172] mb-1">{title}</div>
                <div className="text-[#57534E] text-[11.5px] leading-snug">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEP 9: TABEL HISTORY PENYALURAN PUBLIK (NON-PII) */}
      <section id="history-web" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0E4172] uppercase mb-1">
              <History className="w-3.5 h-3.5" /> Laporan Publik Teragregasi (Langkah 9)
            </div>
            <h2 className="text-[22px] font-extrabold text-[#1C1917]">
              History Penyaluran Bantuan Pendidikan per Tahun Ajaran
            </h2>
          </div>
          <StatusBadge status="verified">
            <GraduationCap className="w-3.5 h-3.5" /> Terbuka untuk Publik (Tanpa Data Pribadi)
          </StatusBadge>
        </div>

        <div className="bg-white border border-[#E6E2D8] rounded-[10px] shadow-1 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#FAF8F3] border-b border-[#ECE8DF] text-[#78716C] text-[11px] font-bold uppercase">
                  <th className="py-3 px-4">Tahun Ajaran</th>
                  <th className="py-3 px-4 text-right">Provinsi &amp; Sekolah</th>
                  <th className="py-3 px-4 text-right">Anak Asuh (SD / SMP / SMA)</th>
                  <th className="py-3 px-4 text-right">Total Tersalurkan</th>
                  <th className="py-3 px-4 text-right">Kepatuhan LPJ E-2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF] tabular-nums">
                {publishedHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-[#EEF4FA]/40">
                    <td className="py-3.5 px-4 font-extrabold text-[#0E4172]">{row.tahunAjaran}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-bold text-[#1C1917]">{row.totalSekolah} Sekolah</span>
                      <div className="text-[11px] text-[#78716C]">{row.totalProvinsi} Provinsi</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-extrabold text-[#1C1917]">{row.totalSiswa.toLocaleString('id-ID')} Siswa</span>
                      <div className="text-[11px] text-[#78716C]">
                        SD {row.siswaSD} · SMP {row.siswaSMP} · SMA {row.siswaSMA}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-[#166534]">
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
      <footer className="bg-[#0B2545] text-[#D8D3C8] py-8 px-4 sm:px-6 text-[12px] border-t-2 border-[#C68B16]">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-9 h-9 rounded-full object-cover bg-white shrink-0" />
            <div>
              <div className="font-editorial text-[15px] font-semibold text-white">Yayasan Lembaga Gerakan Nasional Orang Tua Asuh (YLGN-OTA)</div>
              <div className="text-[11px] text-[#A8B8CA]">Sistem Manajemen Donasi &amp; Akuntabilitas Penyaluran Pendidikan Indonesia</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setLegalModalOpen(true)} className="text-[#D8D3C8] hover:text-white font-medium underline underline-offset-2 transition-colors">
              Kebijakan Privasi (UU PDP), Syarat &amp; Akreditasi
            </button>
            <button type="button" onClick={() => navigateTo('dashboard', 'overview')} className="text-[#E9C46A] hover:text-white font-semibold transition-colors">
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
          <div className="bg-white rounded-[10px] shadow-2 border border-[#E6E2D8] w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E6E2D8] flex items-center justify-between bg-[#FAF8F3]">
              <h3 className="text-[14px] font-bold text-[#1C1917]">Verifikasi Keaslian Kuitansi / UTK / LIAA</h3>
              <button type="button" onClick={closeVerify} className="p-1 text-[#78716C] hover:bg-slate-200 rounded">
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
                  className="flex-1 px-3 py-2 border border-[#DFDBD0] rounded-[6px] text-[12px]"
                />
                <GnotaButton size="sm" variant="primary" onClick={() => openVerify(verifyInput)}>
                  Cek
                </GnotaButton>
              </div>

              {matchedReceipt ? (
                <div className="p-4 rounded-[8px] bg-[#ECF7F0] border border-[#C2E5CE] space-y-1.5">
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
                <div className="p-4 rounded-[8px] bg-[#ECF7F0] border border-[#C2E5CE] space-y-1.5">
                  <div className="font-bold text-[#166534] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Surat LIAA Terverifikasi Form E-2
                  </div>
                  <div>Nomor LIAA: <strong>{matchedLiaa.liaaNo}</strong></div>
                  <div>Donatur: <strong>{maskDonor(matchedLiaa.donorNama)}</strong></div>
                  <div>Status: <strong>{matchedLiaa.status}</strong> (Ref E-2: {matchedLiaa.e2Id})</div>
                </div>
              ) : verifyInput.trim() ? (
                <div className="p-4 rounded-[8px] bg-[#FDF6E9] border border-[#EED3A7] text-[#9A5B13]">
                  Nomor dokumen <strong>{verifyInput}</strong> tidak ditemukan pada arsip aktif simulasi.
                </div>
              ) : (
                <div className="text-[11.5px] text-[#78716C]">
                  Masukkan nomor Kuitansi, nomor UTK, atau nomor Surat LIAA untuk memvalidasi keaslian dokumen GNOTA.
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="text-[#78716C]">Coba cepat:</span>
                <button type="button" onClick={() => setVerifyInput('24601/BDH/PP/VII/2026')} className="text-[#0E4172] underline">
                  24601/BDH/PP/VII/2026
                </button>
                <span>·</span>
                <button type="button" onClick={() => setVerifyInput('330/PP/YLGN-OTA/VIII/2026')} className="text-[#0E4172] underline">
                  330/PP/YLGN-OTA/VIII/2026
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Informasi Donasi Manual (Saat Flag Simulasi Online Dimatikan / MVP PRD) */}
      {manualDonateInfoOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[12px] shadow-2 border border-[#E6E2D8] w-full max-w-md overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E6E2D8] flex items-center justify-between bg-[#FAF8F3]">
              <h3 className="text-[14px] font-bold text-[#1C1917]">Saluran Donasi Resmi Yayasan GNOTA</h3>
              <button type="button" onClick={() => setManualDonateInfoOpen(false)} className="p-1 text-[#78716C] hover:bg-[#EFECE4] rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-[12.5px] text-[#1C1917]">
              <p className="text-[#57534E] leading-relaxed">
                Sesuai prosedur verifikasi Yayasan GNOTA, donasi transfer diverifikasi oleh Tim Keuangan sebelum Surat UTK &amp; Kuitansi diterbitkan oleh Tim Fundraising.
              </p>
              <div className="p-3.5 rounded-[8px] bg-[#FAF8F3] border border-[#E6E2D8] space-y-1">
                <div className="font-bold text-[#0E4172]">Kontak Tim Fundraising GNOTA</div>
                <div>Email: <strong>pusat@gn-ota.or.id</strong></div>
                <div>Telepon: <strong>(021) 3900 900 (Hunting)</strong></div>
                <div>Alamat: Kantor Taman A-9, Unit D, Mega Kuningan, Jakarta Selatan</div>
              </div>
              <div className="flex justify-end pt-1">
                <GnotaButton size="sm" variant="primary" onClick={() => setManualDonateInfoOpen(false)}>
                  Tutup
                </GnotaButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Halaman Legal, UU PDP & Akreditasi (PRD FR-35) */}
      {legalModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[12px] shadow-2 border border-[#E6E2D8] w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E6E2D8] flex items-center justify-between bg-[#FAF8F3]">
              <h3 className="font-editorial text-[17px] font-semibold text-[#1C1917]">
                Legalitas, Akreditasi &amp; Kebijakan Privasi (UU PDP No. 27/2022)
              </h3>
              <button type="button" onClick={() => setLegalModalOpen(false)} className="p-1 text-[#78716C] hover:bg-[#EFECE4] rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 text-[12.5px] text-[#44403C] leading-relaxed">
              <div className="p-3.5 rounded-[8px] bg-[#EEF4FA] border border-[#C6DAEC]">
                <div className="font-bold text-[#0E4172] mb-1">Akreditasi &amp; Legalitas Lembaga</div>
                <p>
                  Yayasan Lembaga Gerakan Nasional Orang Tua Asuh (YLGN-OTA) terakreditasi A oleh Kementerian Sosial Republik Indonesia. Seluruh dana bantuan disalurkan secara terpisah per kantong dana dan dilaporkan melalui Surat LIAA.
                </p>
              </div>
              <div>
                <div className="font-bold text-[#1C1917] mb-1">Kebijakan Privasi &amp; Perlindungan Data Anak (UU PDP)</div>
                <p>
                  Identitas pribadi Anak Asuh (NISN, nama lengkap, tanggal lahir, dan alamat orang tua) serta identitas Donatur/OTA bersifat rahasia internal dan tidak pernah dipublikasikan pada portal web terbuka. Laporan History Penyaluran hanya menampilkan data agregat per tahun ajaran dan wilayah.
                </p>
              </div>
              <div>
                <div className="font-bold text-[#1C1917] mb-1">Syarat &amp; Ketentuan Verifikasi Dokumen</div>
                <p>
                  Fitur pengecekan Kuitansi, UTK, dan Surat LIAA pada portal ini hanya menampilkan status keabsahan ringkas dengan nama donatur tersamarkan. Dokumen resmi yang telah diterbitkan tidak dapat diubah secara langsung; koreksi dilakukan melalui mekanisme pembatalan tercatat dan penerbitan ulang.
                </p>
              </div>
            </div>
            <div className="px-5 py-3 border-t border-[#E6E2D8] bg-[#FAF8F3] flex justify-end">
              <GnotaButton size="sm" variant="primary" onClick={() => setLegalModalOpen(false)}>
                Mengerti &amp; Tutup
              </GnotaButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
