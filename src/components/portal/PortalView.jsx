import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GnotaButton, StatusBadge, GnotaInput } from '../ui/GnotaPrimitives';
import { formatRupiah } from '../../utils/sopValidators';
import {
  ShieldCheck,
  FileSpreadsheet,
  ArrowRight,
  Search,
  Building2,
  GraduationCap,
  MapPin,
  CheckCircle2,
  X,
  Download,
  FileCheck2,
  ClipboardList,
  Wallet,
  GitMerge,
  FileText,
} from 'lucide-react';

export default function PortalView() {
  const { navigateTo, donations, liaaList, showToast, tahunAjaran } = useApp();
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [queryCode, setQueryCode] = useState('KWT/GNOTA/2026/001');
  const [verifyResult, setVerifyResult] = useState(null);

  const handleVerify = (e) => {
    e.preventDefault();
    const q = queryCode.trim().toLowerCase();
    const foundKwt = donations.find(
      (d) => d.kuitansiNo.toLowerCase() === q || d.utkNo.toLowerCase() === q
    );
    if (foundKwt) {
      setVerifyResult({
        type: 'KUITANSI',
        valid: true,
        code: foundKwt.kuitansiNo,
        donor: foundKwt.donorNama,
        amount: formatRupiah(foundKwt.grossNominal),
        detail: `${foundKwt.unitCount} Anak Asuh (${foundKwt.tier}) · Kode Alokasi ${foundKwt.kodeAlokasi}`,
        date: foundKwt.tanggal,
      });
      return;
    }
    const foundLiaa = liaaList.find((l) => l.liaaNo.toLowerCase() === q);
    if (foundLiaa) {
      setVerifyResult({
        type: 'SURAT LIAA',
        valid: foundLiaa.e2Verified,
        code: foundLiaa.liaaNo,
        donor: foundLiaa.donorNama,
        amount: formatRupiah(foundLiaa.tierRows.reduce((s, r) => s + r.subtotal, 0)),
        detail: `${foundLiaa.schoolNama} · Status: ${foundLiaa.status}`,
        date: foundLiaa.generatedAt || 'Menunggu Form E-2',
      });
      return;
    }
    setVerifyResult({ valid: false, code: queryCode });
  };

  const sopStages = [
    {
      step: 'Tahap 1',
      title: 'Form A & A-1',
      desc: 'Intake daftar anak asuh oleh sekolah mitra dengan validasi duplikat NISN, blokir PIP/PKH, dan ringkasan Form A otomatis.',
      icon: ClipboardList,
    },
    {
      step: 'Tahap 2',
      title: 'UTK & Kuitansi',
      desc: 'Pencatatan transfer donatur ke 5 Kantong Dana (Aid, Ops Rp 25rb, Zakat 0% Ops, Umum, Sisa Ops) sesuai tarif TA.',
      icon: Wallet,
    },
    {
      step: 'Tahap 3',
      title: 'Reservasi & Memo Ketua',
      desc: 'Matching saldo OTA ke sekolah terverifikasi & otorisasi Memo Ketua dengan 3 pejabat penandatangan + scan PDF.',
      icon: GitMerge,
    },
    {
      step: 'Tahap 4',
      title: 'Monitoring Form E-2',
      desc: 'Verifikasi tanda terima sekolah, pemantauan SLA 30 hari pasca-cair, dan penyesuaian dana tidak diambil.',
      icon: FileCheck2,
    },
    {
      step: 'Tahap 5',
      title: 'Surat LIAA & Detil AA',
      desc: 'Penerbitan Laporan Pertanggungjawaban kepada OTA terkunci pada baris jenjang database setelah E-2 terverifikasi.',
      icon: FileText,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] flex flex-col">
      {/* Portal Top Header (64px) */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#e5e7eb] shadow-1">
        <div className="max-w-[1440px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="./logo-gnota.png" alt="Logo Yayasan GNOTA" className="w-9 h-9 object-contain rounded-[4px]" />
            <div>
              <div className="text-[16px] font-bold text-[#1e293b] leading-tight">Yayasan GNOTA</div>
              <div className="text-[11px] text-[#64748b] font-medium">
                Gerakan Nasional Orang Tua Asuh · Portal Akuntabilitas
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#64748b]" aria-label="Navigasi Portal">
            <a href="#transparansi" className="hover:text-[#0070cc] transition-colors duration-150">
              Transparansi {tahunAjaran}
            </a>
            <a href="#akses-cepat" className="hover:text-[#0070cc] transition-colors duration-150">
              Layanan Cepat
            </a>
            <a href="#sop-gnota" className="hover:text-[#0070cc] transition-colors duration-150">
              Pedoman SOP
            </a>
          </nav>

          <GnotaButton variant="portal" size="md" onClick={() => navigateTo('dashboard', 'overview')}>
            <span>Masuk Dashboard Admin</span>
            <ArrowRight className="w-4 h-4" />
          </GnotaButton>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 space-y-8">
        {/* Hero Banner (radius.lg = 16px) */}
        <section
          id="transparansi"
          className="rounded-[16px] bg-gradient-to-br from-[#0070cc] to-[#0059a4] text-white p-8 shadow-2 relative overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-white/15 text-white text-[12px] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Portal Resmi Transparansi &amp; Tata Kelola {tahunAjaran}
              </span>
              <h1 className="text-[30px] md:text-[36px] font-bold leading-tight tracking-tight">
                Akuntabilitas Penyaluran Bantuan Pendidikan Nasional
              </h1>
              <p className="text-[16px] leading-[24px] text-[#e0effe] max-w-2xl">
                Memastikan setiap rupiah amanah Orang Tua Asuh (OTA) tersalurkan tepat sasaran kepada anak asuh
                rawan putus sekolah melalui segregasi 5 Kantong Dana dan verifikasi berjenjang Form A-1 hingga Surat LIAA.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <GnotaButton
                  variant="secondary"
                  size="lg"
                  onClick={() => navigateTo('dashboard', 'overview')}
                  className="bg-white text-[#0059a4] border-transparent hover:bg-[#f0f7ff]"
                >
                  Buka Command Center Admin
                  <ArrowRight className="w-4 h-4" />
                </GnotaButton>
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="px-4 py-2.5 rounded-[8px] text-[14px] font-semibold border border-white/40 text-white hover:bg-white/10 transition-all duration-150"
                >
                  Verifikasi Kuitansi / Surat LIAA
                </button>
              </div>
            </div>

            {/* Transparency Metrics */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-[12px] p-4 flex items-center justify-between">
                <div>
                  <div className="text-[12px] text-[#e0effe] font-medium">Total Anak Asuh Terbantu</div>
                  <div className="text-[30px] font-bold tabular-nums leading-tight">14.820</div>
                </div>
                <div className="w-10 h-10 rounded-[8px] bg-white/15 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-[12px] p-4 flex items-center justify-between">
                <div>
                  <div className="text-[12px] text-[#e0effe] font-medium">Sekolah Mitra Terverifikasi</div>
                  <div className="text-[30px] font-bold tabular-nums leading-tight">412</div>
                </div>
                <div className="w-10 h-10 rounded-[8px] bg-white/15 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-[12px] p-4 flex items-center justify-between">
                <div>
                  <div className="text-[12px] text-[#e0effe] font-medium">Sebaran Wilayah Indonesia</div>
                  <div className="text-[30px] font-bold tabular-nums leading-tight">34 Provinsi</div>
                </div>
                <div className="w-10 h-10 rounded-[8px] bg-white/15 flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access Cards (3-Column Grid) */}
        <section id="akses-cepat" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#1e293b]">Akses Cepat Layanan Portal</h2>
            <span className="text-[12px] text-[#64748b]">Operasional Admin Tunggal · WCAG 2.2 AA</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-6 shadow-1 hover:border-[#7cc3fd] transition-all duration-150 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[8px] bg-[#f0f7ff] text-[#0070cc] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#1e293b]">Masuk Dashboard Admin</h3>
                <p className="text-[14px] text-[#64748b] leading-relaxed">
                  Kelola usulan Form A-1, pencatatan 5 Kantong Dana, matching OTA ↔ Sekolah, Memo Ketua, Form E-2, hingga Surat LIAA.
                </p>
              </div>
              <GnotaButton variant="portal" size="md" onClick={() => navigateTo('dashboard', 'overview')}>
                Buka Dashboard Admin
                <ArrowRight className="w-4 h-4" />
              </GnotaButton>
            </div>

            <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-6 shadow-1 hover:border-[#7cc3fd] transition-all duration-150 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[8px] bg-[#f0f7ff] text-[#0070cc] flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#1e293b]">Unduh Template Form A-1 &amp; E-2</h3>
                <p className="text-[14px] text-[#64748b] leading-relaxed">
                  Pratinjau dan unduh format resmi Usulan Program Sekolah (`.xlsx`) serta Berita Acara Tanda Terima (`Form E-2`).
                </p>
              </div>
              <GnotaButton variant="secondary" size="md" onClick={() => setTemplateOpen(true)}>
                <Download className="w-4 h-4" />
                Lihat &amp; Unduh Template
              </GnotaButton>
            </div>

            <div className="bg-white border border-[#e5e7eb] rounded-[12px] p-6 shadow-1 hover:border-[#7cc3fd] transition-all duration-150 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[8px] bg-[#f0f7ff] text-[#0070cc] flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#1e293b]">Verifikasi Kuitansi / Surat LIAA</h3>
                <p className="text-[14px] text-[#64748b] leading-relaxed">
                  Validasi keaslian nomor Kuitansi Donasi (`KWT/GNOTA/...`) atau Laporan Pertanggungjawaban (`LIAA/GNOTA/...`).
                </p>
              </div>
              <GnotaButton variant="secondary" size="md" onClick={() => setVerifyOpen(true)}>
                <Search className="w-4 h-4" />
                Cek Keaslian Dokumen
              </GnotaButton>
            </div>
          </div>
        </section>

        {/* SOP Guidelines Overview */}
        <section id="sop-gnota" className="bg-white border border-[#e5e7eb] rounded-[12px] p-6 shadow-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] pb-4">
            <div>
              <h2 className="text-[18px] font-bold text-[#1e293b]">Siklus Tata Kelola SOP 5 Tahap Yayasan GNOTA</h2>
              <p className="text-[14px] text-[#64748b]">
                Setiap tahap dilengkapi pagar pengaman otomatis (SOP Guardrails) dan jejak audit permanen.
              </p>
            </div>
            <StatusBadge status="verified">Tarif {tahunAjaran}: SD 250rb · SMP 300rb · SMA 450rb</StatusBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {sopStages.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-4 rounded-[8px] bg-[#f8fafc] border border-[#e2e8f0] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059a4]">
                      {item.step}
                    </span>
                    <Icon className="w-4 h-4 text-[#0070cc]" />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#1e293b]">{item.title}</h3>
                  <p className="text-[12px] text-[#64748b] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#e5e7eb] py-6 px-6 text-[12px] text-[#64748b]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>© 2026 Yayasan GNOTA (Gerakan Nasional Orang Tua Asuh). Seluruh hak cipta dilindungi.</span>
          <span>Standar Antarmuka: design-system-gnota · WCAG 2.2 AA</span>
        </div>
      </footer>

      {/* Modal: Verifikasi Kuitansi / Surat LIAA */}
      {verifyOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-modal-title"
        >
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="verify-modal-title" className="text-[16px] font-bold text-[#1e293b]">
                Verifikasi Keaslian Kuitansi &amp; Surat LIAA
              </h3>
              <button
                type="button"
                onClick={() => setVerifyOpen(false)}
                className="p-1 rounded-[4px] text-[#64748b] hover:bg-[#f0f7ff] hover:text-[#1e293b]"
                aria-label="Tutup modal verifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleVerify} className="space-y-3">
              <GnotaInput
                label="Nomor Kuitansi / Surat UTK / Nomor LIAA"
                value={queryCode}
                onChange={(e) => setQueryCode(e.target.value)}
                placeholder="Contoh: KWT/GNOTA/2026/001 atau LIAA/GNOTA/2026/001"
                tabular
              />
              <div className="flex flex-wrap gap-2 text-[11px] text-[#64748b]">
                <span>Contoh cepat:</span>
                <button
                  type="button"
                  onClick={() => setQueryCode('KWT/GNOTA/2026/001')}
                  className="text-[#0070cc] underline"
                >
                  KWT/GNOTA/2026/001
                </button>
                <button
                  type="button"
                  onClick={() => setQueryCode('LIAA/GNOTA/2026/001')}
                  className="text-[#0070cc] underline"
                >
                  LIAA/GNOTA/2026/001
                </button>
              </div>
              <div className="flex justify-end gap-2">
                <GnotaButton variant="secondary" onClick={() => setVerifyOpen(false)}>
                  Tutup
                </GnotaButton>
                <GnotaButton type="submit" variant="portal">
                  Periksa Dokumen
                </GnotaButton>
              </div>
            </form>

            {verifyResult && (
              <div
                className={`p-4 rounded-[8px] border text-[12px] space-y-1.5 ${
                  verifyResult.valid
                    ? 'bg-[#dcfce7] border-[#bbf7d0] text-[#15803d]'
                    : 'bg-[#fee2e2] border-[#fecaca] text-[#b91c1c]'
                }`}
              >
                {verifyResult.valid ? (
                  <>
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Dokumen Sah &amp; Terdaftar ({verifyResult.type})</span>
                    </div>
                    <div>
                      <strong>Nomor:</strong> <span className="tabular-nums">{verifyResult.code}</span>
                    </div>
                    <div>
                      <strong>Donatur/OTA:</strong> {verifyResult.donor}
                    </div>
                    <div>
                      <strong>Nominal:</strong> <span className="tabular-nums">{verifyResult.amount}</span>
                    </div>
                    <div>
                      <strong>Keterangan:</strong> {verifyResult.detail} ({verifyResult.date})
                    </div>
                  </>
                ) : (
                  <div className="font-semibold">
                    Dokumen dengan nomor &ldquo;{verifyResult.code}&rdquo; tidak ditemukan atau belum terverifikasi Form E-2.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Unduh Template Form A-1 & E-2 (Simulated) */}
      {templateOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-modal-title"
        >
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="template-modal-title" className="text-[16px] font-bold text-[#1e293b]">
                Unduh Template Resmi Yayasan GNOTA
              </h3>
              <button
                type="button"
                onClick={() => setTemplateOpen(false)}
                className="p-1 rounded-[4px] text-[#64748b] hover:bg-[#f0f7ff]"
                aria-label="Tutup modal template"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-[12px]">
              <div className="p-3 rounded-[8px] border border-[#e2e8f0] flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#1e293b]">Template_Formulir_A1_TA2026.xlsx</div>
                  <div className="text-[#64748b]">Kolom wajib: NISN/NIK, Nama, L/P, Kelas, Usia, Pekerjaan Ortu, Alm, PIP/PKH</div>
                </div>
                <GnotaButton
                  size="sm"
                  variant="portal"
                  onClick={() => {
                    showToast('Simulasi unduh: Template_Formulir_A1_TA2026.xlsx siap digunakan.', 'success');
                    setTemplateOpen(false);
                  }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh
                </GnotaButton>
              </div>
              <div className="p-3 rounded-[8px] border border-[#e2e8f0] flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#1e293b]">Formulir_E2_Monitoring_Paket.pdf</div>
                  <div className="text-[#64748b]">Berita Acara Tanda Terima Sekolah (Batas SLA 30 Hari Pasca-Cair)</div>
                </div>
                <GnotaButton
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    showToast('Simulasi unduh: Formulir_E2_Monitoring_Paket.pdf berhasil diunduh.', 'success');
                    setTemplateOpen(false);
                  }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh
                </GnotaButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
