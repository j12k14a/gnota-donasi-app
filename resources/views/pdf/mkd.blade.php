<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Form MKD - {{ $allocation->school->name }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #1B2430; }
        h1 { font-size: 13px; margin: 0 0 4px; color: #12233F; }
        table.data { width: 100%; border-collapse: collapse; margin-top: 10px; }
        table.data th, table.data td { border: 1px solid #D8DEE6; padding: 4px; text-align: left; }
        table.data th { background: #EDF1F6; }
    </style>
</head>
<body>
    <h1>Form MKD — Detil Anak Asuh Penerima Bantuan</h1>
    <p>Sekolah: <strong>{{ $allocation->school->name }}</strong> ({{ $allocation->school->npsn }}) | Jenjang: {{ $allocation->level }} | OTA: {{ $allocation->donation->donor->name }}</p>
    <table class="data">
        <thead>
            <tr>
                <th>No</th><th>Nama Anak</th><th>Kelas</th><th>L/P</th><th>Agama</th><th>Nama Ayah</th><th>Pekerjaan Ayah</th><th>Nama Ibu</th><th>Nama OTA</th>
            </tr>
        </thead>
        <tbody>
            @foreach($allocation->students as $i => $s)
                <tr>
                    <td>{{ $i + 1 }}</td>
                    <td>{{ $s->name }}</td>
                    <td>{{ $s->grade }}</td>
                    <td>{{ $s->gender }}</td>
                    <td>{{ $s->religion ?? '-' }}</td>
                    <td>{{ $s->father_name ?? '-' }}</td>
                    <td>{{ $s->father_job ?? '-' }}</td>
                    <td>{{ $s->mother_name ?? '-' }}</td>
                    <td>{{ $allocation->donation->donor->name }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
    <p>Total anak: <strong>{{ $allocation->child_count }}</strong> | Dicetak: {{ now()->format('d F Y') }}</p>
</body>
</html>
