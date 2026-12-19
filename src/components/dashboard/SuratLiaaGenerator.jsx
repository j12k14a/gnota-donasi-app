import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OFFICIAL_SIGNATORIES, YAYASAN_INFO } from '../../data/mockGnotaData';
import { formatRupiah, terbilangRupiah } from '../../utils/gnotaMath';
import { printSuratLiaa, downloadSuratLiaaPDF } from '../../utils/documentExport';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import SuratLiaaModal from '../modals/SuratLiaaModal';
import { FileCheck2, Lock, Printer, FileDown, Send, Plus, X, Mail } from 'lucide-react';

export default function SuratLiaaGenerator() {
  const { liaaList, schools, donors, students, recordLiaaDelivery, showToast } = useApp();
  const [previewLiaa, setPreviewLiaa] = useState(null);
  const [modalState, setModalState] = useState({ open: false, mode: 'create', liaa: null });

  const resolveContext = (liaa) => {
    const sch = schools.find((s) => s.npsn === liaa.schoolNpsn || s.nama === liaa.schoolNama);
    const dn = donors.find((d) => d.kodeAlokasi === liaa.kodeAlokasi);
    const matchedStudents = students.filter(
      (st) => st.schoolNpsn === sch?.npsn && st.statusSiswa !== 'Lulus'
    );
    return { sch, dn, matchedStudents };
  };

  const handlePrint = async (liaa) => {
    if (!liaa.e2Verified) {
      showToast('Form E-2 belum terverifikasi. Verifikasi Form E-2 terlebih dahulu.', 'warning');
      return;
    }
    const { sch, dn, matchedStudents } = resolveContext(liaa);
    await printSuratLiaa({ liaa, school: sch, donor: dn, students: matchedStudents });
    showToast(`Membuka cetak Surat LIAA + Detil Anak Asuh (${liaa.liaaNo}).`, 'info');
  };

  const handleDownloadPdf = async (liaa) => {
    if (!liaa.e2Verified) {
      showToast('Form E-2 belum terverifikasi.', 'warning');
      return;
    }
    const { sch, matchedStudents } = resolveContext(liaa);
    await downloadSuratLiaaPDF({ liaa, school: sch, students: matchedStudents });
    showToast(`PDF Surat LIAA (${liaa.liaaNo}) berhasil diunduh.`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Laporan Identitas Anak Asuh (Surat LIAA ke Donatur / OTA)
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Tim Fundraising &amp; Program menerbitkan Surat LIAA + Lampiran Detil Anak Asuh untuk OTA hanya setelah Form E-2 terverifikasi kembali.
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setModalState({ open: true, mode: 'create', liaa: null })}
        >
          <Plus className="w-3.5 h-3.5" /> Buat Konsep LIAA
        </GnotaButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {liaaList.map((liaa) => {
          const totalNet = liaa.tierRows.reduce((s, r) => s + r.subtotal, 0);
          const totalAll = totalNet + (liaa.opsFeeAmount || 0) + (liaa.sisaOpsAmount || 0);
          return (
            <div key={liaa.id} className="bg-white border border-[#E6E2D8] rounded-[8px] p-4 shadow-1 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-[#0E4172] tabular-nums">{liaa.liaaNo}</div>
                  <h2 className="text-[14px] font-bold text-[#1C1917] mt-0.5">{liaa.donorNama}</h2>
                  <div className="text-[11px] text-[#78716C] flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3" /> {liaa.donorEmail || '—'} · Kode {liaa.kodeAlokasi}
                  </div>
                </div>
                <StatusBadge status={liaa.status === 'Terkirim ke OTA' ? 'verified' : liaa.e2Verified ? 'info' : 'warning'}>
                  {!liaa.e2Verified && <Lock className="w-3 h-3" />}
                  {liaa.status}
                </StatusBadge>
              </div>

              <div className="p-3 rounded-[6px] bg-[#FAF8F3] border border-[#ECE8DF] text-[11.5px] space-y-1">
                <div className="font-semibold text-[#1C1917]">Sekolah Penerima: {liaa.schoolNama}</div>
                <div className="flex justify-between text-[#57534E] tabular-nums">
                  <span>Ref Form E-2: {liaa.e2Id}</span>
                  <span className="font-extrabold text-[#0E4172]">Total: {formatRupiah(totalAll)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                <GnotaButton size="xs" variant="secondary" onClick={() => setPreviewLiaa(liaa)}>
                  <FileCheck2 className="w-3 h-3" /> Preview
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="secondary"
                  disabled={!liaa.e2Verified}
                  onClick={() => handlePrint(liaa)}
                >
                  <Printer className="w-3 h-3" /> Cetak
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="primary"
                  disabled={!liaa.e2Verified}
                  onClick={() => handleDownloadPdf(liaa)}
                >
                  <FileDown className="w-3 h-3" /> PDF
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="secondary"
                  disabled={!liaa.e2Verified}
                  onClick={() =>
                    recordLiaaDelivery({
                      liaaId: liaa.id,
                      channel: 'Email',
                      recipient: liaa.donorEmail || liaa.donorNama,
                    })
                  }
                >
                  <Mail className="w-3 h-3" /> Kirim Email
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="secondary"
                  disabled={!liaa.e2Verified}
                  onClick={() =>
                    recordLiaaDelivery({
                      liaaId: liaa.id,
                      channel: 'WhatsApp',
                      recipient: liaa.donorNama,
                    })
                  }
                >
                  <Send className="w-3 h-3" /> Kirim WA
                </GnotaButton>
                <GnotaButton
                  size="xs"
                  variant="primary"
                  onClick={() => setModalState({ open: true, mode: 'edit', liaa })}
                >
                  Kelola
                </GnotaButton>
              </div>
              {liaa.deliveryLogs?.length > 0 && (
                <div className="pt-2 border-t border-[#ECE8DF] text-[10.5px] text-[#57534E]">
                  Riwayat kirim terakhir: <strong>{liaa.deliveryLogs[0].channel}</strong> ke{' '}
                  {liaa.deliveryLogs[0].recipient} ({liaa.deliveryLogs[0].sentAt})
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Preview Drawer LIAA 2 Halaman */}
      {previewLiaa && (() => {
        const { sch, dn, matchedStudents } = resolveContext(previewLiaa);
        const totalNet = previewLiaa.tierRows.reduce((s, r) => s + r.subtotal, 0);
        const totalAll = totalNet + (previewLiaa.opsFeeAmount || 0) + (previewLiaa.sisaOpsAmount || 0);
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex justify-end">
            <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F3]">
                <div>
                  <div className="text-[13px] font-bold text-[#1C1917]">Preview 2 Halaman — Surat LIAA &amp; Detil Anak Asuh</div>
                  <div className="text-[11px] text-[#78716C]">{previewLiaa.liaaNo} · {previewLiaa.donorNama}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <GnotaButton size="xs" variant="secondary" disabled={!previewLiaa.e2Verified} onClick={() => handlePrint(previewLiaa)}>
                    <Printer className="w-3.5 h-3.5" /> Cetak A4
                  </GnotaButton>
                  <GnotaButton size="xs" variant="primary" disabled={!previewLiaa.e2Verified} onClick={() => handleDownloadPdf(previewLiaa)}>
                    <FileDown className="w-3.5 h-3.5" /> Download PDF
                  </GnotaButton>
                  <button type="button" onClick={() => setPreviewLiaa(null)} className="p-1.5 text-[#78716C] hover:bg-slate-200 rounded-[4px]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[#F2EFE8]">
                {/* Hal 1: Surat LIAA */}
                <div className="bg-white border border-[#DFDBD0] rounded-[6px] p-6 shadow-sm text-[11.5px] leading-relaxed">
                  <div className="flex items-center gap-3 pb-3 mb-4 border-b-2 border-[#0E4172]">
                    <img src="./logo-gnota.png" alt="Logo GNOTA" className="w-12 h-12 rounded-full object-cover bg-white shrink-0 border border-slate-200" />
                    <div>
                      <div className="text-[12.5px] font-extrabold text-[#0E4172]">{YAYASAN_INFO.namaResmi}</div>
                      <div className="text-[9.5px] text-[#57534E]">{YAYASAN_INFO.alamat}</div>
                    </div>
                  </div>
                  <div className="mb-3">
                    <div>Kepada Yth.</div>
                    <div className="font-bold">{previewLiaa.donorNama}</div>
                    <div className="text-[#57534E]">Email: {previewLiaa.donorEmail || dn?.email || '—'}</div>
                  </div>
                  <div className="grid grid-cols-[80px_1fr] gap-y-0.5 mb-3 text-[11px]">
                    <span>Nomor</span><span>: {previewLiaa.liaaNo}</span>
                    <span>Lampiran</span><span>: Data Anak Asuh ({matchedStudents.length} Profil)</span>
                    <span>Perihal</span><span className="font-bold">: Laporan Penyaluran Dana Bantuan Anak Asuh</span>
                  </div>
                  <p className="mb-2">Dengan Hormat,</p>
                  <p className="mb-3">
                    Dana bantuan sejumlah <strong>{formatRupiah(totalAll)},-</strong> ({terbilangRupiah(totalAll)}) telah disalurkan ke <strong>{previewLiaa.schoolNama}</strong> dengan peruntukan:
                  </p>
                  <div className="space-y-1 pl-2 mb-4 tabular-nums">
                    {previewLiaa.tierRows.map((tr, i) => (
                      <div key={tr.tierKey} className="flex justify-between">
                        <span>{String.fromCharCode(97 + i)}) {tr.label} ({tr.studentCount} AA)</span>
                        <span className="font-bold">{formatRupiah(tr.subtotal)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between">
                      <span>d) Biaya Operasional Penyaluran</span>
                      <span className="font-bold">{formatRupiah(previewLiaa.opsFeeAmount || 0)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-300 pt-1 font-extrabold text-[#0E4172]">
                      <span>Total Pertanggungjawaban</span>
                      <span>{formatRupiah(totalAll)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-end mt-6">
                    <div className="text-center min-w-[140px]">
                      <div className="h-8" />
                      <div className="font-bold underline">{OFFICIAL_SIGNATORIES.ketua.name}</div>
                      <div className="text-[10px]">Ketua Pengurus</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full border border-[#0284c7] text-[#0369a1] text-[9px] font-extrabold">
                      {previewLiaa.e2Verified ? '✓ E-2 TERVERIFIKASI' : '⏳ MENUNGGU E-2'}
                    </span>
                    <div className="text-center min-w-[140px]">
                      <div className="h-8" />
                      <div className="font-bold underline">{OFFICIAL_SIGNATORIES.sekretaris.name}</div>
                      <div className="text-[10px]">Sekretaris</div>
                    </div>
                  </div>
                </div>

                {/* Hal 2: Detil Anak Asuh */}
                <div className="bg-white border border-[#DFDBD0] rounded-[6px] p-5 shadow-sm text-[11px]">
                  <div className="font-bold text-[#0E4172] text-[12px] mb-1">
                    LAMPIRAN — DETIL ANAK ASUH PENERIMA BANTUAN ({sch?.tahunAjaran || 'TA 2026/2027'})
                  </div>
                  <div className="text-[#57534E] mb-3">
                    {previewLiaa.schoolNama} · Kec. {sch?.kecamatan}, {sch?.kabupaten}, {sch?.provinsi}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[10.5px]">
                      <thead>
                        <tr className="bg-[#FAF8F3] border-b border-[#DFDBD0]">
                          <th className="py-1.5 px-2">No</th>
                          <th className="py-1.5 px-2">Nama Anak</th>
                          <th className="py-1.5 px-2">Kelas / Usia</th>
                          <th className="py-1.5 px-2">Nama Ayah / Kerja</th>
                          <th className="py-1.5 px-2">Nama Ibu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECE8DF]">
                        {matchedStudents.map((st, idx) => (
                          <tr key={st.id}>
                            <td className="py-1.5 px-2">{idx + 1}</td>
                            <td className="py-1.5 px-2 font-bold">{st.nama}</td>
                            <td className="py-1.5 px-2">{st.kelas} · {st.usia} thn ({st.gender})</td>
                            <td className="py-1.5 px-2">{st.namaAyah || '—'} ({st.isAlm ? 'Almarhum' : st.pekerjaanOrtu})</td>
                            <td className="py-1.5 px-2">{st.namaIbu || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <SuratLiaaModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialLiaa={modalState.liaa}
        onClose={() => setModalState({ open: false, mode: 'create', liaa: null })}
      />
    </div>
  );
}
