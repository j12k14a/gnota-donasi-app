import React, { useState, useEffect, useRef } from 'react';
import { useApp, updateUrlParams } from '../../context/AppContext';
import { BUCKET_LABELS, OFFICIAL_SIGNATORIES, YAYASAN_INFO } from '../../data/mockGnotaData';
import {
  calculateDonationSplit,
  formatRupiah,
  terbilangRupiah,
  getTierRates,
} from '../../utils/gnotaMath';
import {
  printUtkKuitansi,
  downloadUtkKuitansiPDF,
  downloadKuitansiPNG,
} from '../../utils/documentExport';
import { GnotaButton, StatusBadge } from '../ui/GnotaPrimitives';
import {
  X,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  HeartHandshake,
  ShieldCheck,
  QrCode,
  Building,
  CreditCard,
  Printer,
  FileDown,
  Image as ImageIcon,
  Link2,
  ArrowRight,
  Lock,
} from 'lucide-react';

const PRESET_PACKAGES = {
  SD: [
    { nominal: 250000, units: 1, label: 'Paket 1 Anak Asuh SD' },
    { nominal: 750000, units: 3, label: 'Paket 3 Anak Asuh SD' },
    { nominal: 1500000, units: 6, label: 'Paket 6 Anak Asuh SD' },
  ],
  SMP: [
    { nominal: 300000, units: 1, label: 'Paket 1 Anak Asuh SMP' },
    { nominal: 900000, units: 3, label: 'Paket 3 Anak Asuh SMP' },
    { nominal: 1800000, units: 6, label: 'Paket 6 Anak Asuh SMP' },
  ],
  SMA: [
    { nominal: 450000, units: 1, label: 'Paket 1 Anak Asuh SMA' },
    { nominal: 1350000, units: 3, label: 'Paket 3 Anak Asuh SMA' },
    { nominal: 2700000, units: 6, label: 'Paket 6 Anak Asuh SMA' },
  ],
};

export default function DonationModal({ isOpen, onClose, initialConfig = null }) {
  const {
    schools,
    tahunAjaran,
    submitPublicDonation,
    buildPageUrl,
    copyToClipboard,
    navigateTo,
    showToast,
  } = useApp();

  const bodyRef = useRef(null);
  const [step, setStep] = useState(1);

  const [tier, setTier] = useState('SD');
  const [bucket, setBucket] = useState('RESTRICTED_AID');
  const [nominal, setNominal] = useState(250000);
  const [customNominal, setCustomNominal] = useState('');
  const [preferredSchoolNpsn, setPreferredSchoolNpsn] = useState('AUTO');

  const [nama, setNama] = useState('');
  const [isAnonim, setIsAnonim] = useState(false);
  const [kategori, setKategori] = useState('INDIVIDU');
  const [pic, setPic] = useState('');
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');
  const [kota, setKota] = useState('');
  const [alamat, setAlamat] = useState('');
  const [keterangan, setKeterangan] = useState(
    'Semoga bantuan pendidikan ini bermanfaat bagi anak asuh Indonesia.'
  );

  const [metode, setMetode] = useState('QRIS GNOTA');
  const [buktiTransferRef, setBuktiTransferRef] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setResult(null);
    setStep(1);
    const nextTier = initialConfig?.tier || 'SD';
    const nextBucket = initialConfig?.bucket || 'RESTRICTED_AID';
    const rates = getTierRates(nextTier, tahunAjaran);
    const nextNom = Number(initialConfig?.nominal) || rates.grossUnit;
    setTier(nextTier);
    setBucket(nextBucket);
    setNominal(nextNom);
    const isPreset = (PRESET_PACKAGES[nextTier] || []).some((p) => p.nominal === nextNom);
    setCustomNominal(isPreset ? '' : String(nextNom));
    setPreferredSchoolNpsn('AUTO');
  }, [isOpen, initialConfig, tahunAjaran]);

  useEffect(() => {
    if (isOpen && bodyRef.current) {
      bodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [step, isOpen]);

  const effectiveNominal = customNominal ? Math.max(0, Number(customNominal) || 0) : nominal;

  useEffect(() => {
    if (!isOpen) return;
    updateUrlParams(
      {
        page: 'portal',
        donasi: '1',
        jenjang: tier,
        nominal: effectiveNominal,
      },
      { replace: true }
    );
  }, [isOpen, tier, effectiveNominal]);

  if (!isOpen) return null;

  const split = calculateDonationSplit(effectiveNominal, tier, bucket, tahunAjaran);
  const activeSchools = schools.filter((s) => !s.isBlacklisted && s.jenjang === tier);

  const handleTierChange = (nextTier) => {
    setTier(nextTier);
    setCustomNominal('');
    const firstPkg = PRESET_PACKAGES[nextTier]?.[0];
    if (firstPkg) setNominal(firstPkg.nominal);
    setPreferredSchoolNpsn('AUTO');
  };

  const handleNext = () => {
    if (step === 1 && effectiveNominal < 50000) {
      showToast('Nominal minimal donasi adalah Rp 50.000.', 'warning');
      return;
    }
    if (step === 2) {
      if (!isAnonim && !nama.trim()) {
        showToast('Mohon isi Nama Lengkap OTA/Instansi atau centang Hamba Allah.', 'warning');
        return;
      }
      if (!email.trim() && !telepon.trim()) {
        showToast('Mohon isi Email atau Nomor HP/WA untuk penerbitan UTK & Kuitansi.', 'warning');
        return;
      }
    }
    setStep((s) => s + 1);
  };

  const handleSubmitDonation = () => {
    setIsProcessing(true);
    const chosenSchool =
      preferredSchoolNpsn !== 'AUTO'
        ? schools.find((s) => s.npsn === preferredSchoolNpsn)
        : null;
    const extraTargetNote = chosenSchool
      ? `Usulan Wilayah Sekolah: ${chosenSchool.kecamatan}, ${chosenSchool.kabupaten}, ${chosenSchool.provinsi} (${chosenSchool.jenjang}). `
      : '';

    setTimeout(() => {
      const created = submitPublicDonation({
        nama,
        isAnonim,
        kategori,
        pic,
        email,
        telepon,
        kota,
        alamat,
        tier,
        bucket,
        grossNominal: effectiveNominal,
        metode,
        buktiTransferRef,
        keterangan: `${extraTargetNote}${keterangan}`.trim(),
      });
      setIsProcessing(false);
      setResult(created);
      setStep(4);
      updateUrlParams(
        {
          page: 'portal',
          donasi: undefined,
          jenjang: undefined,
          nominal: undefined,
          verify: created.donationRecord.kuitansiNo,
        },
        { replace: true }
      );
    }, 350);
  };

  const handleClose = () => {
    updateUrlParams(
      {
        page: 'portal',
        donasi: undefined,
        jenjang: undefined,
        nominal: undefined,
      },
      { replace: true }
    );
    onClose();
  };

  const handlePrint = async () => {
    if (!result) return;
    await printUtkKuitansi(result.donationRecord, result.donorRecord);
    showToast(`Membuka cetak UTK & Kuitansi (${result.donationRecord.kuitansiNo}).`, 'info');
  };

  const handlePdf = async () => {
    if (!result) return;
    await downloadUtkKuitansiPDF(result.donationRecord, result.donorRecord);
    showToast(`PDF UTK & Kuitansi (${result.donationRecord.kuitansiNo}) berhasil diunduh.`, 'success');
  };

  const handlePng = async () => {
    if (!result) return;
    await downloadKuitansiPNG(result.donationRecord, result.donorRecord);
    showToast(`Gambar PNG Kuitansi (${result.donationRecord.kuitansiNo}) berhasil diunduh.`, 'success');
  };

  const shareFormUrl = buildPageUrl({
    page: 'portal',
    donasi: '1',
    jenjang: tier,
    nominal: effectiveNominal,
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4">
      <div className="bg-white rounded-[12px] shadow-2xl border border-[#e5e7eb] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#0059a4] text-white px-4 sm:px-6 py-4 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#cfe4fc] uppercase">
              <HeartHandshake className="w-3.5 h-3.5 text-[#facc15]" />
              {step < 4 ? `Donasi Orang Tua Asuh · Langkah ${step} dari 3` : 'Donasi Tercatat · UTK & Kuitansi Terbit'}
            </div>
            <h2 className="text-[16px] sm:text-[18px] font-extrabold text-white mt-0.5">
              {step === 1 && '1. Pilih Paket Pendidikan & Kantong Dana'}
              {step === 2 && '2. Isi Identitas Orang Tua Asuh (OTA)'}
              {step === 3 && '3. Pilih Kanal Pembayaran & Konfirmasi'}
              {step === 4 && 'Surat Ucapan Terima Kasih (UTK) & Kuitansi Resmi'}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {step < 4 && (
              <button
                type="button"
                onClick={() => copyToClipboard(shareFormUrl, 'Link Paket Donasi')}
                className="px-2.5 py-1.5 rounded-[6px] bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold flex items-center gap-1"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salin Link</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup Form Donasi"
              className="p-1.5 rounded-[6px] bg-white/15 hover:bg-white/25 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-[12.5px]">
          {step === 1 && (
            <>
              <div>
                <label className="block font-bold text-[#1e293b] mb-1.5">Pilih Jenjang Anak Asuh ({tahunAjaran})</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'SD', desc: 'Rp 250rb / siswa' },
                    { id: 'SMP', desc: 'Rp 300rb / siswa' },
                    { id: 'SMA', desc: 'Rp 450rb / siswa' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTierChange(item.id)}
                      className={`p-3 rounded-[8px] border text-left transition-all ${
                        tier === item.id
                          ? 'bg-[#eff6ff] border-[#0059a4] ring-1 ring-[#0059a4]'
                          : 'bg-white border-[#e2e8f0] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <div className="font-extrabold text-[13px] text-[#0059a4]">{item.id} / Sederajat</div>
                      <div className="text-[11px] text-[#475569] tabular-nums">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#1e293b] mb-1">Peruntukan Kantong Dana</label>
                  <select
                    value={bucket}
                    onChange={(e) => setBucket(e.target.value)}
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] bg-white font-semibold"
                  >
                    <option value="RESTRICTED_AID">Bantuan Anak Asuh Reguler</option>
                    <option value="ZAKAT">Zakat Pendidikan (0% Ops, Muslim)</option>
                    <option value="DONASI_UMUM">Donasi Umum / Wilayah 3T</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#1e293b] mb-1">
                    Preferensi Wilayah Sekolah Terdata (Form A-1)
                  </label>
                  <select
                    value={preferredSchoolNpsn}
                    onChange={(e) => setPreferredSchoolNpsn(e.target.value)}
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] bg-white"
                  >
                    <option value="AUTO">Bebas — Dialokasikan Tim Program GNOTA</option>
                    {activeSchools.map((s) => (
                      <option key={s.npsn} value={s.npsn}>
                        Wilayah {s.kecamatan}, {s.kabupaten} ({s.provinsi})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1e293b] mb-1.5">Pilih Paket Nominal atau Isi Sendiri</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2.5">
                  {(PRESET_PACKAGES[tier] || []).map((pkg) => {
                    const active = !customNominal && nominal === pkg.nominal;
                    return (
                      <button
                        key={pkg.nominal}
                        type="button"
                        onClick={() => {
                          setCustomNominal('');
                          setNominal(pkg.nominal);
                        }}
                        className={`p-3 rounded-[8px] border text-left ${
                          active
                            ? 'bg-[#0059a4] text-white border-[#0059a4]'
                            : 'bg-white border-[#e2e8f0] hover:bg-[#f8fafc]'
                        }`}
                      >
                        <div className={`text-[11px] font-semibold ${active ? 'text-blue-100' : 'text-[#64748b]'}`}>
                          {pkg.label}
                        </div>
                        <div className="text-[14px] font-extrabold tabular-nums mt-0.5">
                          {formatRupiah(pkg.nominal)}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="number"
                  step={50000}
                  value={customNominal}
                  onChange={(e) => setCustomNominal(e.target.value)}
                  placeholder="Atau ketik nominal donasi lainnya (Rp)..."
                  className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] tabular-nums font-bold"
                />
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#f0f7ff] border border-[#bfdbfe] space-y-1 text-[11.5px] tabular-nums">
                <div className="flex justify-between font-bold text-[#0059a4]">
                  <span>Total Donasi ({split.unitCount} Anak Asuh {tier})</span>
                  <span>{formatRupiah(effectiveNominal)}</span>
                </div>
                <div className="flex justify-between text-[#15803d]">
                  <span>Hak Bersih Anak Asuh ({BUCKET_LABELS[bucket]?.short})</span>
                  <span className="font-bold">{formatRupiah(split.netAid)}</span>
                </div>
                <div className="flex justify-between text-[#475569]">
                  <span>Biaya Operasional &amp; Sisa Pecahan</span>
                  <span>{formatRupiah(split.opsFee + split.sisaOps)}</span>
                </div>
                <div className="pt-1 text-[11px] text-[#334155] italic">
                  Terbilang: {terbilangRupiah(effectiveNominal)}
                </div>
              </div>

              <div className="p-2.5 rounded-[6px] bg-[#f8fafc] border border-[#e2e8f0] text-[11px] text-[#475569] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0059a4] shrink-0" />
                Demi menjaga privasi anak asuh, pencocokan nama anak dilakukan secara internal oleh Tim Program setelah verifikasi dana, lalu profilnya dikirimkan melalui Surat LIAA.
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 p-2.5 rounded-[6px] bg-[#f8fafc] border border-[#e2e8f0] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonim}
                  onChange={(e) => setIsAnonim(e.target.checked)}
                />
                Sembunyikan nama saya sebagai &ldquo;Hamba Allah (Anonim)&rdquo; di surat publikasi
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">
                    Nama Lengkap OTA / Instansi*
                  </label>
                  <input
                    type="text"
                    disabled={isAnonim}
                    value={isAnonim ? 'Hamba Allah (Anonim)' : nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Bpk. Ahmad / PT Makmur Jaya"
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">Kategori Donatur / OTA</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] bg-white"
                  >
                    <option value="INDIVIDU">Perorangan (Individu)</option>
                    <option value="CSR_LANGSUNG">Perusahaan / Badan (CSR)</option>
                    <option value="PAYROLL_UMBRELLA">Kolektif Karyawan (Payroll)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">
                    Email (Untuk Kirim UTK &amp; LIAA)*
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@domain.com"
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">
                    No. WhatsApp / Telepon*
                  </label>
                  <input
                    type="tel"
                    value={telepon}
                    onChange={(e) => setTelepon(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">Kota / Kabupaten</label>
                  <input
                    type="text"
                    value={kota}
                    onChange={(e) => setKota(e.target.value)}
                    placeholder="Jakarta Selatan"
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#1e293b] mb-1">Nama PIC (Jika Perusahaan)</label>
                  <input
                    type="text"
                    value={pic}
                    onChange={(e) => setPic(e.target.value)}
                    placeholder="Nama kontak utama (opsional)"
                    className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1e293b] mb-1">Alamat Lengkap (Untuk Kuitansi Resmi)</label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Contoh Raya No. 12..."
                  className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1e293b] mb-1">Keterangan / Pesan Doa untuk Anak Asuh</label>
                <textarea
                  rows={2}
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-[#1e293b] mb-1.5">Pilih Kanal Pembayaran</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'QRIS GNOTA', label: 'QRIS Resmi GNOTA', icon: QrCode },
                    { id: 'VA Bank Mandiri', label: 'Virtual Account Mandiri/BCA', icon: Building },
                    { id: 'Transfer Bank GNOTA', label: 'Transfer Manual Rekening', icon: CreditCard },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = metode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetode(m.id)}
                        className={`p-3 rounded-[8px] border text-left flex items-center gap-2 ${
                          active
                            ? 'bg-[#eff6ff] border-[#0059a4] ring-1 ring-[#0059a4]'
                            : 'bg-white border-[#e2e8f0]'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#0059a4] shrink-0" />
                        <span className="font-semibold text-[12px]">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1e293b] mb-1">
                  Nomor Referensi / Bukti Transfer (Opsional)
                </label>
                <input
                  type="text"
                  value={buktiTransferRef}
                  onChange={(e) => setBuktiTransferRef(e.target.value)}
                  placeholder="Contoh: TRF-BCA-2026xxxx (Tim Keuangan akan memverifikasi mutasi)"
                  className="w-full px-3 py-2 border border-[#cbd5e1] rounded-[6px] tabular-nums"
                />
              </div>

              <div className="p-4 rounded-[8px] bg-[#f8fafc] border border-[#cbd5e1] space-y-2 text-[12px]">
                <div className="font-bold text-[#1e293b]">Ringkasan Donasi Sebelum Penerbitan UTK &amp; Kuitansi</div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Donatur / OTA</span>
                  <span className="font-bold">{isAnonim ? 'Hamba Allah (Anonim)' : nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Peruntukan</span>
                  <span className="font-semibold">{split.unitCount} Anak Asuh {tier} ({BUCKET_LABELS[bucket]?.short})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Nominal Donasi</span>
                  <span className="font-extrabold text-[#0059a4] tabular-nums">{formatRupiah(effectiveNominal)}</span>
                </div>
                <div className="text-[11px] text-[#475569] italic">{terbilangRupiah(effectiveNominal)}</div>
              </div>
            </div>
          )}

          {step === 4 && result && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[8px] bg-[#f0fdf4] border border-[#86efac] text-[#166534] space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[13px]">
                  <CheckCircle2 className="w-4 h-4" />
                  Donasi Berhasil Diinput &amp; Masuk Antrean Dashboard Staf!
                </div>
                <div className="text-[11.5px]">
                  Data OTA (<strong>{result.donorRecord.kodeAlokasi}</strong>) &amp; transaksi <strong>{result.donationRecord.kuitansiNo}</strong> otomatis tercatat di sistem Admin untuk diverifikasi Tim Keuangan dan dialokasikan ke Anak Asuh Form A-1.
                </div>
              </div>

              {/* Tombol Cetak, PDF, PNG, Salin Link */}
              <div className="flex flex-wrap items-center gap-2">
                <GnotaButton size="sm" variant="primary" onClick={handlePdf}>
                  <FileDown className="w-3.5 h-3.5" /> Download PDF UTK &amp; Kuitansi
                </GnotaButton>
                <GnotaButton size="sm" variant="secondary" onClick={handlePrint}>
                  <Printer className="w-3.5 h-3.5" /> Cetak A4
                </GnotaButton>
                <GnotaButton size="sm" variant="secondary" onClick={handlePng}>
                  <ImageIcon className="w-3.5 h-3.5" /> Download PNG
                </GnotaButton>
                <GnotaButton
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    copyToClipboard(
                      buildPageUrl({ page: 'portal', verify: result.donationRecord.kuitansiNo }),
                      'Link Verifikasi Kuitansi'
                    )
                  }
                >
                  <Link2 className="w-3.5 h-3.5" /> Salin Link Kuitansi
                </GnotaButton>
              </div>

              {/* Preview Kartu 2 Dokumen: UTK + Kuitansi Resmi */}
              <div className="border border-[#cbd5e1] rounded-[8px] p-4 bg-[#f8fafc] space-y-4 text-[11px]">
                {/* Surat UTK */}
                <div className="bg-white border border-[#e2e8f0] rounded-[6px] p-4 space-y-2">
                  <div className="flex items-center gap-2.5 pb-2 border-b-2 border-[#0059a4]">
                    <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-9 h-9 rounded-full object-cover bg-white shrink-0" />
                    <div>
                      <div className="font-extrabold text-[#0059a4] text-[12px]">{YAYASAN_INFO.namaResmi}</div>
                      <div className="text-[9.5px] text-[#64748b]">{YAYASAN_INFO.alamat}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 pt-1">
                    <div>
                      <div>Nomor Surat UTK: <strong>{result.donationRecord.utkNo}</strong></div>
                      <div>Perihal: <strong className="italic">Ucapan Terima Kasih</strong></div>
                    </div>
                    <StatusBadge status="warning">Menunggu Verifikasi Keuangan</StatusBadge>
                  </div>
                  <p>
                    Kepada Yth. <strong>{result.donationRecord.donorNama}</strong>, Yayasan GNOTA mengucapkan terima kasih atas bantuan dana pendidikan sebesar{' '}
                    <strong className="text-[#0059a4]">{formatRupiah(result.donationRecord.grossNominal)}</strong> ({terbilangRupiah(result.donationRecord.grossNominal)}) untuk {result.donationRecord.unitCount} Anak Asuh ({result.donationRecord.tier}).
                  </p>
                  <div className="text-right font-bold underline pt-1">{OFFICIAL_SIGNATORIES.ketua.name} (Ketua Pengurus)</div>
                </div>

                {/* Kuitansi Resmi */}
                <div className="bg-white border border-[#e2e8f0] rounded-[6px] p-4 space-y-1.5">
                  <div className="flex items-center justify-between border-b border-[#cbd5e1] pb-1.5">
                    <span className="font-extrabold text-[#0059a4] uppercase">Kuitansi Penerimaan Donasi</span>
                    <span className="font-bold tabular-nums">{result.donationRecord.kuitansiNo}</span>
                  </div>
                  <div className="grid grid-cols-[115px_1fr] gap-y-0.5">
                    <span>Telah terima dari</span><span className="font-bold">: {result.donationRecord.donorNama}</span>
                    <span>Nominal &amp; Terbilang</span><span className="font-bold tabular-nums">: {formatRupiah(result.donationRecord.grossNominal)}</span>
                    <span>Kode Alokasi OTA</span><span className="font-bold text-[#0059a4]">: {result.donationRecord.kodeAlokasi}</span>
                    <span>Ref Mutasi / Kanal</span><span>: {result.donationRecord.buktiTransferRef}</span>
                    <span>Bendahara</span><span className="font-semibold">: {OFFICIAL_SIGNATORIES.bendahara.name}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#e5e7eb] bg-[#f8fafc] flex flex-wrap items-center justify-between gap-2 shrink-0">
          {step < 4 ? (
            <>
              <GnotaButton
                size="sm"
                variant="secondary"
                onClick={() => (step > 1 ? setStep((s) => s - 1) : handleClose())}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {step === 1 ? 'Batal' : 'Kembali'}
              </GnotaButton>
              {step < 3 ? (
                <GnotaButton size="sm" variant="primary" onClick={handleNext}>
                  Lanjut ke Langkah {step + 1} <ChevronRight className="w-3.5 h-3.5" />
                </GnotaButton>
              ) : (
                <GnotaButton size="sm" variant="primary" disabled={isProcessing} onClick={handleSubmitDonation}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isProcessing ? 'Memproses & Menerbitkan UTK...' : 'Kirim Donasi & Terbitkan UTK'}
                </GnotaButton>
              )}
            </>
          ) : (
            <>
              <GnotaButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  handleClose();
                  navigateTo('dashboard', 'donasi-kuitansi');
                }}
              >
                Lihat di Dashboard Staf (Langkah 2) <ArrowRight className="w-3.5 h-3.5" />
              </GnotaButton>
              <GnotaButton size="sm" variant="primary" onClick={handleClose}>
                Selesai &amp; Tutup
              </GnotaButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
