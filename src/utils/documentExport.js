import { jsPDF } from 'jspdf';
import gnotaLogoUrl from '../assets/logo-gnota.png';
import { OFFICIAL_SIGNATORIES, YAYASAN_INFO } from '../data/mockGnotaData';
import { formatRupiah, terbilangRupiah } from './gnotaMath';

let cachedLogoDataUrlPromise = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function getLogoDataUrl() {
  if (typeof window === 'undefined') return '';
  if (cachedLogoDataUrlPromise) return cachedLogoDataUrlPromise;

  cachedLogoDataUrlPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 256;
        c.height = img.naturalHeight || 256;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      } catch {
        resolve(gnotaLogoUrl);
      }
    };
    img.onerror = () => resolve('');
    img.src = gnotaLogoUrl;
  });

  return cachedLogoDataUrlPromise;
}

function formatDateIndo(dateStr) {
  if (!dateStr) return '10 Desember 2026';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}

/**
 * Mencetak HTML dokumen resmi menggunakan hidden iframe terisolasi
 * agar halaman dashboard/backdrop tidak ikut tercetak.
 */
export function printHtmlDocument(title, bodyHtml, { landscape = false } = {}) {
  if (typeof document === 'undefined') return;

  const fullHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <style>
    @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 12mm 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      font-size: 11px;
      line-height: 1.45;
    }
    .page-break { page-break-before: always; break-before: page; }
    .kop {
      display: flex;
      align-items: center;
      gap: 14px;
      border-bottom: 2.5px solid #034a86;
      padding-bottom: 10px;
      margin-bottom: 16px;
    }
    .kop img { width: 56px; height: 56px; object-fit: contain; flex-shrink: 0; }
    .kop-title { font-size: 14px; font-weight: 800; color: #034a86; margin: 0; letter-spacing: 0.01em; }
    .kop-sub { font-size: 9.5px; color: #334155; margin: 2px 0 0; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #94a3b8; padding: 5px 7px; font-size: 10px; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; color: #0f172a; }
    .no-border td, .no-border th { border: none; padding: 2px 4px; }
    .right { text-align: right; }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .stamp-box {
      display: inline-block;
      border: 2px solid #0284c7;
      color: #0369a1;
      border-radius: 999px;
      padding: 8px 16px;
      font-weight: 800;
      font-size: 10px;
      transform: rotate(-5deg);
      background: #f0f9ff;
    }
    .sig-grid { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 24px; gap: 16px; }
    .sig-col { text-align: center; min-width: 170px; }
    .sig-space { height: 54px; }
    .sig-name { font-weight: 700; text-decoration: underline; }
    .quote-box {
      border: 1px solid #64748b;
      padding: 10px 14px;
      font-style: italic;
      font-size: 10.5px;
      max-width: 280px;
      text-align: center;
    }
    .doc-meta { font-size: 9px; color: #64748b; margin-top: 14px; display: flex; justify-content: space-between; }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(fullHtml);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch {
      window.print();
    }
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 1500);
  }, 250);
}

function buildKopSuratHtml(logoUrl) {
  const logoImg = logoUrl
    ? `<img src="${esc(logoUrl)}" alt="Logo Resmi GNOTA" />`
    : '';
  return `<div class="kop">
    ${logoImg}
    <div>
      <div style="font-size:10px;font-weight:700;color:#475569;">PENGURUS</div>
      <h1 class="kop-title">${esc(YAYASAN_INFO.namaResmi)}</h1>
      <p class="kop-sub">${esc(YAYASAN_INFO.alamat)}</p>
      <p class="kop-sub">Telepon: ${esc(YAYASAN_INFO.telp)} · Faksimili: ${esc(YAYASAN_INFO.fax)} · ${esc(YAYASAN_INFO.website)} · e-mail: ${esc(YAYASAN_INFO.email)}</p>
    </div>
  </div>`;
}

/**
 * 1) SURAT UCAPAN TERIMA KASIH (UTK) & KUITANSI PENERIMAAN DONASI (2 Halaman sesuai PDF contoh)
 */
export async function buildUtkKuitansiHtml(donation, donor = null) {
  const logoUrl = await getLogoDataUrl();
  const kop = buildKopSuratHtml(logoUrl);
  const netSD = donation.tier === 'SD' && donation.bucket === 'RESTRICTED_AID' ? donation.netAid : 0;
  const unitSD = donation.tier === 'SD' && donation.bucket === 'RESTRICTED_AID' ? donation.unitCount : 0;
  const netSMP = donation.tier === 'SMP' && donation.bucket === 'RESTRICTED_AID' ? donation.netAid : 0;
  const unitSMP = donation.tier === 'SMP' && donation.bucket === 'RESTRICTED_AID' ? donation.unitCount : 0;
  const netSMA = donation.tier === 'SMA' && donation.bucket === 'RESTRICTED_AID' ? donation.netAid : 0;
  const unitSMA = donation.tier === 'SMA' && donation.bucket === 'RESTRICTED_AID' ? donation.unitCount : 0;
  const donasiUmum = donation.bucket === 'DONASI_UMUM' ? donation.netAid : 0;
  const zakatAmt = donation.bucket === 'ZAKAT' ? donation.netAid : 0;
  const opsTotal = (donation.opsFee || 0) + (donation.sisaOps || 0);

  return `
  <div>
    ${kop}
    <div style="text-align:right;margin-bottom:14px;">Jakarta, ${esc(formatDateIndo(donation.tanggal))}</div>
    <div style="margin-bottom:14px;">
      <div>Kepada Yth.</div>
      <div class="bold">${esc(donation.donorNama)}</div>
      <div>Email: ${esc(donor?.email || 'donatur@gn-ota.or.id')}</div>
      ${donor?.alamat ? `<div>Alamat: ${esc(donor.alamat)}</div>` : ''}
    </div>
    <table class="no-border" style="width:auto;margin-bottom:14px;">
      <tr><td style="width:90px;">Nomor</td><td>: ${esc(donation.utkNo)}</td></tr>
      <tr><td>Lampiran</td><td>: 1 (satu) lembar kuitansi</td></tr>
      <tr><td>Perihal</td><td class="bold" style="font-style:italic;">: Ucapan Terima Kasih</td></tr>
    </table>
    <p>Dengan hormat,</p>
    <p>Yayasan GNOTA mengucapkan terima kasih atas bantuan dana pendidikan yang Bapak/Ibu/Instansi berikan pada tanggal <strong>${esc(formatDateIndo(donation.tanggal))}</strong> untuk membantu anak-anak Indonesia menyelesaikan pendidikan sejumlah:</p>
    <div class="center" style="margin:14px 0;">
      <div class="bold" style="font-size:14px;">${esc(formatRupiah(donation.grossNominal))},-</div>
      <div class="bold" style="font-size:11px;">(${esc(terbilangRupiah(donation.grossNominal))})</div>
    </div>
    <p>Melalui surat ini perkenankan kami menjelaskan bahwa:</p>
    <ol style="margin-top:4px;padding-left:20px;">
      <li>Dana bantuan tersebut akan kami salurkan <strong>${esc(donation.tahunAjaran)}</strong> (${esc(donation.tahap)}) kepada <strong>${donation.unitCount} Anak Asuh</strong> tingkat <strong>${esc(donation.tier)}/Setara</strong>.</li>
      <li>Penyaluran dana bantuan akan diproses sesuai jadwal tahap berjalan pasca otorisasi Memo Ketua &amp; FPD.</li>
      <li>Pelaporan penyaluran dana bantuan (Surat LIAA &amp; Detil Anak Asuh) akan kami sampaikan setelah Formulir E-2 diterima kembali dari sekolah.</li>
    </ol>
    ${donation.keterangan ? `<p><strong>Keterangan / Peruntukan:</strong> ${esc(donation.keterangan)}</p>` : ''}
    <p>Demikian hal ini kami sampaikan. Sekali lagi atas nama Anak Asuh, kami mengucapkan terima kasih atas kepedulian serta bantuan yang telah diberikan.</p>

    <div class="center bold" style="margin-top:20px;">Pengurus Yayasan GNOTA</div>
    <div class="sig-grid">
      <div class="sig-col">
        <div class="sig-space"></div>
        <div class="sig-name">${esc(OFFICIAL_SIGNATORIES.sekretaris.name)}</div>
        <div>Sekretaris</div>
      </div>
      <div class="stamp-box">YAYASAN LEMBAGA GN-OTA<br/>SAH TERVERIFIKASI</div>
      <div class="sig-col">
        <div class="sig-space"></div>
        <div class="sig-name">${esc(OFFICIAL_SIGNATORIES.bendahara.name)}</div>
        <div>Bendahara</div>
      </div>
    </div>
  </div>

  <div class="page-break">
    ${kop}
    <h2 class="center" style="letter-spacing:0.25em;font-size:16px;margin:10px 0 4px;">K U I T A N S I</h2>
    <div class="center bold" style="text-decoration:underline;margin-bottom:16px;">Nomor: ${esc(donation.kuitansiNo)}</div>

    <table class="no-border" style="margin-bottom:14px;">
      <tr><td style="width:150px;">Telah terima dari</td><td class="bold">: ${esc(donation.donorNama)}</td></tr>
      <tr><td>Alamat</td><td>: ${esc(donor?.alamat || '—')}</td></tr>
      <tr><td>Email / Telp</td><td>: ${esc(donor?.email || '—')} ${donor?.telepon ? `· ${esc(donor.telepon)}` : ''}</td></tr>
      <tr><td>Uang sebesar</td><td class="bold">: ${esc(formatRupiah(donation.grossNominal))},-</td></tr>
      <tr><td>Terbilang</td><td style="font-style:italic;">: ${esc(terbilangRupiah(donation.grossNominal))}</td></tr>
      <tr><td>Guna Pembayaran</td><td>: Bantuan Anak Asuh ${esc(donation.tahunAjaran)} (${esc(donation.kodeAlokasi)})</td></tr>
      <tr><td>Status Verifikasi</td><td class="bold">: ${esc(donation.verifikasiKeuangan || 'Terverifikasi Keuangan')} (${esc(donation.buktiTransferRef || '-')})</td></tr>
    </table>

    <table>
      <thead>
        <tr>
          <th style="width:32px;">No.</th>
          <th>Uraian Peruntukan Kantong Dana</th>
          <th class="right" style="width:120px;">Volume</th>
          <th class="right" style="width:140px;">Nominal (Rp)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center">1.</td>
          <td>Bantuan Biaya Anak Asuh SD/sederajat @ Rp 225.000</td>
          <td class="right">${unitSD > 0 ? `${unitSD} siswa` : '—'}</td>
          <td class="right">${unitSD > 0 ? formatRupiah(netSD) : '—'}</td>
        </tr>
        <tr>
          <td></td>
          <td>Bantuan Biaya Anak Asuh SMP/sederajat @ Rp 275.000</td>
          <td class="right">${unitSMP > 0 ? `${unitSMP} siswa` : '—'}</td>
          <td class="right">${unitSMP > 0 ? formatRupiah(netSMP) : '—'}</td>
        </tr>
        <tr>
          <td></td>
          <td>Bantuan Biaya Anak Asuh SMA/sederajat @ Rp 425.000</td>
          <td class="right">${unitSMA > 0 ? `${unitSMA} siswa` : '—'}</td>
          <td class="right">${unitSMA > 0 ? formatRupiah(netSMA) : '—'}</td>
        </tr>
        <tr>
          <td class="center">2.</td>
          <td>Donasi Umum GNOTA (Unrestricted)</td>
          <td class="right">${donasiUmum > 0 ? `${donation.unitCount} unit` : '—'}</td>
          <td class="right">${donasiUmum > 0 ? formatRupiah(donasiUmum) : '—'}</td>
        </tr>
        <tr>
          <td class="center">3.</td>
          <td>Zakat Pendidikan (0% Biaya Ops)</td>
          <td class="right">${zakatAmt > 0 ? `${donation.unitCount} siswa` : '—'}</td>
          <td class="right">${zakatAmt > 0 ? formatRupiah(zakatAmt) : '—'}</td>
        </tr>
        <tr>
          <td class="center">4.</td>
          <td>Biaya Operasional (${donation.bucket === 'ZAKAT' ? '0%' : 'n × Rp 25.000 + sisa pecahan'})</td>
          <td class="right">${donation.bucket === 'ZAKAT' ? '0' : `${donation.unitCount} siswa`}</td>
          <td class="right">${formatRupiah(opsTotal)}</td>
        </tr>
        <tr>
          <td colspan="3" class="right bold">Jumlah Total Transfer</td>
          <td class="right bold" style="font-size:12px;">${formatRupiah(donation.grossNominal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="sig-grid" style="margin-top:26px;">
      <div class="quote-box">
        Atas nama anak asuh, kami sampaikan penghargaan dan ucapan terima kasih yang tak terhingga untuk pemberian kesempatan kepada mereka.
      </div>
      <div class="sig-col">
        <div>Jakarta, ${esc(formatDateIndo(donation.tglVerifikasiKeuangan || donation.tanggal))}</div>
        <div class="bold">Pengurus Yayasan GN-OTA</div>
        <div>Bendahara</div>
        <div style="margin:10px 0;"><span class="stamp-box">✓ SAH KEUANGAN</span></div>
        <div class="sig-name">${esc(OFFICIAL_SIGNATORIES.bendahara.name)}</div>
      </div>
    </div>
    <div class="doc-meta">
      <span>Lembar 1: Penyumbang · Lembar 2: Bendahara</span>
      <span>Ref Verifikasi: ?page=portal&verify=${encodeURIComponent(donation.kuitansiNo)}</span>
    </div>
  </div>`;
}

export async function printUtkKuitansi(donation, donor = null) {
  const html = await buildUtkKuitansiHtml(donation, donor);
  printHtmlDocument(`UTK & Kuitansi - ${donation.kuitansiNo}`, html);
}

/**
 * Render Surat UTK + Kuitansi 2 Halaman menjadi PDF A4 vektor rapi via jsPDF.
 */
export async function downloadUtkKuitansiPDF(donation, donor = null) {
  const logoUrl = await getLogoDataUrl();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const drawKop = () => {
    if (logoUrl) doc.addImage(logoUrl, 'PNG', 16, 12, 16, 16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('PENGURUS', 36, 15);
    doc.setFontSize(12);
    doc.setTextColor(3, 74, 134);
    doc.text(YAYASAN_INFO.namaResmi, 36, 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(YAYASAN_INFO.alamat, 36, 24.5);
    doc.text(`Telp: ${YAYASAN_INFO.telp} | Email: ${YAYASAN_INFO.email} | ${YAYASAN_INFO.website}`, 36, 28);
    doc.setDrawColor(3, 74, 134);
    doc.setLineWidth(0.7);
    doc.line(16, 31, 194, 31);
  };

  // PAGE 1: Surat UTK
  drawKop();
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Jakarta, ${formatDateIndo(donation.tanggal)}`, 194, 40, { align: 'right' });
  doc.text('Kepada Yth.', 16, 48);
  doc.setFont('helvetica', 'bold');
  doc.text(donation.donorNama, 16, 53);
  doc.setFont('helvetica', 'normal');
  doc.text(`Email: ${donor?.email || 'donatur@gn-ota.or.id'}`, 16, 58);

  doc.text(`Nomor     : ${donation.utkNo}`, 16, 70);
  doc.text('Lampiran  : 1 (satu) lembar kuitansi', 16, 75);
  doc.text('Perihal   : Ucapan Terima Kasih', 16, 80);

  doc.text('Dengan hormat,', 16, 92);
  const intro = doc.splitTextToSize(
    `Yayasan GNOTA mengucapkan terima kasih atas bantuan dana pendidikan yang telah diberikan pada tanggal ${formatDateIndo(donation.tanggal)} untuk membantu anak-anak Indonesia menyelesaikan pendidikan dasar dan menengah sejumlah:`,
    178
  );
  doc.text(intro, 16, 99);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(3, 74, 134);
  doc.text(`${formatRupiah(donation.grossNominal)},-`, 105, 118, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`(${terbilangRupiah(donation.grossNominal)})`, 105, 124, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text('Melalui surat ini perkenankan kami menjelaskan bahwa:', 16, 136);
  doc.text(`1. Dana bantuan tersebut akan disalurkan ${donation.tahunAjaran} (${donation.tahap}) kepada ${donation.unitCount} Anak Asuh (${donation.tier}).`, 20, 144);
  doc.text('2. Penyaluran dana diproses sesuai tahap berjalan pasca otorisasi Memo Ketua & FPD.', 20, 151);
  doc.text('3. Surat Laporan Pertanggungjawaban (LIAA & Detil AA) dikirim setelah Form E-2 terverifikasi.', 20, 158);
  if (donation.keterangan) {
    doc.text(`Keterangan: ${donation.keterangan}`, 16, 168);
  }
  doc.text('Demikian kami sampaikan. Atas perhatian dan kepeduliannya kami ucapkan terima kasih.', 16, 180);

  doc.setFont('helvetica', 'bold');
  doc.text('Pengurus Yayasan GNOTA', 105, 200, { align: 'center' });
  doc.text(OFFICIAL_SIGNATORIES.sekretaris.name, 46, 228, { align: 'center' });
  doc.text(OFFICIAL_SIGNATORIES.bendahara.name, 164, 228, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('Sekretaris', 46, 233, { align: 'center' });
  doc.text('Bendahara', 164, 233, { align: 'center' });
  doc.setDrawColor(2, 132, 199);
  doc.circle(105, 218, 12);
  doc.setFontSize(7);
  doc.setTextColor(3, 105, 161);
  doc.text('SAH GNOTA', 105, 219, { align: 'center' });

  // PAGE 2: KUITANSI
  doc.addPage();
  drawKop();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('K U I T A N S I', 105, 42, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`Nomor: ${donation.kuitansiNo}`, 105, 48, { align: 'center' });

  const kv = [
    ['Telah terima dari', `: ${donation.donorNama}`],
    ['Alamat', `: ${donor?.alamat || '—'}`],
    ['Email', `: ${donor?.email || '—'}`],
    ['Uang sebesar', `: ${formatRupiah(donation.grossNominal)},-`],
    ['Terbilang', `: ${terbilangRupiah(donation.grossNominal)}`],
    ['Guna Pembayaran', `: Bantuan Anak Asuh ${donation.tahunAjaran} (${donation.kodeAlokasi})`],
    ['Verifikasi Keuangan', `: ${donation.verifikasiKeuangan} (${donation.buktiTransferRef || '-'})`],
  ];
  let y = 60;
  kv.forEach(([k, v]) => {
    doc.setFont('helvetica', 'normal');
    doc.text(k, 16, y);
    doc.setFont('helvetica', k === 'Uang sebesar' ? 'bold' : 'normal');
    doc.text(v, 58, y);
    y += 7;
  });

  y += 6;
  doc.setDrawColor(148, 163, 184);
  doc.setFillColor(241, 245, 249);
  doc.rect(16, y, 178, 8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.text('No.  Uraian Peruntukan Kantong Dana', 18, y + 5.5);
  doc.text('Jumlah (Rp)', 191, y + 5.5, { align: 'right' });

  const items = [
    ['1a.', `Bantuan Biaya Anak Asuh ${donation.tier}/Setara (${donation.bucket}) - ${donation.unitCount} siswa`, formatRupiah(donation.netAid)],
    ['2.', 'Donasi Umum GNOTA (Tambahan)', donation.bucket === 'DONASI_UMUM' ? formatRupiah(donation.netAid) : 'Rp 0'],
    ['3.', 'Zakat (0% Ops)', donation.bucket === 'ZAKAT' ? formatRupiah(donation.netAid) : 'Rp 0'],
    ['4.', `Biaya Operasional & Sisa Ops (${donation.bucket === 'ZAKAT' ? '0%' : '25rb/AA + sisa'})`, formatRupiah((donation.opsFee || 0) + (donation.sisaOps || 0))],
  ];
  y += 8;
  doc.setFont('helvetica', 'normal');
  items.forEach(([no, desc, amt]) => {
    doc.rect(16, y, 178, 8);
    doc.text(no, 18, y + 5.5);
    doc.text(desc, 28, y + 5.5);
    doc.text(amt, 191, y + 5.5, { align: 'right' });
    y += 8;
  });

  doc.setFillColor(240, 247, 255);
  doc.rect(16, y, 178, 9, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.text('JUMLAH TOTAL TRANSFER', 28, y + 6);
  doc.text(formatRupiah(donation.grossNominal), 191, y + 6, { align: 'right' });

  y += 22;
  doc.rect(16, y, 76, 26);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.text(doc.splitTextToSize('Atas nama anak asuh, kami sampaikan penghargaan dan ucapan terima kasih yang tak terhingga.', 68), 20, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Jakarta, ${formatDateIndo(donation.tglVerifikasiKeuangan || donation.tanggal)}`, 156, y + 4, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text('Pengurus Yayasan GN-OTA — Bendahara', 156, y + 9, { align: 'center' });
  doc.text(OFFICIAL_SIGNATORIES.bendahara.name, 156, y + 29, { align: 'center' });

  doc.save(`UTK-Kuitansi-${String(donation.kuitansiNo).replace(/[\\/]/g, '-')}.pdf`);
}

/**
 * Unduh Kuitansi PNG resolusi tinggi langsung ke perangkat.
 */
export async function downloadKuitansiPNG(donation, donor = null) {
  const logoUrl = await getLogoDataUrl();
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1480;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 1152, 1432);
  ctx.fillStyle = '#034a86';
  ctx.fillRect(24, 24, 1152, 14);

  if (logoUrl) {
    const img = new Image();
    img.src = logoUrl;
    await new Promise((res) => {
      if (img.complete) res();
      else {
        img.onload = res;
        img.onerror = res;
      }
    });
    ctx.drawImage(img, 60, 66, 92, 92);
  }

  ctx.fillStyle = '#034a86';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(YAYASAN_INFO.namaResmi, 175, 102);
  ctx.fillStyle = '#475569';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(YAYASAN_INFO.alamat, 175, 130);
  ctx.fillText(`Telp: ${YAYASAN_INFO.telp} · Email: ${YAYASAN_INFO.email}`, 175, 152);

  ctx.strokeStyle = '#034a86';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 176);
  ctx.lineTo(1140, 176);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('KUITANSI PENERIMAAN DONASI & SURAT UTK', 600, 232);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#0059a4';
  ctx.fillText(`No. Kuitansi: ${donation.kuitansiNo}  |  No. UTK: ${donation.utkNo}`, 600, 266);

  ctx.textAlign = 'left';
  const rows = [
    ['Telah Diterima Dari', donation.donorNama],
    ['Alamat & Kontak', `${donor?.alamat || '—'} (${donor?.email || '—'})`],
    ['Jumlah Transfer Bruto', `${formatRupiah(donation.grossNominal)},-`],
    ['Terbilang', terbilangRupiah(donation.grossNominal)],
    ['Program / Kantong Dana', `${donation.bucket} · Jenjang ${donation.tier} (${donation.unitCount} Anak Asuh)`],
    ['Alokasi Biaya Net Aid', formatRupiah(donation.netAid)],
    ['Biaya Ops & Sisa Ops', `${formatRupiah(donation.opsFee)} + Sisa ${formatRupiah(donation.sisaOps)}`],
    ['Kode Alokasi & TA', `${donation.kodeAlokasi} · ${donation.tahunAjaran} (${donation.tahap})`],
    ['Verifikasi Keuangan', `${donation.verifikasiKeuangan} · Ref: ${donation.buktiTransferRef || '-'}`],
    ['Keterangan', donation.keterangan || 'Bantuan Pendidikan Anak Asuh GNOTA'],
  ];

  let curY = 330;
  rows.forEach(([k, v]) => {
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(k, 70, curY);
    ctx.fillStyle = k.includes('Bruto') ? '#0059a4' : '#0f172a';
    ctx.font = k.includes('Bruto') ? 'bold 24px system-ui, sans-serif' : '19px system-ui, sans-serif';
    ctx.fillText(`: ${v}`, 340, curY);
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, curY + 18);
    ctx.lineTo(1130, curY + 18);
    ctx.stroke();
    curY += 64;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 3;
  ctx.strokeRect(810, 1080, 280, 62);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('✓ SAH & TERVERIFIKASI', 950, 1118);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(OFFICIAL_SIGNATORIES.bendahara.name, 950, 1240);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('Bendahara Yayasan GNOTA', 950, 1265);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillText('"Atas nama anak asuh, kami sampaikan terima kasih atas kepedulian', 70, 1180);
  ctx.fillText('memberikan kesempatan kepada mereka untuk terus bersekolah."', 70, 1208);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Kuitansi-UTK-${String(donation.kuitansiNo).replace(/[\\/]/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

/**
 * 2) FORMULIR MKD (Detil Anak Asuh Penerima Bantuan hasil Alokasi — dasar Memo & FPD)
 */
export async function printFormMkd({ memoOrAlloc, school, donor, students }) {
  const logoUrl = await getLogoDataUrl();
  const rows = students.map(
    (st, idx) => `<tr>
      <td class="center">${idx + 1}</td>
      <td class="bold">${esc(st.nama)}</td>
      <td class="center">${esc(st.kelas)}</td>
      <td class="center">${esc(st.usia)}</td>
      <td class="center">${esc(st.gender)}</td>
      <td class="center">${esc(st.tglLahir || '—')}</td>
      <td>${esc(st.namaAyah || '—')}</td>
      <td>${esc(st.isAlm ? 'ALMARHUM' : st.pekerjaanOrtu || '—')}</td>
      <td>${esc(st.namaIbu || '—')}</td>
      <td>${esc(donor?.nama || memoOrAlloc?.donorNama || '—')}</td>
    </tr>`
  ).join('');

  const html = `
  <div>
    ${buildKopSuratHtml(logoUrl)}
    <div class="bold" style="font-size:12px;">DETIL ANAK ASUH PENERIMA BANTUAN ${esc(school?.tahunAjaran || 'TA 2026/2027')}</div>
    <div style="font-size:11px;font-weight:700;color:#034a86;margin-bottom:10px;">
      OTA: ${esc(donor?.nama || memoOrAlloc?.donorNama || '—')} · KODE ALOKASI: ${esc(memoOrAlloc?.kodeAlokasi || '—')}
    </div>
    <table class="no-border" style="margin-bottom:10px;">
      <tr><td style="width:140px;">PROPINSI</td><td>: ${esc(school?.provinsi)}</td><td style="width:120px;">NO. MKD</td><td>: ${esc(memoOrAlloc?.mkdNo || 'MKD/GNOTA/2026')}</td></tr>
      <tr><td>KABUPATEN / KOTA</td><td>: ${esc(school?.kabupaten)}</td><td>JENJANG</td><td>: ${esc(school?.jenjang)}</td></tr>
      <tr><td>KECAMATAN</td><td>: ${esc(school?.kecamatan)}</td><td>KODE ALOKASI</td><td>: ${esc(memoOrAlloc?.kodeAlokasi)}</td></tr>
      <tr><td>NAMA SEKOLAH</td><td class="bold">: ${esc(school?.nama)} (NPSN ${esc(school?.npsn)})</td><td>ALAMAT</td><td>: ${esc(school?.alamat || '—')}</td></tr>
      <tr><td>KEPALA SEKOLAH</td><td>: ${esc(school?.kepalaSekolah)}</td><td>NO. TELP</td><td>: ${esc(school?.telp || '—')}</td></tr>
    </table>
    <table>
      <thead>
        <tr>
          <th>NO</th><th>NAMA ANAK</th><th>KELAS</th><th>UMUR</th><th>L/P</th>
          <th>TGL. LAHIR</th><th>NAMA AYAH</th><th>PEKERJAAN AYAH</th><th>NAMA IBU</th><th>NAMA OTA</th>
        </tr>
      </thead>
      <tbody>
        ${rows || '<tr><td colspan="10" class="center">Belum ada siswa dialokasikan pada sekolah/kode ini.</td></tr>'}
        <tr><td colspan="10" class="bold">TOTAL ANAK ${esc(school?.nama)} : ${students.length} Anak Asuh (Kuota Memo: ${memoOrAlloc?.studentCount || students.length})</td></tr>
      </tbody>
    </table>
    <div class="doc-meta">
      <span>TANGGAL CETAK: ${new Date().toLocaleDateString('id-ID')}</span>
      <span class="bold">FORMULIR MKD.</span>
    </div>
  </div>`;

  printHtmlDocument(`Form MKD - ${school?.nama || ''}`, html, { landscape: true });
}

/**
 * 3) MEMORANDUM KETUA + FPD (FORM PENGAJUAN DANA PENYALURAN KE KEUANGAN)
 */
export async function printMemoDanFpd(memo, school) {
  const logoUrl = await getLogoDataUrl();
  const unitNet = memo.tier === 'SD' ? 225000 : memo.tier === 'SMP' ? 275000 : 425000;
  const totalFpd = (memo.netAidAmount || 0) + (memo.opsFeeAmount || 0);

  const html = `
  <div>
    ${buildKopSuratHtml(logoUrl)}
    <h2 style="text-decoration:underline;margin:8px 0 2px;font-size:14px;">MEMORANDUM</h2>
    <div class="bold" style="margin-bottom:12px;">No.: ${esc(memo.memoNo)}</div>

    <table class="no-border" style="margin-bottom:12px;">
      <tr><td style="width:110px;">Kepada Yth.</td><td>: Pengurus YLGN-OTA / Divisi Keuangan</td></tr>
      <tr><td>Dari</td><td>: Ketua Pengurus Yayasan GNOTA</td></tr>
      <tr><td>Tanggal</td><td>: ${esc(formatDateIndo(memo.tglMemo || '2026-07-20'))}</td></tr>
      <tr><td>Lampiran</td><td>: • 1 (satu) set Rekap Daftar Sekolah &amp; FPD (${esc(memo.fpdNo || 'FPD/2026')})<br/>• 1 (satu) set Formulir MKD (${esc(memo.mkdNo || 'MKD/2026')})</td></tr>
      <tr><td>Perihal</td><td class="bold">: Penyaluran dana bantuan Anak Asuh ${esc(memo.donorCategory)} (${esc(memo.kodeAlokasi)})</td></tr>
    </table>
    <hr style="border:none;border-top:1.5px solid #0f172a;margin-bottom:12px;"/>

    <p>Dengan hormat, mengacu kepada Program Kerja Pengurus YLGN-OTA, ketersediaan dana bantuan Anak Asuh, serta ketersediaan data calon Anak Asuh terverifikasi Form A-1, maka bersama ini dimohon pencairan &amp; penyaluran sebesar <strong>${esc(formatRupiah(totalFpd))},-</strong> dengan rincian:</p>

    <div style="margin:10px 0;">
      <div><strong>1. Alokasi ${esc(memo.donorNama)}</strong> (Sekolah: ${esc(school?.nama || memo.schoolNama)})</div>
      <table style="margin-top:6px;">
        <thead>
          <tr><th>Uraian Rincian Penyaluran</th><th class="right">Jumlah AA</th><th class="right">Indeks</th><th class="right">Nominal (Rp)</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Bantuan Anak Asuh Tingkat ${esc(memo.tier)}/Setara (${esc(memo.bucket)})</td>
            <td class="right">${memo.studentCount} AA</td>
            <td class="right">${formatRupiah(unitNet)}</td>
            <td class="right bold">${formatRupiah(memo.netAidAmount)}</td>
          </tr>
          <tr>
            <td>Biaya Operasional Penyaluran</td>
            <td class="right">${memo.bucket === 'ZAKAT' ? '0 AA (0%)' : `${memo.studentCount} AA`}</td>
            <td class="right">${memo.bucket === 'ZAKAT' ? 'Rp 0' : 'Rp 25.000'}</td>
            <td class="right">${formatRupiah(memo.opsFeeAmount)}</td>
          </tr>
          <tr>
            <td colspan="3" class="right bold">TOTAL PENGAJUAN DANA (FPD: ${esc(memo.fpdNo || 'FPD')})</td>
            <td class="right bold">${formatRupiah(totalFpd)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="border:1px solid #94a3b8;padding:10px;background:#f8fafc;margin:12px 0;">
      <div class="bold" style="margin-bottom:4px;">RINGKASAN FPD (FORM PENGAJUAN DANA KE KEUANGAN)</div>
      <div>No. FPD: <strong>${esc(memo.fpdNo || 'FPD/2026')}</strong> · Status Keuangan: <strong>${esc(memo.fpdStatus || memo.status)}</strong></div>
      <div>Rekening Tujuan Sekolah: <strong>${esc(school?.rekening || 'Lihat Lampiran Sekolah')}</strong> · Ref Transfer Bank: <strong>${esc(memo.bankRef || 'Menunggu Pencairan')}</strong></div>
    </div>

    <div class="sig-grid">
      <div class="sig-col">
        <div>Ketua Pengurus</div>
        <div class="sig-space"></div>
        <div class="sig-name">${esc(memo.signatories?.ketua)}</div>
      </div>
      <div class="sig-col">
        <div>Sekretaris</div>
        <div class="sig-space"></div>
        <div class="sig-name">${esc(memo.signatories?.sekretaris)}</div>
      </div>
      <div class="sig-col">
        <div>Bendahara / Keuangan</div>
        <div class="sig-space"></div>
        <div class="sig-name">${esc(memo.signatories?.bendahara)}</div>
      </div>
    </div>
  </div>`;

  printHtmlDocument(`Memo & FPD - ${memo.memoNo}`, html);
}

/**
 * 4) CETAK FORMULIR E-2 KOSONG PER SEKOLAH (12 Kolom sesuai Foto Formulir E-2)
 *    untuk dikirim ke sekolah agar ditandatangani siswa & pihak sekolah.
 */
export async function printFormE2Kosong({ e2, school, students, donors }) {
  const logoUrl = await getLogoDataUrl();
  const findDonorName = (code) => donors.find((d) => d.kodeAlokasi === code)?.nama || code || 'Donatur GNOTA';
  const rowsHtml = students.map(
    (st, i) => `<tr>
      <td class="center">${i + 1}</td>
      <td class="bold">${esc(st.nama)}</td>
      <td class="center">${esc(st.kelas)}</td>
      <td class="center">${esc(st.usia)}</td>
      <td class="center">${esc(st.gender)}</td>
      <td class="center">${esc(st.agama)}</td>
      <td>${esc(st.namaAyah || '—')}</td>
      <td>${esc(st.isAlm ? 'ALMARHUM' : st.pekerjaanOrtu || '—')}</td>
      <td>${esc(st.namaIbu || '—')}</td>
      <td>${esc(st.pekerjaanIbu || 'IRT')}</td>
      <td>${esc(findDonorName(st.allocatedCode))}</td>
      <td style="width:76px;height:22px;"></td>
    </tr>`
  ).join('');

  const html = `
  <div>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
      <div style="display:flex;align-items:center;gap:10px;">
        ${logoUrl ? `<img src="${esc(logoUrl)}" style="width:44px;height:44px;object-fit:contain;" />` : ''}
        <div style="font-size:15px;font-weight:900;color:#0059a4;letter-spacing:0.04em;">GN-OTA</div>
      </div>
      <div class="center">
        <div class="bold" style="font-size:12px;">YAYASAN GN-OTA</div>
        <div class="bold" style="font-size:13px;">FORMULIR MONITORING PAKET BANTUAN ANAK ASUH ${esc(school?.tahunAjaran || 'TA 2026/2027')}</div>
      </div>
      <div class="right">
        <div class="bold">${esc(school?.tahap || 'Tahap I')}</div>
        <div class="bold" style="font-size:12px;">Formulir E-2</div>
        <div style="font-size:9px;">Untuk Yayasan GNOTA (Wajib Dikembalikan)</div>
      </div>
    </div>

    <table style="margin-bottom:8px;">
      <tr>
        <td style="width:28px;" class="bold">01</td>
        <td style="width:120px;">Nama Sekolah</td>
        <td class="bold">${esc(school?.nama || e2?.schoolNama)} (NPSN: ${esc(school?.npsn || e2?.schoolNpsn)})</td>
        <td style="width:110px;">Kecamatan</td>
        <td>${esc(school?.kecamatan)}</td>
      </tr>
      <tr>
        <td class="bold">02</td>
        <td>Lokasi Sekolah</td>
        <td>Alamat: ${esc(school?.alamat || '—')} · Kode Pos: ${esc(school?.kodePos || '—')}</td>
        <td>Dati II / Kab.Kota</td>
        <td>${esc(school?.kabupaten)} · Dati I: ${esc(school?.provinsi)}</td>
      </tr>
    </table>

    <div class="bold" style="font-size:10px;margin-bottom:4px;">
      03 Data Identitas Anak Asuh (Apabila terdapat kekeliruan data, harap diperbaiki pada kolom bersangkutan) — Memo Ref: ${esc(e2?.memoNo || '-')}
    </div>

    <table>
      <thead>
        <tr>
          <th>NO</th><th>NAMA ANAK ASUH</th><th>KELAS</th><th>USIA</th><th>JK</th><th>AGAMA</th>
          <th>NAMA AYAH</th><th>KERJA AYAH</th><th>NAMA IBU</th><th>KERJA IBU</th><th>NAMA DONATUR</th><th>TANDA TERIMA</th>
        </tr>
        <tr style="background:#e2e8f0;font-size:8px;">
          <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th>
          <th>7</th><th>8</th><th>9</th><th>10</th><th>11</th><th>12</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml || '<tr><td colspan="12" class="center">Belum ada daftar anak asuh dialokasikan di sekolah ini.</td></tr>'}
      </tbody>
    </table>

    <div style="font-size:9.5px;margin-top:6px;">
      <strong>Catatan Wajib:</strong> Formulir E-2 yang telah ditandatangani wajib dikembalikan ke Yayasan GNOTA paling lambat 30 hari pasca dana cair beserta <strong>foto penyerahan &amp; bukti pembelian</strong>. Sekolah yang tidak mengembalikan LPJ E-2 akan ditandai tidak dibantu pada tahun berikutnya.
    </div>

    <div class="sig-grid" style="margin-top:16px;">
      <div class="sig-col">
        <div>Mengetahui, Ketua Komite Sekolah</div>
        <div class="sig-space"></div>
        <div class="sig-name">(........................................)</div>
      </div>
      <div class="sig-col">
        <div>Petugas Verifikator / Pendamping</div>
        <div class="sig-space"></div>
        <div class="sig-name">(........................................)</div>
      </div>
      <div class="sig-col">
        <div>Kepala Sekolah ${esc(school?.nama || '')}</div>
        <div class="sig-space"></div>
        <div class="sig-name">${esc(school?.kepalaSekolah || '(........................................)')}</div>
      </div>
    </div>
  </div>`;

  printHtmlDocument(`Formulir E-2 - ${school?.nama || e2?.schoolNama}`, html, { landscape: true });
}

/**
 * 5) SURAT LIAA + DETIL ANAK ASUH (2 Halaman sesuai PDF contoh LIAA)
 */
export async function printSuratLiaa({ liaa, school, donor, students }) {
  const logoUrl = await getLogoDataUrl();
  const kop = buildKopSuratHtml(logoUrl);
  const totalNet = liaa.tierRows.reduce((s, r) => s + r.subtotal, 0);
  const totalAll = totalNet + (liaa.opsFeeAmount || 0) + (liaa.sisaOpsAmount || 0);
  const sdRow = liaa.tierRows.find((r) => r.tierKey === 'tier_sd_225k') || { studentCount: 0, subtotal: 0 };
  const smpRow = liaa.tierRows.find((r) => r.tierKey === 'tier_smp_275k') || { studentCount: 0, subtotal: 0 };
  const smaRow = liaa.tierRows.find((r) => r.tierKey === 'tier_sma_425k') || { studentCount: 0, subtotal: 0 };

  const studentRowsHtml = students.map(
    (st, i) => `<tr>
      <td class="center">${i + 1}</td>
      <td class="bold">${esc(st.nama)}</td>
      <td class="center">${esc(st.kelas)}</td>
      <td class="center">${esc(st.usia)}</td>
      <td class="center">${esc(st.gender)}</td>
      <td class="center">${esc(st.tglLahir || '—')}</td>
      <td>${esc(st.namaAyah || '—')}</td>
      <td>${esc(st.isAlm ? 'ALMARHUM' : st.pekerjaanOrtu || '—')}</td>
      <td>${esc(st.namaIbu || '—')}</td>
      <td>${esc(liaa.donorNama)}</td>
    </tr>`
  ).join('');

  const html = `
  <div>
    ${kop}
    <div style="margin-bottom:14px;">
      <div>Kepada Yth.</div>
      <div class="bold">${esc(liaa.donorNama)}</div>
      <div>Email: ${esc(liaa.donorEmail || donor?.email || '—')}</div>
    </div>
    <table class="no-border" style="width:auto;margin-bottom:14px;">
      <tr><td style="width:90px;">Nomor</td><td>: ${esc(liaa.liaaNo)}</td></tr>
      <tr><td>Lampiran</td><td>: Data Anak Asuh (${students.length} Profil)</td></tr>
      <tr><td>Perihal</td><td class="bold">: Laporan Penyaluran Dana Bantuan Anak Asuh (${esc(school?.tahunAjaran || 'TA 2026/2027')})</td></tr>
    </table>

    <p>Dengan Hormat,</p>
    <p>Sehubungan dengan dana bantuan Anak Asuh yang Bapak/Ibu berikan melalui Yayasan LGN-OTA, perkenankan kami mengucapkan terima kasih atas perhatian dan kepedulian terhadap anak usia sekolah dari keluarga prasejahtera agar dapat menyelesaikan pendidikannya.</p>
    <p>Selanjutnya kami informasikan bahwa dana bantuan sejumlah <strong>${esc(formatRupiah(totalAll))},-</strong> (${esc(terbilangRupiah(totalAll))}) telah disalurkan dan terverifikasi Form E-2 dengan peruntukan sebagai berikut:</p>

    <table class="no-border" style="margin:10px 0 14px 14px;width:92%;">
      <tr><td>a) Dana bantuan untuk ${sdRow.studentCount || '—'} Anak Asuh × Rp 225.000 (SD/setara)</td><td class="right bold">${sdRow.subtotal > 0 ? formatRupiah(sdRow.subtotal) : 'Rp ,-'}</td></tr>
      <tr><td>b) Dana bantuan untuk ${smpRow.studentCount || '—'} Anak Asuh × Rp 275.000 (SMP/setara)</td><td class="right bold">${smpRow.subtotal > 0 ? formatRupiah(smpRow.subtotal) : 'Rp ,-'}</td></tr>
      <tr><td>c) Dana bantuan untuk ${smaRow.studentCount || '—'} Anak Asuh × Rp 425.000 (SMA/setara)</td><td class="right bold">${smaRow.subtotal > 0 ? formatRupiah(smaRow.subtotal) : 'Rp ,-'}</td></tr>
      <tr><td>d) Biaya Operasional penyaluran bantuan</td><td class="right bold">${formatRupiah(liaa.opsFeeAmount || 0)}</td></tr>
      <tr><td>e) Sisa dana ditambahkan ke biaya Operasional</td><td class="right">${liaa.sisaOpsAmount ? formatRupiah(liaa.sisaOpsAmount) : 'Rp ,-'}</td></tr>
      <tr><td class="right bold" style="border-top:1px solid #0f172a;padding-top:6px;">Total Pertanggungjawaban</td><td class="right bold" style="border-top:1px solid #0f172a;padding-top:6px;">${formatRupiah(totalAll)}</td></tr>
    </table>

    <p>Demikian Laporan Identitas Anak Asuh (LIAA) ini kami sampaikan, atas perhatian dan kebaikan Bapak/Ibu kami ucapkan terima kasih.</p>

    <div class="center bold" style="margin-top:18px;">Pengurus Yayasan LGN-OTA</div>
    <div class="sig-grid">
      <div class="sig-col">
        <div class="sig-space"></div>
        <div class="sig-name">${esc(OFFICIAL_SIGNATORIES.ketua.name)}</div>
        <div>Ketua</div>
      </div>
      <div class="stamp-box">E-2 TERVERIFIKASI<br/>SAH GNOTA</div>
      <div class="sig-col">
        <div class="sig-space"></div>
        <div class="sig-name">${esc(OFFICIAL_SIGNATORIES.sekretaris.name)}</div>
        <div>Sekretaris</div>
      </div>
    </div>
    <div class="doc-meta"><span>Prog/LIAA/SK · Tanggal Terbit: ${esc(formatDateIndo(liaa.generatedAt))}</span></div>
  </div>

  <div class="page-break">
    ${buildKopSuratHtml(logoUrl)}
    <div class="bold" style="font-size:12px;">DETIL ANAK ASUH PENERIMA BANTUAN ${esc(school?.tahunAjaran || 'TA 2026/2027')}</div>
    <div style="font-weight:700;color:#034a86;margin-bottom:8px;">OTA: ${esc(liaa.donorNama)} (Kode: ${esc(liaa.kodeAlokasi)})</div>
    <table class="no-border" style="margin-bottom:8px;">
      <tr><td style="width:140px;">PROPINSI</td><td>: ${esc(school?.provinsi || '—')}</td></tr>
      <tr><td>KABUPATEN / KOTA</td><td>: ${esc(school?.kabupaten || '—')}</td></tr>
      <tr><td>KECAMATAN</td><td>: ${esc(school?.kecamatan || '—')}</td></tr>
      <tr><td>NAMA SEKOLAH</td><td class="bold">: ${esc(liaa.schoolNama)}</td></tr>
      <tr><td>ALAMAT SEKOLAH</td><td>: ${esc(school?.alamat || '—')}</td></tr>
      <tr><td>KEPALA SEKOLAH</td><td>: ${esc(school?.kepalaSekolah || '—')} · Telp: ${esc(school?.telp || '—')}</td></tr>
    </table>
    <table>
      <thead>
        <tr>
          <th>NO</th><th>NAMA ANAK</th><th>KELAS</th><th>UMUR</th><th>L/P</th>
          <th>TGL. LAHIR</th><th>NAMA AYAH</th><th>PEKERJAAN AYAH</th><th>NAMA IBU</th><th>NAMA OTA</th>
        </tr>
      </thead>
      <tbody>
        ${studentRowsHtml || '<tr><td colspan="10" class="center">Daftar profil anak asuh terkait.</td></tr>'}
        <tr><td colspan="10" class="bold">TOTAL ANAK ${esc(liaa.schoolNama)} : ${students.length} Anak Asuh</td></tr>
      </tbody>
    </table>
    <div class="doc-meta">
      <span>TANGGAL CETAK: ${new Date().toLocaleDateString('id-ID')}</span>
      <span class="bold">LAMPIRAN LIAA / FORMULIR MKD</span>
    </div>
  </div>`;

  printHtmlDocument(`Surat LIAA - ${liaa.liaaNo}`, html);
}

/**
 * Unduh Surat LIAA sebagai dokumen PDF A4.
 */
export async function downloadSuratLiaaPDF({ liaa, school, students }) {
  const logoUrl = await getLogoDataUrl();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const totalNet = liaa.tierRows.reduce((s, r) => s + r.subtotal, 0);
  const totalAll = totalNet + (liaa.opsFeeAmount || 0) + (liaa.sisaOpsAmount || 0);

  if (logoUrl) doc.addImage(logoUrl, 'PNG', 16, 12, 16, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(3, 74, 134);
  doc.text(YAYASAN_INFO.namaResmi, 36, 19);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(YAYASAN_INFO.alamat, 36, 24);
  doc.line(16, 30, 194, 30);

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Kepada Yth.', 16, 40);
  doc.setFont('helvetica', 'bold');
  doc.text(liaa.donorNama, 16, 45);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nomor   : ${liaa.liaaNo}`, 16, 55);
  doc.text(`Perihal : Laporan Penyaluran Dana Bantuan Anak Asuh (${school?.tahunAjaran || 'TA 2026/2027'})`, 16, 61);

  const p1 = doc.splitTextToSize(
    `Dana bantuan sebesar ${formatRupiah(totalAll)} (${terbilangRupiah(totalAll)}) telah disalurkan ke ${liaa.schoolNama} dan terverifikasi Form E-2 (${liaa.e2Id}) dengan rincian:`,
    178
  );
  doc.text(p1, 16, 74);

  let y = 88;
  liaa.tierRows.forEach((tr) => {
    doc.text(`${tr.label}: ${tr.studentCount} AA`, 20, y);
    doc.text(formatRupiah(tr.subtotal), 192, y, { align: 'right' });
    y += 7;
  });
  doc.text(`Biaya Operasional Penyaluran`, 20, y);
  doc.text(formatRupiah(liaa.opsFeeAmount || 0), 192, y, { align: 'right' });
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL PERTANGGUNGJAWABAN`, 20, y);
  doc.text(formatRupiah(totalAll), 192, y, { align: 'right' });

  y += 14;
  doc.text(`Lampiran Detil Anak Asuh (${students.length} Profil Terverifikasi):`, 16, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  students.slice(0, 18).forEach((st, idx) => {
    doc.text(`${idx + 1}. ${st.nama} (${st.kelas}, ${st.usia} thn, ${st.gender}) - Ortu: ${st.isAlm ? 'Almarhum' : st.pekerjaanOrtu}`, 18, y);
    y += 5.5;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(OFFICIAL_SIGNATORIES.ketua.name, 46, 265, { align: 'center' });
  doc.text(OFFICIAL_SIGNATORIES.sekretaris.name, 164, 265, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('Ketua Yayasan GNOTA', 46, 270, { align: 'center' });
  doc.text('Sekretaris Yayasan GNOTA', 164, 270, { align: 'center' });

  doc.save(`Surat-LIAA-${String(liaa.liaaNo).replace(/[\\/]/g, '-')}.pdf`);
}
