<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Form E-2 - {{ $school->name }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 8.5px; color: #1B2430; }
        h1 { font-size: 12px; margin: 0 0 4px; color: #12233F; }
        table.data { width: 100%; border-collapse: collapse; margin-top: 8px; }
        table.data th, table.data td { border: 1px solid #1B2430; padding: 4px; text-align: left; }
        table.data th { background: #EDF1F6; }
    </style>
</head>
<body>
    <h1>FORMULIR E-2 — Formulir Monitoring Paket Bantuan Anak Asuh</h1>
    <p>
        TA {{ $academicYear }} | Tahap {{ ['', 'I', 'II', 'III'][$stage] ?? $stage }}<br>
        Sekolah: <strong>{{ $school->name }}</strong> ({{ $school->npsn }})<br>
        Alamat: {{ $school->address ?? '-' }}, Kec. {{ $school->district?->name ?? '-' }}, {{ $school->regency?->name ?? '-' }}, {{ $school->province?->name ?? '-' }}
    </p>
    <table class="data">
        <thead>
            <tr>
                <th>No</th><th>Nama Anak</th><th>Kelas</th><th>Usia</th><th>JK</th><th>Agama</th><th>Nama Ayah</th><th>Pekerjaan Ayah</th><th>Nama Ibu</th><th>Pekerjaan Ibu</th><th>Nama Donatur</th><th style="width:90px;">Tanda Terima</th>
            </tr>
        </thead>
        <tbody>
            @foreach($rows as $i => $row)
                @php($s = $row['student'])
                <tr>
                    <td>{{ $i + 1 }}</td>
                    <td>{{ $s->name }}</td>
                    <td>{{ $s->grade }}</td>
                    <td>{{ $s->birth_date?->age ?? '-' }}</td>
                    <td>{{ $s->gender }}</td>
                    <td>{{ $s->religion ?? '-' }}</td>
                    <td>{{ $s->father_name ?? '-' }}</td>
                    <td>{{ $s->father_job ?? '-' }}</td>
                    <td>{{ $s->mother_name ?? '-' }}</td>
                    <td>{{ $s->mother_job ?? '-' }}</td>
                    <td>{{ $row['donor'] }}</td>
                    <td>&nbsp;</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
