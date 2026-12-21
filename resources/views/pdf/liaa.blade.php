<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>LIAA {{ $document->document_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1B2430; line-height: 1.45; }
        .header { border-bottom: 2px solid #12233F; padding-bottom: 6px; margin-bottom: 12px; }
        .header h1 { margin: 0; font-size: 14px; color: #12233F; }
        table.data { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 9px; }
        table.data th, table.data td { border: 1px solid #D8DEE6; padding: 4px; text-align: left; }
        table.data th { background: #EDF1F6; }
        .signatures { width: 100%; margin-top: 28px; text-align: center; }
        .signatures td { width: 50%; padding-top: 40px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $foundation_name ?? 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh' }}</h1>
        <p style="margin:2px 0 0; font-size:9px; color:#4A5565;">Laporan Identitas Anak Asuh (LIAA) &bull; Nomor: {{ $document->document_number }}</p>
    </div>

    <p>Kepada Yth. <strong>{{ $donor->name }}</strong></p>
    <p>Perihal: <strong>Laporan Penyaluran Dana Bantuan Anak Asuh TA {{ $allocation->academic_year }}</strong></p>
    <p>Dana sebesar <strong>Rp {{ number_format($allocation->total_amount, 0, ',', '.') }}</strong> (<em>{{ $terbilang }}</em>) telah disalurkan ke <strong>{{ $school->name }}</strong> ({{ $allocation->level }}) untuk {{ $allocation->child_count }} anak asuh.</p>

    <table class="data">
        <thead>
            <tr><th>No</th><th>Nama Anak</th><th>Kelas</th><th>L/P</th><th>Orang Tua</th></tr>
        </thead>
        <tbody>
            @foreach($students as $i => $s)
                <tr>
                    <td>{{ $i + 1 }}</td>
                    <td>{{ $s->name }}</td>
                    <td>{{ $s->grade }}</td>
                    <td>{{ $s->gender }}</td>
                    <td>{{ $s->father_name ?? '-' }} / {{ $s->mother_name ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="signatures">
        <tr>
            <td><u>Ketua</u><br>Yayasan GNOTA</td>
            <td><u>Sekretaris</u><br>Yayasan GNOTA</td>
        </tr>
    </table>
    <p style="font-size:8px; color:#4A5565; margin-top:16px;">Kode Verifikasi: <strong>{{ $document->verify_code }}</strong> | Cek keaslian di portal publik GNOTA.</p>
</body>
</html>
