import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

const steps = [
  '1. Fundraising menginput data OTA.',
  '2. Donatur berdonasi; Keuangan memverifikasi dan sistem menerbitkan UTK & Kuitansi.',
  '3. Pusat Data mendata sekolah dan siswa (Form A & A-1) dengan master wilayah tetap.',
  '4. Saldo OTA terverifikasi dialokasikan ke sekolah, kelas, lalu siswa tertentu.',
  '5. Cetak Form MKD, Memo Ketua, dan FPD pengajuan dana.',
  '6. Setelah Memo disetujui Ketua dan Bendahara, cetak Form E-2 untuk ditandatangani sekolah.',
  '7. Form E-2 bertanda tangan kembali bersama foto dan nota/bukti bayar.',
  '8. Laporan Identitas Anak Asuh (LIAA) dibuka setelah Form E-2 sah.',
  '9. Pusat Data meng-generate dan mengunci History Penyaluran agregat.',
  '10. Tiap Juni dilakukan Naik Kelas (kelas akhir menjadi Lulus).',
];

export default function Accountability() {
  return (
    <PublicLayout>
      <Head title="Akuntabilitas" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div>
          <h1 className="text-3xl font-extrabold text-gnota-navy">Akuntabilitas 10 Tahap</h1>
          <p className="text-sm text-gnota-muted mt-1">Alur baku Yayasan GNOTA untuk menjaga transparansi dari donasi hingga laporan.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {steps.map((s) => (
            <div key={s} className="card py-4 text-sm text-gnota-text">{s}</div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="card"><h2 className="font-extrabold text-gnota-navy">UTK</h2><p className="text-xs text-gnota-muted mt-1">Surat Ucapan Terima Kasih resmi bernomor atomik.</p></div>
          <div className="card"><h2 className="font-extrabold text-gnota-navy">Kuitansi</h2><p className="text-xs text-gnota-muted mt-1">Bukti penerimaan dana dua lembar dengan rincian kantong.</p></div>
          <div className="card"><h2 className="font-extrabold text-gnota-navy">LIAA</h2><p className="text-xs text-gnota-muted mt-1">Laporan Identitas Anak Asuh, terkunci sampai Form E-2 sah.</p></div>
        </div>
      </div>
    </PublicLayout>
  );
}
