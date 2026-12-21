<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kuitansi {{ $document->document_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1B2430; }
        .sheet { border: 1px solid #12233F; padding: 14px; margin-bottom: 18px; }
        .header { border-bottom: 2px solid #12233F; padding-bottom: 6px; margin-bottom: 10px; }
        .header h1 { margin: 0; font-size: 14px; color: #12233F; }
        .header p { margin: 2px 0 0; font-size: 9px; color: #4A5565; }
        table.info { width: 100%; margin-bottom: 10px; }
        table.info td { padding: 2px 6px 2px 0; vertical-align: top; }
        table.items { width: 100%; border-collapse: collapse; margin-top: 8px; }
        table.items th, table.items td { border: 1px solid #D8DEE6; padding: 5px 8px; text-align: left; }
        table.items th { background: #EDF1F6; font-size: 10px; }
        .right { text-align: right; }
        .verify { font-size: 9px; color: #4A5565; margin-top: 8px; }
    </style>
</head>
<body>
    @foreach(['Lembar 1 - Penyumbang', 'Lembar 2 - Bendahara'] as $copyLabel)
        <div class="sheet">
            <div class="header">
                <h1>{{ $foundation_name ?? 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh' }}</h1>
                <p>KUITANSI RESMI &bull; {{ $copyLabel }}</p>
            </div>

            <table class="info">
                <tr><td style="width: 140px;">Nomor Kuitansi</td><td>: <strong>{{ $document->document_number }}</strong></td></tr>
                <tr><td>Telah terima dari</td><td>: {{ $donor->name }} ({{ $donor->category }})</td></tr>
                <tr><td>Alamat / Email</td><td>: {{ $donor->address ?? '-' }} / {{ $donor->email ?? '-' }}</td></tr>
                <tr><td>Uang sebesar</td><td>: <strong>Rp {{ number_format($donation->total_amount, 0, ',', '.') }}</strong> (<em>{{ $terbilang }}</em>)</td></tr>
                <tr><td>Guna pembayaran</td><td>: Donasi Program Satu Demi Satu TA {{ $donation->academic_year }}</td></tr>
            </table>

            <table class="items">
                <thead>
                    <tr>
                        <th>Kantong Dana</th>
                        <th>Jenjang</th>
                        <th class="right">Jumlah Anak</th>
                        <th class="right">Nominal (Rp)</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($items as $item)
                        <tr>
                            <td>{{ strtoupper($item->bucket) }}</td>
                            <td>{{ $item->level ?? '-' }}</td>
                            <td class="right">{{ $item->child_count > 0 ? $item->child_count : '-' }}</td>
                            <td class="right">{{ number_format($item->amount, 0, ',', '.') }}</td>
                        </tr>
                    @endforeach
                    <tr>
                        <th colspan="3" class="right">Total</th>
                        <th class="right">{{ number_format($donation->total_amount, 0, ',', '.') }}</th>
                    </tr>
                </tbody>
            </table>

            <p style="text-align: right; margin-top: 18px;">
                Jakarta, {{ $document->issued_date->format('d F Y') }}<br><br><br>
                <u>Bendahara</u>
            </p>
            <p class="verify">Kode Verifikasi: <strong>{{ $document->verify_code }}</strong> | Versi {{ $document->version }}</p>
        </div>
    @endforeach
</body>
</html>
