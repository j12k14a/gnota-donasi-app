import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface E2Allocation {
  id: number;
  child_count: number;
  donation: { donor: { name: string } };
  liaa_report: { id: number } | null;
}

interface E2Row {
  id: number;
  academic_year: string;
  stage: number;
  status: string;
  due_date: string | null;
  school: { id: number; name: string; npsn: string; e2_blocked: boolean };
  allocations: E2Allocation[];
}

const statusLabel: Record<string, string> = {
  menunggu: 'Menunggu',
  kembali: 'Kembali',
  tidak_kembali: 'Tidak kembali',
};

const statusClass: Record<string, string> = {
  menunggu: 'bg-gnota-warningContainer text-gnota-warning',
  kembali: 'bg-gnota-successContainer text-gnota-success',
  tidak_kembali: 'bg-gnota-dangerContainer text-gnota-danger',
};

function ReturnForm({ row, onDone }: { row: E2Row; onDone: () => void }) {
  const form = useForm<{ received_date: string; notes: string; e2_file: File | null; photo: File | null; receipt: File | null }>({
    received_date: new Date().toLocaleDateString('en-CA'),
    notes: '',
    e2_file: null,
    photo: null,
    receipt: null,
  });
  const files = [
    { key: 'e2_file' as const, label: 'Form E-2 bertanda tangan', accept: '.pdf,image/png,image/jpeg' },
    { key: 'photo' as const, label: 'Foto kegiatan', accept: 'image/png,image/jpeg' },
    { key: 'receipt' as const, label: 'Bukti bayar atau pembelian', accept: '.pdf,image/png,image/jpeg' },
  ];
  // Server online menolak kiriman di atas 4,5 MB.
  const tooBig = files.reduce((sum, f) => sum + (form.data[f.key]?.size ?? 0), 0) > 4 * 1024 * 1024;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (tooBig) return;
        form.post(`/staff/e2/${row.id}/kembali`, { forceFormData: true, onSuccess: onDone });
      }}
      className="grid gap-3 sm:grid-cols-2"
    >
      <label className="text-xs font-semibold">
        Tanggal diterima
        <input type="date" className="field" value={form.data.received_date} onChange={(e) => form.setData('received_date', e.target.value)} />
      </label>
      <label className="text-xs font-semibold">
        Catatan
        <input type="text" maxLength={500} className="field" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
      </label>
      {files.map((f) => (
        <label key={f.key} className="text-xs font-semibold">
          {f.label}
          <input type="file" accept={f.accept} className="field" onChange={(e) => form.setData(f.key, e.target.files?.[0] ?? null)} />
        </label>
      ))}
      {tooBig && <p role="alert" className="text-xs text-gnota-danger sm:col-span-2">Total ketiga berkas maksimal 4 MB. Perkecil fotonya dulu.</p>}
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" disabled={form.processing || tooBig} className="btn-primary px-4 py-2 text-xs">Simpan, E-2 kembali</button>
        <button type="button" onClick={onDone} className="btn-secondary px-4 py-2 text-xs">Batal</button>
      </div>
    </form>
  );
}

function NotReturnedForm({ row, onDone }: { row: E2Row; onDone: () => void }) {
  const form = useForm({ reason: '' });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.post(`/staff/e2/${row.id}/tidak-kembali`, { onSuccess: onDone });
      }}
      className="space-y-3"
    >
      <p className="text-xs text-gnota-danger">{row.school.name} akan diblokir dan tidak bisa menerima alokasi baru.</p>
      <label className="block text-xs font-semibold">
        Alasan
        <input type="text" required maxLength={300} className="field" value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={form.processing} className="btn-primary px-4 py-2 text-xs">Tandai tidak kembali</button>
        <button type="button" onClick={onDone} className="btn-secondary px-4 py-2 text-xs">Batal</button>
      </div>
    </form>
  );
}

export default function E2Index({ returns, filterStatus }: { returns: E2Row[]; filterStatus: string }) {
  const { auth } = usePage().props as any;
  const roles: string[] = auth?.user?.roles ?? [];
  const canMark = roles.some((r) => ['Super Admin', 'Pusat Data'].includes(r));
  const canLiaa = roles.some((r) => ['Super Admin', 'Fundraising', 'Program'].includes(r));
  const [open, setOpen] = useState<{ id: number; mode: 'kembali' | 'tidak' } | null>(null);
  const today = new Date().toLocaleDateString('en-CA');

  const filters = [
    { label: 'Semua', value: '' },
    { label: 'Menunggu', value: 'menunggu' },
    { label: 'Kembali', value: 'kembali' },
    { label: 'Tidak kembali', value: 'tidak_kembali' },
  ];

  return (
    <StaffLayout title="Pengembalian E-2 & LIAA">
      <Head title="Pengembalian E-2" />
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => router.get('/staff/e2', f.value ? { status: f.value } : {}, { preserveState: true })}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                filterStatus === f.value ? 'bg-gnota-blue text-white border-gnota-blue' : 'bg-white text-gnota-text border-gnota-border'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gnota-border text-gnota-muted">
                <th scope="col" className="py-2 pr-3">Sekolah</th>
                <th scope="col" className="py-2 pr-3">Tahap</th>
                <th scope="col" className="py-2 pr-3">OTA & LIAA</th>
                <th scope="col" className="py-2 pr-3">Batas</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gnota-border">
              {returns.map((r) => {
                const due = r.due_date?.slice(0, 10);
                const late = r.status === 'menunggu' && !!due && due < today;
                return (
                  <React.Fragment key={r.id}>
                    <tr className="align-top">
                      <td className="py-3 pr-3 font-semibold">
                        {r.school.name}
                        {r.school.e2_blocked && (
                          <span className="ml-2 rounded-full bg-gnota-dangerContainer px-2 py-0.5 text-[11px] font-semibold text-gnota-danger">Diblokir</span>
                        )}
                        <span className="block text-xs font-normal text-gnota-muted">NPSN {r.school.npsn}</span>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        Tahap {r.stage}
                        <span className="block text-xs text-gnota-muted">{r.academic_year}</span>
                      </td>
                      <td className="py-3 pr-3">
                        <ul className="space-y-1.5">
                          {r.allocations.map((a) => (
                            <li key={a.id} className="flex flex-wrap items-center gap-2">
                              <span>{a.donation.donor.name} ({a.child_count} anak)</span>
                              {a.liaa_report && <span className="text-xs font-semibold text-gnota-success">LIAA terbit</span>}
                              {!a.liaa_report && r.status === 'kembali' && canLiaa && (
                                <button type="button" onClick={() => router.post(`/staff/e2/${a.id}/liaa`)} className="btn-primary py-1 px-2.5 text-xs">
                                  Terbitkan LIAA
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className={`py-3 pr-3 tabular-nums text-xs whitespace-nowrap ${late ? 'font-semibold text-gnota-danger' : ''}`}>
                        {due ?? '-'}
                        {late && <span className="block">Terlambat</span>}
                      </td>
                      <td className="py-3 pr-3">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[r.status] ?? ''}`}>
                          {statusLabel[r.status] ?? r.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {canMark && r.status !== 'kembali' && (
                          <div className="flex flex-col items-end gap-1.5">
                            <button type="button" onClick={() => setOpen({ id: r.id, mode: 'kembali' })} className="btn-secondary whitespace-nowrap py-1 px-2.5 text-xs">
                              Tandai kembali
                            </button>
                            {r.status === 'menunggu' && (
                              <button type="button" onClick={() => setOpen({ id: r.id, mode: 'tidak' })} className="whitespace-nowrap text-xs font-semibold text-gnota-danger underline">
                                Tidak kembali
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                    {open?.id === r.id && (
                      <tr>
                        <td colSpan={6} className="bg-gnota-surface p-4">
                          {open.mode === 'kembali'
                            ? <ReturnForm row={r} onDone={() => setOpen(null)} />
                            : <NotReturnedForm row={r} onDone={() => setOpen(null)} />}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {returns.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-gnota-muted">Belum ada Form E-2. Form muncul setelah dana dicairkan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffLayout>
  );
}
