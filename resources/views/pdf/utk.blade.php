<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>UTK {{ $document->document_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1B2430; line-height: 1.5; }
        .header { border-bottom: 2px solid #12233F; padding-bottom: 8px; margin-bottom: 16px; }
        .header h1 { margin: 0; font-size: 15px; color: #12233F; }
        .header p { margin: 2px 0 0; font-size: 10px; color: #4A5565; }
        .meta { margin-bottom: 16px; }
        .meta td { padding: 2px 6px 2px 0; vertical-align: top; }
        .amount-box { border: 1px solid #1F4E8C; background: #EDF1F6; padding: 10px 14px; margin: 12px 0; }
        .signatures { width: 100%; margin-top: 36px; text-align: center; }
        .signatures td { width: 50%; vertical-align: bottom; padding-top: 48px; }
        .footer-verify { margin-top: 24px; font-size: 9px; color: #4A5565; border-top: 1px dashed #D8DEE6; padding-top: 6px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $foundation_name ?? 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh' }}</h1>
        <p>Program Satu Demi Satu &bull; Surat Ucapan Terima Kasih (UTK)</p>
    </div>

    <p style="text-align: right;">Jakarta, {{ $document->issued_date->format('d F Y') }}</p>

    <table class="meta">
        <tr><td>Nomor</td><td>: {{ $document->document_number }}</td></tr>
        <tr><td>Lampiran</td><td>: Kuitansi {{ $kuitansi_number ?? '-' }}</td></tr>
        <tr><td>Perihal</td><td>: <strong>Ucapan Terima Kasih</strong></td></tr>
    </table>

    <p>Kepada Yth.<br><strong>{{ $donor->name }}</strong><br>{{ $donor->email ?? '-' }}</p>

    <p>Dengan hormat,</p>
    <p>Terima kasih atas partisipasi Anda sebagai Orang Tua Asuh (OTA) pada Tahun Ajaran <strong>{{ $donation->academic_year }}</strong>. Dana yang telah kami terima pada tanggal <strong>{{ $donation->received_date->format('d F Y') }}</strong> adalah sebesar:</p>

    <div class="amount-box">
        <strong>Rp {{ number_format($donation->total_amount, 0, ',', '.') }}</strong><br>
        <em>Terbilang: {{ $terbilang }}</em>
    </div>

    <p>Rincian peruntukan:</p>
    <ul>
        @foreach($items as $item)
            <li>
                {{ strtoupper($item->bucket) }}
                @if($item->level) ({{ $item->level }}) @endif
                @if($item->child_count > 0) — {{ $item->child_count }} anak @endif
                : Rp {{ number_format($item->amount, 0, ',', '.') }}
            </li>
        @endforeach
    </ul>

    <p>Penyaluran akan dilaksanakan sesuai jadwal program, dan Laporan Identitas Anak Asuh (LIAA) akan disampaikan setelah Form E-2 bertanda tangan dari sekolah diterima dan divalidasi.</p>

    <table class="signatures">
        <tr>
            <td><u>Sekretaris</u><br>Yayasan GNOTA</td>
            <td><u>Bendahara</u><br>Yayasan GNOTA</td>
        </tr>
    </table>

    <div class="footer-verify">
        Kode Verifikasi: <strong>{{ $document->verify_code }}</strong> | Versi {{ $document->version }} | Cek keaslian di portal publik GNOTA menu Cek Dokumen.
    </div>
</body>
</html>
