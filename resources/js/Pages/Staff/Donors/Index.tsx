import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface Donor {
  id: number;
  code: string;
  category: string;
  name: string;
  email: string | null;
  whatsapp: string | null;
  donations_count: number;
}

export default function DonorsIndex({ donors }: { donors: { data: Donor[] } }) {
  const { data, setData, post, processing, reset } = useForm({
    category: 'Perorangan',
    name: '',
    email: '',
    whatsapp: '',
    address: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/staff/ota', { onSuccess: () => reset() });
  };

  return (
    <StaffLayout title="Data OTA">
      <Head title="Data OTA" />
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">Kode</th>
                <th scope="col" className="py-2 pr-3">Nama</th>
                <th scope="col" className="py-2 pr-3">Kategori</th>
                <th scope="col" className="py-2 pr-3">Kontak</th>
                <th scope="col" className="py-2 text-right">Donasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {donors.data.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 pr-3 font-mono text-xs">{d.code}</td>
                  <td className="py-3 pr-3 font-semibold">{d.name}</td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-gnota-chip px-2.5 py-0.5 text-xs font-semibold text-gnota-navy">
                      {d.category}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-gnota-muted">{d.email || d.whatsapp || '-'}</td>
                  <td className="py-3 text-right tabular-nums">{d.donations_count}</td>
                </tr>
              ))}
              {donors.data.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-gnota-muted">Belum ada data OTA.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-extrabold text-gnota-navy">Tambah OTA</h2>
          <div>
            <label htmlFor="cat" className="block text-sm font-semibold mb-1">Kategori</label>
            <select
              id="cat"
              value={data.category}
              onChange={(e) => setData('category', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm bg-white"
            >
              <option>Perorangan</option>
              <option>Perusahaan</option>
              <option>Badan/Organisasi</option>
            </select>
          </div>
          <div>
            <label htmlFor="name" className="block text-sm font-semibold mb-1">Nama</label>
            <input
              id="name"
              type="text"
              value={data.name}
              onChange={(e) => setData('name', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="wa" className="block text-sm font-semibold mb-1">WhatsApp</label>
            <input
              id="wa"
              type="text"
              value={data.whatsapp}
              onChange={(e) => setData('whatsapp', e.target.value)}
              className="w-full rounded-xl border border-gnota-border px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" disabled={processing} className="btn-primary w-full">
            Simpan OTA
          </button>
        </form>
      </div>
    </StaffLayout>
  );
}
