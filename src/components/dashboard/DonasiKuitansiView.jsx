import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS, OFFICIAL_SIGNATORIES, YAYASAN_INFO } from '../../data/mockGnotaData';
import { formatRupiah, terbilangRupiah } from '../../utils/gnotaMath';
import { printUtkKuitansi, downloadUtkKuitansiPDF, downloadKuitansiPNG } from '../../utils/documentExport';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import DonasiUtkModal from '../modals/DonasiUtkModal';
import {
  Receipt,
  Printer,
  FileDown,
  Image as ImageIcon,
  Edit3,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Search,
  X,
} from 'lucide-react';

export default function DonasiKuitansiView() {
  const { donations, donors, kantongDana, verifyDonationKeuangan, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [verifyFilter, setVerifyFilter] = useState('ALL');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [modalState, setModalState] = useState({ open: false, mode: 'create', donation: null });

  const filtered = donations.filter((d) => {
    const matchBucket = kantongDana === 'ALL' || d.bucket === kantongDana;
    const matchVerify =
      verifyFilter === 'ALL' ||
      (verifyFilter === 'VERIFIED' && d.verifikasiKeuangan === 'Terverifikasi Keuangan') ||
      (verifyFilter === 'PENDING' && d.verifikasiKeuangan !== 'Terverifikasi Keuangan');
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      d.donorNama.toLowerCase().includes(q) ||
      d.kuitansiNo.toLowerCase().includes(q) ||
      d.utkNo.toLowerCase().includes(q) ||
      d.kodeAlokasi.toLowerCase().includes(q) ||
      (d.keterangan || '').toLowerCase().includes(q);
    return matchBucket && matchVerify && matchQ;
  });

  const totalGross = filtered.reduce((s, d) => s + (d.grossNominal || 0), 0);
  const totalNet = filtered.reduce((s, d) => s + (d.netAid || 0), 0);
  const totalOps = filtered.reduce((s, d) => s + (d.opsFee || 0) + (d.sisaOps || 0), 0);
  const pendingCount = donations.filter((d) => d.verifikasiKeuangan !== 'Terverifikasi Keuangan').length;

  const activeDonor = selectedDonation
    ? donors.find((dn) => dn.canonicalId === selectedDonation.donorCanonicalId)
    : null;

  const handlePrint = async (row) => {
    const dn = donors.find((d) => d.canonicalId === row.donorCanonicalId);
    await printUtkKuitansi(row, dn);
    showToast(`Membuka dialog cetak A4 untuk ${row.kuitansiNo}.`, 'info');
  };

  const handleDownloadPdf = async (row) => {
    const dn = donors.find((d) => d.canonicalId === row.donorCanonicalId);
    await downloadUtkKuitansiPDF(row, dn);
    showToast(`PDF Surat UTK & Kuitansi (${row.kuitansiNo}) berhasil diunduh.`, 'success');
  };

  const handleDownloadPng = async (row) => {
    const dn = donors.find((d) => d.canonicalId === row.donorCanonicalId);
    await downloadKuitansiPNG(row, dn);
    showToast(`Gambar PNG Kuitansi (${row.kuitansiNo}) berhasil diunduh.`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Langkah 2 — Donasi, Verifikasi Tim Keuangan, Surat UTK &amp; Kuitansi
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Tim Keuangan memverifikasi mutasi dana masuk, lalu Tim Fundraising &amp; Program mencetak/mengunduh Surat UTK &amp; Kuitansi 2 halaman untuk OTA.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', donation: null })}
        >
          <Plus className="w-3.5 h-3.5" />
          Catat Donasi &amp; Terbitkan UTK
        </GnotaButton>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#64748b]">Total Donasi Masuk (Bruto)</div>
          <div className="text-[18px] font-extrabold text-[#1e293b] tabular-nums mt-0.5">{formatRupiah(totalGross)}</div>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#64748b]">Hak Bersih Anak Asuh / Zakat / Umum</div>
          <div className="text-[18px] font-extrabold text-[#0059a4] tabular-nums mt-0.5">{formatRupiah(totalNet)}</div>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#64748b]">Kantong Operasional &amp; Sisa Ops</div>
          <div className="text-[18px] font-extrabold text-[#64748b] tabular-nums mt-0.5">{formatRupiah(totalOps)}</div>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-3.5 shadow-1">
          <div className="text-[11px] font-semibold text-[#64748b]">Antrean Verifikasi Keuangan</div>
          <div className="text-[18px] font-extrabold text-[#b45309] tabular-nums mt-0.5">{pendingCount} Transaksi</div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e5e7eb] flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kuitansi, UTK, nama OTA, keterangan..."
              className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#e2e8f0] rounded-[4px]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'Semua Status' },
              { id: 'VERIFIED', label: 'Terverifikasi Keuangan' },
              { id: 'PENDING', label: `Perlu Verifikasi (${pendingCount})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setVerifyFilter(t.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border ${
                  verifyFilter === t.id
                    ? 'bg-[#0059a4] text-white border-[#0059a4]'
                    : 'bg-white text-[#64748b] border-[#e2e8f0] hover:bg-[#f0f7ff]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#64748b] text-[11px] font-bold">
                <th className="py-2.5 px-4">No. UTK &amp; Kuitansi</th>
                <th className="py-2.5 px-4">Donatur / OTA &amp; Keterangan</th>
                <th className="py-2.5 px-4">Peruntukan &amp; Kantong</th>
                <th className="py-2.5 px-4 text-right">Bruto &amp; Split AA</th>
                <th className="py-2.5 px-4">Verifikasi Keuangan</th>
                <th className="py-2.5 px-4 text-right">Aksi Dokumen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {filtered.map((row) => {
                const isVerified = row.verifikasiKeuangan === 'Terverifikasi Keuangan';
                return (
                  <tr key={row.id} className="hover:bg-[#f0f7ff]/40">
                    <td className="py-3 px-4 tabular-nums">
                      <div className="font-bold text-[#0059a4]">{row.kuitansiNo}</div>
                      <div className="text-[10.5px] text-[#64748b]">UTK: {row.utkNo}</div>
                      <div className="text-[10px] text-[#64748b]">{row.tanggal}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1e293b]">{row.donorNama}</div>
                      <div className="text-[11px] text-[#64748b] mt-0.5">{row.keterangan || '—'}</div>
                      <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#0059a4] font-bold text-[10px]">
                        Kode: {row.kodeAlokasi}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1e293b]">Jenjang {row.tier}</div>
                      <StatusBadge status={row.bucket === 'ZAKAT' ? 'warning' : 'info'}>
                        {BUCKET_LABELS[row.bucket]?.short || row.bucket}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      <div className="font-bold text-[#1e293b]">{formatRupiah(row.grossNominal)}</div>
                      <div className="text-[11px] text-[#15803d] font-semibold">
                        {row.unitCount} AA · Bersih {formatRupiah(row.netAid)}
                      </div>
                      <div className="text-[10px] text-[#64748b]">
                        Ops+Sisa: {formatRupiah((row.opsFee || 0) + (row.sisaOps || 0))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {isVerified ? (
                        <div>
                          <StatusBadge status="verified">
                            <CheckCircle2 className="w-3 h-3" /> Terverifikasi Keuangan
                          </StatusBadge>
                          <div className="text-[10px] text-[#64748b] mt-1 tabular-nums">{row.buktiTransferRef}</div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <StatusBadge status="warning">
                            <Clock className="w-3 h-3" /> Menunggu Keuangan
                          </StatusBadge>
                          <div>
                            <GnotaButton
                              size="xs"
                              variant="primary"
                              onClick={() => verifyDonationKeuangan({ donationId: row.id })}
                            >
                              <ShieldCheck className="w-3 h-3" /> Verifikasi Dana
                            </GnotaButton>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <GnotaButton size="xs" variant="secondary" onClick={() => setSelectedDonation(row)}>
                          <Receipt className="w-3 h-3" /> UTK &amp; Kuitansi
                        </GnotaButton>
                        <GnotaButton size="xs" variant="ghost" onClick={() => handleDownloadPdf(row)} title="Download PDF">
                          <FileDown className="w-3.5 h-3.5 text-[#0059a4]" />
                        </GnotaButton>
                        <GnotaButton
                          size="xs"
                          variant="ghost"
                          onClick={() => setModalState({ open: true, mode: 'edit', donation: row })}
                          title="Edit Donasi"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </GnotaButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Drawer UTK & Kuitansi 2 Halaman */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex justify-end">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e5e7eb] flex flex-wrap items-center justify-between gap-2 bg-[#f8fafc]">
              <div>
                <div className="text-[13px] font-bold text-[#1e293b]">
                  Preview Dokumen 2 Halaman — Surat UTK &amp; Kuitansi Resmi
                </div>
                <div className="text-[11px] text-[#64748b]">
                  {selectedDonation.utkNo} · {selectedDonation.kuitansiNo}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedDonation.verifikasiKeuangan !== 'Terverifikasi Keuangan' && (
                  <GnotaButton
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      verifyDonationKeuangan({ donationId: selectedDonation.id });
                      setSelectedDonation((prev) =>
                        prev ? { ...prev, verifikasiKeuangan: 'Terverifikasi Keuangan' } : null
                      );
                    }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Sah Keuangan
                  </GnotaButton>
                )}
                <GnotaButton size="xs" variant="secondary" onClick={() => handlePrint(selectedDonation)}>
                  <Printer className="w-3.5 h-3.5" /> Cetak A4
                </GnotaButton>
                <GnotaButton size="xs" variant="primary" onClick={() => handleDownloadPdf(selectedDonation)}>
                  <FileDown className="w-3.5 h-3.5" /> PDF
                </GnotaButton>
                <GnotaButton size="xs" variant="secondary" onClick={() => handleDownloadPng(selectedDonation)}>
                  <ImageIcon className="w-3.5 h-3.5" /> PNG
                </GnotaButton>
                <button
                  type="button"
                  onClick={() => setSelectedDonation(null)}
                  className="p-1.5 text-[#64748b] hover:bg-slate-200 rounded-[4px]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[#f1f5f9]">
              {/* HALAMAN 1: SURAT UCAPAN TERIMA KASIH */}
              <div id="printable-document" className="bg-white border border-[#cbd5e1] rounded-[6px] p-6 shadow-sm text-[11.5px] leading-relaxed">
                <div className="flex items-center gap-3 pb-3 mb-4 border-b-2 border-[#0059a4]">
                  <img
                    src="./logo-gnota.png"
                    alt="Logo GNOTA"
                    className="w-12 h-12 rounded-full object-cover bg-white shrink-0 border border-slate-200"
                  />
                  <div>
                    <div className="text-[9px] font-bold text-[#64748b] uppercase">PENGURUS</div>
                    <div className="text-[13px] font-extrabold text-[#0059a4]">{YAYASAN_INFO.namaResmi}</div>
                    <div className="text-[9.5px] text-[#475569]">{YAYASAN_INFO.alamat}</div>
                    <div className="text-[9px] text-[#64748b]">{YAYASAN_INFO.website} · {YAYASAN_INFO.email}</div>
                  </div>
                </div>

                <div className="text-right text-[11px] mb-3">Jakarta, {selectedDonation.tanggal}</div>
                <div className="mb-3">
                  <div>Kepada Yth.</div>
                  <div className="font-bold text-[#1e293b]">{selectedDonation.donorNama}</div>
                  <div className="text-[#475569]">Email: {activeDonor?.email || 'donatur@gn-ota.or.id'}</div>
                </div>
                <div className="grid grid-cols-[80px_1fr] gap-y-0.5 mb-3 text-[11px]">
                  <span>Nomor</span><span>: {selectedDonation.utkNo}</span>
                  <span>Lampiran</span><span>: 1 (satu) lembar kuitansi</span>
                  <span>Perihal</span><span className="font-bold italic">: Ucapan Terima Kasih</span>
                </div>

                <p className="mb-2">Dengan hormat,</p>
                <p className="mb-3">
                  Yayasan GNOTA mengucapkan terima kasih atas bantuan dana pendidikan yang Bapak/Ibu/Instansi berikan pada tanggal <strong>{selectedDonation.tanggal}</strong> untuk membantu anak-anak Indonesia menyelesaikan pendidikan sejumlah:
                </p>
                <div className="text-center py-2.5 px-3 my-3 bg-[#f8fafc] border border-[#e2e8f0] rounded">
                  <div className="text-[15px] font-extrabold text-[#0059a4] tabular-nums">{formatRupiah(selectedDonation.grossNominal)},-</div>
                  <div className="text-[11px] font-bold text-[#334155]">({terbilangRupiah(selectedDonation.grossNominal)})</div>
                </div>
                <p className="mb-2 font-semibold">Dana bantuan tersebut dialokasikan untuk:</p>
                <ol className="list-decimal pl-5 space-y-1 mb-4">
                  <li>Anak Asuh jenjang <strong>{selectedDonation.tier}</strong> ({selectedDonation.unitCount} siswa): <strong>{formatRupiah(selectedDonation.netAid)}</strong> ({BUCKET_LABELS[selectedDonation.bucket]?.short})</li>
                  <li>Biaya Operasional Penyaluran: <strong>{formatRupiah(selectedDonation.opsFee || 0)}</strong></li>
                  <li>Sisa Dana ke Operasional: <strong>{formatRupiah(selectedDonation.sisaOps || 0)}</strong></li>
                </ol>
                <div className="flex justify-end mt-6">
                  <div className="text-center min-w-[160px]">
                    <div className="font-bold">Pengurus Yayasan GN-OTA</div>
                    <div className="h-10 flex items-center justify-center">
                      <span className="px-2 py-0.5 rounded-full border border-[#0284c7] text-[#0369a1] text-[9px] font-extrabold -rotate-3">
                        ✓ SAH PENGURUS
                      </span>
                    </div>
                    <div className="font-bold underline">{OFFICIAL_SIGNATORIES.ketua.name}</div>
                    <div className="text-[10px]">Ketua Pengurus</div>
                  </div>
                </div>
              </div>

              {/* HALAMAN 2: KUITANSI PENERIMAAN DONASI */}
              <div id="printable-receipt" className="bg-white border border-[#cbd5e1] rounded-[6px] p-6 shadow-sm text-[11.5px]">
                <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[#0059a4]">
                  <div className="flex items-center gap-3">
                    <img
                      src="./logo-gnota.png"
                      alt="Logo GNOTA"
                      className="w-11 h-11 rounded-full object-cover bg-white shrink-0 border border-slate-200"
                    />
                    <div>
                      <div className="text-[12.5px] font-extrabold text-[#0059a4]">{YAYASAN_INFO.namaResmi}</div>
                      <div className="text-[9px] text-[#475569]">{YAYASAN_INFO.alamat}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-[#0059a4] uppercase">Kuitansi Penerimaan</div>
                    <div className="text-[12px] font-extrabold tabular-nums">{selectedDonation.kuitansiNo}</div>
                  </div>
                </div>

                <div className="grid grid-cols-[120px_1fr] gap-y-1 mb-4 text-[11px]">
                  <span>Telah terima dari</span><span className="font-bold">: {selectedDonation.donorNama}</span>
                  <span>Uang sebesar</span><span className="font-bold tabular-nums">: {formatRupiah(selectedDonation.grossNominal)},-</span>
                  <span>Terbilang</span><span className="italic">: {terbilangRupiah(selectedDonation.grossNominal)}</span>
                  <span>Keterangan</span><span>: {selectedDonation.keterangan} ({selectedDonation.kodeAlokasi})</span>
                  <span>Verifikasi Keuangan</span><span className="font-bold">: {selectedDonation.verifikasiKeuangan} ({selectedDonation.buktiTransferRef})</span>
                </div>

                <div className="flex items-end justify-between gap-4 mt-5 pt-4 border-t border-dashed border-[#cbd5e1]">
                  <div className="border border-[#94a3b8] p-2.5 text-[10px] italic text-[#334155] max-w-[260px]">
                    &ldquo;Atas nama anak asuh, kami sampaikan penghargaan dan ucapan terima kasih yang tak terhingga untuk pemberian kesempatan kepada mereka.&rdquo;
                  </div>
                  <div className="text-center min-w-[160px]">
                    <div className="text-[10.5px]">Jakarta, {selectedDonation.tglVerifikasiKeuangan || selectedDonation.tanggal}</div>
                    <div className="font-bold">Bendahara Yayasan GN-OTA</div>
                    <div className="my-2">
                      <span className="px-2.5 py-0.5 rounded-full border border-[#0284c7] text-[#0369a1] text-[9px] font-extrabold">
                        {selectedDonation.verifikasiKeuangan === 'Terverifikasi Keuangan' ? '✓ SAH KEUANGAN' : '⏳ MENUNGGU MUTASI'}
                      </span>
                    </div>
                    <div className="font-bold underline">{OFFICIAL_SIGNATORIES.bendahara.name}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <DonasiUtkModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialDonation={modalState.donation}
        onClose={() => setModalState({ open: false, mode: 'create', donation: null })}
        onOpenPrint={(rec) => setSelectedDonation(rec)}
      />
    </div>
  );
}
