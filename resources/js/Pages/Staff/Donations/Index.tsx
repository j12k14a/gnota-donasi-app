import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface DonorOpt { id: number; code: string; name: string; category: string; }
interface DocRef { id: number; doc_type: string; document_number: string; verify_code: string; }
interface DonationRow {
  id: number;
  received_date: string;
  total_amount: number;
  status: string;
  terbilang?: string;
  donor: { name: string };
  documents: DocRef[];
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function DonationsIndex({
  donations,
  donors,
}: {
  donations: { data: DonationRow[] };
  donors: DonorOpt[];
}) {
  const { data, setData, post, processing, reset } = useForm({
    donor_id: donors[0]?.id ? String(donors[0].id) : '',
    received_date: new Date().toISOString().slice(0, 10),
    verification_reference: '',
    sd_count: 1,
    smp_count: 0,
    sma_count: 0,
    donasi_umum_amount: 0,
    zakat_amount: 0,
    sisa_ops_amount: 0,
    notes: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/staff/donasi', { onSuccess: () => reset('sd_count', 'smp_count', 'sma_count', 'donasi_umum_amount', 'zakat_amount', 'sisa_ops_amount', 'notes') });
  };

  return (
    <StaffLayout title="Donasi & Verifikasi">
      <Head title="Donasi & Verifikasi" />
      <div className="space-y-6">
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-extrabold text-gnota-navy">Input Donasi Baru</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="donor_id" className="block text-sm font-semibold mb-1">OTA</label>
              <select
                id="donor_id"
                value={data.donor_id}
                onChange={(e) => setData('donor_id', e.target.value)}
                className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
                required
              >
                <option value="">Pilih OTA</option>
                {donors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="received_date" className="block text-sm font-semibold mb-1">Tanggal diterima</label>
              <input
                id="received_date"
                type="date"
                value={data.received_date}
                onChange={(e) => setData('received_date', e.target.value)}
                className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="verification_reference" className="block text-sm font-semibold mb-1">Referensi mutasi</label>
              <input
                id="verification_reference"
                type="text"
                value={data.verification_reference}
                onChange={(e) => setData('verification_reference', e.target.value)}
                className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Anak SD</label>
              <input type="number" min={0} value={data.sd_count} onChange={(e) => setData('sd_count', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Anak SMP</label>
              <input type="number" min={0} value={data.smp_count} onChange={(e) => setData('smp_count', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Anak SMA</label>
              <input type="number" min={0} value={data.sma_count} onChange={(e) => setData('sma_count', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Donasi Umum</label>
              <input type="number" min={0} value={data.donasi_umum_amount} onChange={(e) => setData('donasi_umum_amount', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Zakat</label>
              <input type="number" min={0} value={data.zakat_amount} onChange={(e) => setData('zakat_amount', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sisa Ops</label>
              <input type="number" min={0} value={data.sisa_ops_amount} onChange={(e) => setData('sisa_ops_amount', Number(e.target.value) || 0)} className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm tabular-nums" />
            </div>
          </div>

          <button type="submit" disabled={processing} className="btn-primary">
            Simpan Donasi
          </button>
        </form>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">ID</th>
                <th scope="col" className="py-2 pr-3">OTA</th>
                <th scope="col" className="py-2 pr-3">Tanggal</th>
                <th scope="col" className="py-2 pr-3 text-right">Total</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 pr-3">Dokumen</th>
                <th scope="col" className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {donations.data.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 pr-3 tabular-nums">#{d.id}</td>
                  <td className="py-3 pr-3 font-semibold">{d.donor.name}</td>
                  <td className="py-3 pr-3 tabular-nums">{d.received_date?.slice(0, 10)}</td>
                  <td className="py-3 pr-3 text-right tabular-nums font-semibold">{rp(d.total_amount)}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      d.status === 'terverifikasi'
                        ? 'bg-green-50 text-gnota-success'
                        : d.status === 'dibatalkan'
                        ? 'bg-red-50 text-gnota-danger'
                        : 'bg-amber-50 text-gnota-warning'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 space-x-2">
                    {d.documents.map((doc) => (
                      <a
                        key={doc.id}
                        href={`/staff/dokumen/${doc.id}/download`}
                        className="text-xs font-semibold text-gnota-blue underline"
                      >
                        {doc.doc_type}
                      </a>
                    ))}
                  </td>
                  <td className="py-3 text-right">
                    {d.status === 'menunggu_verifikasi' && (
                      <button
                        type="button"
                        onClick={() => router.post(`/staff/donasi/${d.id}/verifikasi`)}
                        className="btn-secondary py-1 px-3 text-xs"
                      >
                        Verifikasi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {donations.data.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-gnota-muted">Belum ada donasi.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
