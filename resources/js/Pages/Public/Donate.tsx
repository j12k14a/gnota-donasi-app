import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

interface PackageRate {
  id: number;
  level: 'SD' | 'SMP' | 'SMA';
  net_aid: number;
  ops_fee: number;
  total_price: number;
}

interface BankInfo {
  bank_name?: string;
  account_number?: string;
  account_name?: string;
}

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function Donate({
  rates,
  initialLevel,
  initialCount,
  bankInfo,
}: {
  rates: PackageRate[];
  initialLevel: 'SD' | 'SMP' | 'SMA';
  initialCount: number;
  bankInfo: BankInfo;
}) {
  const { flash } = usePage<{ flash?: { success?: string } }>().props;
  const { data, setData, post, processing, errors } = useForm({
    level: initialLevel,
    child_count: initialCount,
    category: 'Perorangan',
    name: '',
    email: '',
    whatsapp: '',
    address: '',
    notes: '',
    proof: null as File | null,
  });

  const activeRate = rates.find((r) => r.level === data.level) ?? rates[0];
  const total = activeRate ? activeRate.total_price * data.child_count : 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/donasi', { forceFormData: true });
  };

  return (
    <PublicLayout>
      <Head title="Beri Donasi" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-extrabold text-gnota-navy mb-2">Beri Donasi</h1>
        <p className="text-sm text-gnota-muted mb-8">
          Donasi Anda berstatus <strong>menunggu verifikasi</strong> sampai tim Keuangan memvalidasi dana masuk, kemudian UTK dan Kuitansi resmi diterbitkan.
        </p>

        {flash?.success && (
          <div className="mb-6 rounded-xl border border-gnota-success/30 bg-green-50 px-4 py-3 text-sm text-gnota-success">
            {flash.success}
          </div>
        )}

        <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="card space-y-4">
              <h2 className="font-extrabold text-gnota-navy">1. Pilih Paket & Jumlah Anak</h2>
              <div className="flex gap-2">
                {rates.map((r) => (
                  <button
                    key={r.level}
                    type="button"
                    onClick={() => setData('level', r.level)}
                    className={`flex-1 rounded-full py-2 text-sm font-semibold border transition ${
                      data.level === r.level
                        ? 'bg-gnota-blue text-white border-gnota-blue'
                        : 'bg-white text-gnota-text border-gnota-border'
                    }`}
                  >
                    {r.level} ({rp(r.total_price)})
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="child_count" className="block text-sm font-semibold mb-1">Jumlah anak</label>
                <input
                  id="child_count"
                  type="number"
                  min={1}
                  max={500}
                  value={data.child_count}
                  onChange={(e) => setData('child_count', Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm tabular-nums"
                />
                {errors.child_count && <p className="text-xs text-gnota-danger mt-1">{errors.child_count}</p>}
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-extrabold text-gnota-navy">2. Data Orang Tua Asuh (OTA)</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className="block text-sm font-semibold mb-1">Kategori</label>
                  <select
                    id="category"
                    value={data.category}
                    onChange={(e) => setData('category', e.target.value)}
                    className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm bg-white"
                  >
                    <option>Perorangan</option>
                    <option>Perusahaan</option>
                    <option>Badan/Organisasi</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold mb-1">Nama lengkap / instansi</label>
                  <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm"
                    required
                  />
                  {errors.name && <p className="text-xs text-gnota-danger mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold mb-1">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm"
                    required
                  />
                  {errors.email && <p className="text-xs text-gnota-danger mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="whatsapp" className="block text-sm font-semibold mb-1">WhatsApp</label>
                  <input
                    id="whatsapp"
                    type="text"
                    value={data.whatsapp}
                    onChange={(e) => setData('whatsapp', e.target.value)}
                    className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="address" className="block text-sm font-semibold mb-1">Alamat</label>
                <textarea
                  id="address"
                  rows={2}
                  value={data.address}
                  onChange={(e) => setData('address', e.target.value)}
                  className="w-full rounded-xl border border-gnota-border px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-extrabold text-gnota-navy">3. Instruksi Transfer & Bukti</h2>
              <div className="rounded-xl bg-gnota-surface p-4 text-sm space-y-1">
                <p><strong>Bank:</strong> {bankInfo.bank_name ?? '-'}</p>
                <p><strong>Nomor Rekening:</strong> <span className="tabular-nums font-bold">{bankInfo.account_number ?? '-'}</span></p>
                <p><strong>Atas Nama:</strong> {bankInfo.account_name ?? '-'}</p>
              </div>
              <div>
                <label htmlFor="proof" className="block text-sm font-semibold mb-1">Unggah bukti transfer (JPG/PNG/PDF, maks. 4 MB)</label>
                <input
                  id="proof"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setData('proof', e.target.files?.[0] ?? null)}
                  className="w-full text-sm"
                />
              </div>
            </div>
          </div>

          <aside className="card space-y-4 lg:sticky lg:top-6">
            <h2 className="font-extrabold text-gnota-navy">Ringkasan Donasi</h2>
            <div className="text-sm space-y-2 border-b border-gnota-border pb-4 tabular-nums">
              <p className="flex justify-between"><span>Jenjang</span><strong>{data.level}</strong></p>
              <p className="flex justify-between"><span>Jumlah anak</span><strong>{data.child_count}</strong></p>
              <p className="flex justify-between"><span>Hak bersih anak</span><span>{rp((activeRate?.net_aid ?? 0) * data.child_count)}</span></p>
              <p className="flex justify-between"><span>Operasional</span><span>{rp((activeRate?.ops_fee ?? 0) * data.child_count)}</span></p>
            </div>
            <div className="flex justify-between items-center tabular-nums">
              <span className="font-semibold text-gnota-muted">Total</span>
              <span className="text-2xl font-extrabold text-gnota-blue">{rp(total)}</span>
            </div>
            <button type="submit" disabled={processing} className="btn-primary w-full">
              {processing ? 'Mengirim...' : 'Kirim Donasi'}
            </button>
          </aside>
        </form>
      </div>
    </PublicLayout>
  );
}
