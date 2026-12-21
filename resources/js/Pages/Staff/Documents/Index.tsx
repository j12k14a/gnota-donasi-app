import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface DocumentRow {
  id: number;
  doc_type: string;
  document_number: string;
  verify_code: string;
  version: number;
  recipient_name: string | null;
  amount: number;
  issued_date: string | null;
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function DocumentsIndex({
  documents,
  filterType,
}: {
  documents: { data: DocumentRow[] };
  filterType: string;
}) {
  const [type, setType] = useState(filterType || '');
  const types = ['', 'UTK', 'KUITANSI', 'LIAA', 'MEMO', 'MKD', 'E2'];

  const applyFilter = (val: string) => {
    setType(val);
    router.get('/staff/dokumen', val ? { type: val } : {}, { preserveState: true });
  };

  return (
    <StaffLayout title="Daftar Dokumen Resmi">
      <Head title="Dokumen" />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t || 'all'}
              type="button"
              onClick={() => applyFilter(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                type === t
                  ? 'bg-gnota-blue text-white border-gnota-blue'
                  : 'bg-white text-gnota-text border-gnota-border'
              }`}
            >
              {t || 'Semua'}
            </button>
          ))}
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">Jenis</th>
                <th scope="col" className="py-2 pr-3">Nomor Dokumen</th>
                <th scope="col" className="py-2 pr-3">Penerima</th>
                <th scope="col" className="py-2 pr-3">Tanggal</th>
                <th scope="col" className="py-2 pr-3 text-right">Jumlah</th>
                <th scope="col" className="py-2 pr-3 text-center">Versi</th>
                <th scope="col" className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {documents.data.map((doc) => (
                <tr key={doc.id}>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-gnota-chip px-2.5 py-0.5 text-xs font-semibold text-gnota-navy">
                      {doc.doc_type}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">{doc.document_number}</td>
                  <td className="py-3 pr-3">{doc.recipient_name ?? '-'}</td>
                  <td className="py-3 pr-3 tabular-nums text-xs">{doc.issued_date?.slice(0, 10) ?? '-'}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{rp(doc.amount)}</td>
                  <td className="py-3 pr-3 text-center tabular-nums">v{doc.version}</td>
                  <td className="py-3 text-right">
                    <a
                      href={`/staff/dokumen/${doc.id}/download`}
                      className="text-xs font-semibold text-gnota-blue underline"
                    >
                      Unduh PDF
                    </a>
                  </td>
                </tr>
              ))}
              {documents.data.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-gnota-muted">Belum ada dokumen resmi terbit.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
