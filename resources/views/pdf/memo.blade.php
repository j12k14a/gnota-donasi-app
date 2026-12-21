<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Memo {{ $memo->memo_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1B2430; line-height: 1.5; }
        h1 { font-size: 14px; color: #12233F; border-bottom: 2px solid #12233F; padding-bottom: 6px; }
        table.meta td { padding: 2px 6px 2px 0; }
    </style>
</head>
<body>
    <h1>MEMO KETUA — Yayasan Lembaga GNOTA</h1>
    <table class="meta">
        <tr><td>Nomor</td><td>: <strong>{{ $memo->memo_number }}</strong></td></tr>
        <tr><td>Kepada</td><td>: Pengurus Yayasan GNOTA</td></tr>
        <tr><td>Dari</td><td>: Ketua Yayasan</td></tr>
        <tr><td>Tanggal</td><td>: {{ ($memo->approved_at ?? now())->format('d F Y') }}</td></tr>
        <tr><td>Perihal</td><td>: Penyaluran Dana Bantuan TA {{ $memo->academic_year }} Tahap {{ $memo->stage }}</td></tr>
    </table>
    <p>Rincian alokasi:</p>
    <ul>
        <li>Sekolah: {{ $memo->allocation->school->name }} ({{ $memo->allocation->level }})</li>
        <li>OTA: {{ $memo->allocation->donation->donor->name }}</li>
        <li>Jumlah anak: {{ $memo->allocation->child_count }} anak</li>
        <li>Hak bersih anak: Rp {{ number_format($memo->allocation->net_aid_total, 0, ',', '.') }}</li>
        <li>Biaya operasional: Rp {{ number_format($memo->allocation->ops_fee_total, 0, ',', '.') }}</li>
        <li><strong>Total: Rp {{ number_format($memo->allocation->total_amount, 0, ',', '.') }}</strong></li>
    </ul>
    <p>Status: <strong>{{ strtoupper($memo->status) }}</strong></p>
</body>
</html>
