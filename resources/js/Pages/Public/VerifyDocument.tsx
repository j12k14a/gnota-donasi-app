import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

interface VerifyResult {
  doc_type: string;
  document_number: string;
  verify_code: string;
  version: number;
  issued_date: string;
  masked_name: string;
  amount: number;
  academic_year: string;
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function VerifyDocument({
  docType,
  query,
  searched,
  result,
}: {
  docType: string;
  query: string;
  searched: boolean;
  result: VerifyResult | null;
}) {
  const [type, setType] = useState(docType || 'KUITANSI');
  const [q, setQ] = useState(query || '');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.get('/cek-dokumen', { type, q }, { preserveState: true });
  };

  return (
    <PublicLayout>
      <Head title="Cek Dokumen" />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gnota-navy">Cek Keaslian Dokumen</h1>
          <p className="text-sm text-gnota-muted mt-1">
            Masukkan nomor dokumen atau kode verifikasi untuk memeriksa Kuitansi, UTK, atau LIAA.
          </p>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          <div>
            <label htmlFor="doc_type" className="block text-sm font-semibold mb-1">Jenis dokumen</label>
            <select
              id="doc_type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm bg-white"
            >
              <option value="KUITANSI">Kuitansi</option>
              <option value="UTK">UTK</option>
              <option value="LIAA">LIAA</option>
            </select>
          </div>
          <div>
            <label htmlFor="query" className="block text-sm font-semibold mb-1">Nomor dokumen atau kode verifikasi</label>
            <input
              id="query"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Contoh: 001/BDH/PP/XII/2026"
              className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full">Periksa Dokumen</button>
        </form>

        {searched && result && (
          <div className="card border-gnota-success/40 bg-green-50/60 space-y-3">
            <span className="inline-flex items-center rounded-full bg-gnota-success text-white px-3 py-1 text-xs font-semibold">
              Dokumen Sah
            </span>
            <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2 tabular-nums">
              <div><dt className="text-gnota-muted">Jenis</dt><dd className="font-semibold">{result.doc_type}</dd></div>
              <div><dt className="text-gnota-muted">Nomor</dt><dd className="font-semibold">{result.document_number}</dd></div>
              <div><dt className="text-gnota-muted">Tanggal terbit</dt><dd className="font-semibold">{result.issued_date}</dd></div>
              <div><dt className="text-gnota-muted">Nama donatur (disamarkan)</dt><dd className="font-semibold">{result.masked_name}</dd></div>
              <div><dt className="text-gnota-muted">Jumlah</dt><dd className="font-semibold">{rp(result.amount)}</dd></div>
              <div><dt className="text-gnota-muted">Tahun ajaran</dt><dd className="font-semibold">{result.academic_year}</dd></div>
            </dl>
          </div>
        )}

        {searched && !result && (
          <div className="card border-gnota-danger/40 bg-red-50/60 text-sm text-gnota-danger">
            Dokumen tidak ditemukan. Pastikan jenis dan nomor atau kode verifikasi sudah benar.
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
