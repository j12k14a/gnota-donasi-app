import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS } from '../../data/mockGnotaData';
import { calculateFundSplit, formatRupiah } from '../../utils/sopValidators';
import { GnotaButton, StatusBadge, GnotaInput } from '../ui/GnotaPrimitives';
import { Plus, Printer, X, CheckCircle2 } from 'lucide-react';

export default function DonasiKuitansiView() {
  const { donations, setDonations, donors, tahunAjaran, tahap, kantongDana, showToast, logAuditEvent } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  const [donorId, setDonorId] = useState(donors[0]?.canonicalId || 'OTA-PAY-001');
  const [tier, setTier] = useState('SD');
  const [bucket, setBucket] = useState('RESTRICTED_AID');
  const [grossNominal, setGrossNominal] = useState(2500000);

  const liveSplit = useMemo(
    () => calculateFundSplit(grossNominal, tier, bucket, tahunAjaran),
    [grossNominal, tier, bucket, tahunAjaran]
  );

  const visibleDonations = donations.filter(
    (d) => kantongDana === 'ALL' || d.bucket === kantongDana
  );

  const handleRecordDonation = (e) => {
    e.preventDefault();
    const donor = donors.find((d) => d.canonicalId === donorId) || donors[0];
    const seq = String(donations.length + 1).padStart(3, '0');
    const newRec = {
      id: `TRX-2026-${seq}`,
      utkNo: `UTK/2026/08/${seq}`,
      kuitansiNo: `KWT/GNOTA/2026/${seq}`,
      donorCanonicalId: donor.canonicalId,
      donorNama: donor.nama,
      kodeAlokasi: donor.kodeAlokasi,
      tahunAjaran,
      tahap,
      tanggal: '2026-08-12',
      tier,
      bucket,
      grossNominal: Number(grossNominal),
      unitCount: liveSplit.unitCount,
      netAid: liveSplit.netAid,
      opsFee: liveSplit.opsFee,
      sisaOps: liveSplit.sisaOps,
      status: 'Terverifikasi',
    };

    setDonations((prev) => [newRec, ...prev]);
    logAuditEvent('CREATE_DONATION_UTK', newRec.kuitansiNo, null, {
      grossNominal: newRec.grossNominal,
      bucket: newRec.bucket,
      unitCount: newRec.unitCount,
    });
    setModalOpen(false);
    showToast(`Kuitansi ${newRec.kuitansiNo} tercatat (${newRec.unitCount} Unit ${tier}).`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#1e293b]">
            Stage 2 — Buku Besar Donasi, Surat UTK &amp; Kuitansi (5 Kantong)
          </h1>
          <p className="text-[12px] text-[#64748b]">
            Pemisahan otomatis Dana Bantuan AA, Biaya Operasional (Rp 25rb/unit), Zakat (0% Ops), Donasi Umum, dan Sisa Dana ke Operasional.
          </p>
        </div>
        <GnotaButton variant="primary" size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Catat Transfer &amp; Terbitkan Kuitansi
        </GnotaButton>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-3 font-semibold">No. Kuitansi / UTK</th>
                <th className="py-2.5 px-3 font-semibold">Donatur / OTA</th>
                <th className="py-2.5 px-3 font-semibold">Kode</th>
                <th className="py-2.5 px-3 font-semibold">Kantong Dana</th>
                <th className="py-2.5 px-3 font-semibold text-right">Bruto Transfer</th>
                <th className="py-2.5 px-3 font-semibold text-right">Net Aid (Unit)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Ops (25k)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Sisa ke Ops</th>
                <th className="py-2.5 px-3 font-semibold text-center">Dokumen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {visibleDonations.map((d) => (
                <tr key={d.id} className="hover:bg-[#f0f7ff] transition-colors duration-150">
                  <td className="py-2.5 px-3 tabular-nums">
                    <div className="font-bold text-[#1e293b]">{d.kuitansiNo}</div>
                    <div className="text-[11px] text-[#64748b]">{d.utkNo} · {d.tanggal}</div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#1e293b]">{d.donorNama}</td>
                  <td className="py-2.5 px-3 tabular-nums">
                    <StatusBadge status="info">{d.kodeAlokasi}</StatusBadge>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={d.bucket === 'ZAKAT' ? 'verified' : 'neutral'}>
                      {BUCKET_LABELS[d.bucket]?.short || d.bucket}
                    </StatusBadge>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">
                    {formatRupiah(d.grossNominal)}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-[#15803d] font-semibold">
                    {formatRupiah(d.netAid)}
                    <div className="text-[10px] text-[#64748b] font-normal">
                      {d.unitCount} AA ({d.tier})
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{formatRupiah(d.opsFee)}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-[#0059a4] font-semibold">
                    {formatRupiah(d.sisaOps)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <GnotaButton size="xs" variant="secondary" onClick={() => setPreviewDoc(d)}>
                      <Printer className="w-3 h-3" />
                      UTK/Kuitansi
                    </GnotaButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Catat Donasi Baru */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-[12px] border border-[#e5e7eb] shadow-2 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#1e293b]">Catat Transfer Masuk (Surat UTK &amp; Kuitansi)</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[#64748b]" aria-label="Tutup">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordDonation} className="space-y-3 text-[12px]">
              <div>
                <label className="block font-semibold text-[#1e293b] mb-1">Orang Tua Asuh (Canonical Donor ID)</label>
                <select
                  value={donorId}
                  onChange={(e) => setDonorId(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
                >
                  {donors.map((dn) => (
                    <option key={dn.canonicalId} value={dn.canonicalId}>
                      {dn.canonicalId} — {dn.nama} ({dn.kodeAlokasi})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1e293b] mb-1">Jenjang Target</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
                  >
                    <option value="SD">SD (225k + 25k = 250k)</option>
                    <option value="SMP">SMP (275k + 25k = 300k)</option>
                    <option value="SMA">SMA (425k + 25k = 450k)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1e293b] mb-1">Kantong Dana</label>
                  <select
                    value={bucket}
                    onChange={(e) => setBucket(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
                  >
                    <option value="RESTRICTED_AID">1. Restricted Student Aid</option>
                    <option value="ZAKAT">3. Zakat (0% Ops, Muslim Only)</option>
                    <option value="DONASI_UMUM">4. Donasi Umum</option>
                  </select>
                </div>
              </div>
              <GnotaInput
                label="Nominal Transfer Bruto (IDR)"
                type="number"
                value={grossNominal}
                onChange={(e) => setGrossNominal(Number(e.target.value))}
                tabular
              />

              {/* Live 5-Bucket Calculator Preview */}
              <div className="p-3 rounded-[8px] bg-[#f0f7ff] border border-[#b9dffe] space-y-1 tabular-nums">
                <div className="font-bold text-[#0059a4]">Kalkulasi Segregasi Otomatis ({tahunAjaran})</div>
                <div className="flex justify-between">
                  <span>Jumlah Anak Asuh ({tier}):</span>
                  <span className="font-bold">{liveSplit.unitCount} Anak</span>
                </div>
                <div className="flex justify-between">
                  <span>Net Student Aid:</span>
                  <span className="font-bold text-[#15803d]">{formatRupiah(liveSplit.netAid)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Biaya Operasional:</span>
                  <span className="font-bold">{formatRupiah(liveSplit.opsFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sisa Dana ke Operasional (Kantong 5):</span>
                  <span className="font-bold text-[#0059a4]">{formatRupiah(liveSplit.sisaOps)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <GnotaButton variant="secondary" onClick={() => setModalOpen(false)}>Batal</GnotaButton>
                <GnotaButton type="submit" variant="primary">Simpan &amp; Terbitkan Kuitansi</GnotaButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Print-Preview Drawer for Surat UTK & Kuitansi */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex justify-end" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2 flex flex-col justify-between">
            <div id="printable-document" className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-4">
                <div className="flex items-center gap-2.5">
                  <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-8 h-8 object-contain" />
                  <div>
                    <div className="text-[14px] font-bold text-[#1e293b]">YAYASAN GNOTA</div>
                    <div className="text-[11px] text-[#64748b]">Kuitansi Resmi &amp; Surat Tanda Terima (UTK)</div>
                  </div>
                </div>
                <StatusBadge status="verified">
                  <CheckCircle2 className="w-3 h-3" /> Sah &amp; Terverifikasi
                </StatusBadge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12px] bg-[#f8fafc] p-4 rounded-[8px] border border-[#e2e8f0]">
                <div>
                  <div className="text-[#64748b]">No. Kuitansi</div>
                  <div className="font-bold tabular-nums">{previewDoc.kuitansiNo}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">No. Surat UTK</div>
                  <div className="font-bold tabular-nums">{previewDoc.utkNo}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">Orang Tua Asuh</div>
                  <div className="font-bold">{previewDoc.donorNama}</div>
                </div>
                <div>
                  <div className="text-[#64748b]">Kode Alokasi</div>
                  <div className="font-bold tabular-nums">{previewDoc.kodeAlokasi}</div>
                </div>
              </div>

              <table className="w-full text-[12px] border border-[#e5e7eb]">
                <thead className="bg-[#f8fafc] border-b border-[#e5e7eb]">
                  <tr>
                    <th className="py-2 px-3 text-left">Komponen Kantong Dana</th>
                    <th className="py-2 px-3 text-right">Nominal (IDR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                  <tr>
                    <td className="py-2 px-3">Dana Bantuan Anak Asuh ({previewDoc.unitCount} × {previewDoc.tier})</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatRupiah(previewDoc.netAid)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Biaya Operasional ({previewDoc.bucket === 'ZAKAT' ? '0% Zakat' : 'Rp 25.000/unit'})</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.opsFee)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Sisa Dana ke Operasional (Kantong 5)</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.sisaOps)}</td>
                  </tr>
                  <tr className="bg-[#f0f7ff] font-bold text-[#0059a4]">
                    <td className="py-2 px-3">Total Transfer Diterima</td>
                    <td className="py-2 px-3 text-right">{formatRupiah(previewDoc.grossNominal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-[#e5e7eb] flex justify-end gap-2 print:hidden">
              <GnotaButton variant="secondary" onClick={() => setPreviewDoc(null)}>Tutup</GnotaButton>
              <GnotaButton variant="primary" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" />
                Cetak Kuitansi / PDF
              </GnotaButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
