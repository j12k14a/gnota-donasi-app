import React from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface AllocationRow {
  id: number;
  level: string;
  stage: number;
  bucket: string;
  child_count: number;
  total_amount: number;
  status: string;
  school: { name: string };
  donation: { donor: { name: string } };
  memo?: { id: number; memo_number: string; status: string; ketua_approved_by: number | null; bendahara_approved_by: number | null; signed_pdf_path: string | null; fpd?: { id: number; fpd_number: string; status: string } | null } | null;
}

interface DonationOption { id: number; academic_year: string; donor: { name: string } }
interface SchoolOption {
  id: number;
  name: string;
  level: string;
  muslim_only_eligible: boolean;
  students: { id: number; name: string; grade: number; religion: string | null }[];
}

const bucketLabel: Record<string, string> = { restricted_aid: 'Paket anak asuh', zakat: 'Zakat', donasi_umum: 'Donasi umum' };

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const fpdNext: Record<string, string> = { draf: 'Ajukan FPD', diajukan: 'Tandai Siap Cair', siap_cair: 'Tandai Dicairkan' };

function AllocationForm({ donations, schools }: { donations: DonationOption[]; schools: SchoolOption[] }) {
  const form = useForm({ donation_id: '', school_id: '', stage: '1', bucket: 'restricted_aid', student_ids: [] as number[] });
  const zakat = form.data.bucket === 'zakat';
  const school = schools.find((s) => String(s.id) === form.data.school_id);
  const students = (school?.students ?? []).filter((s) => !zakat || s.religion?.toLowerCase() === 'islam');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.post('/staff/alokasi', { preserveScroll: true, onSuccess: () => form.setData('student_ids', []) });
      }}
      className="card space-y-4"
    >
      <h2 className="font-extrabold text-gnota-navy">Tambah alokasi</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold">
          Donasi terverifikasi
          <select required className="field" value={form.data.donation_id} onChange={(e) => form.setData('donation_id', e.target.value)}>
            <option value="">Pilih donasi</option>
            {donations.map((d) => <option key={d.id} value={d.id}>#{d.id} {d.donor.name} ({d.academic_year})</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Tahap penyaluran
          <select required className="field" value={form.data.stage} onChange={(e) => form.setData('stage', e.target.value)}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>Tahap {n}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Kantong dana
          <select className="field" value={form.data.bucket} onChange={(e) => form.setData({ ...form.data, bucket: e.target.value, school_id: '', student_ids: [] })}>
            {Object.entries(bucketLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Sekolah
          <select required className="field" value={form.data.school_id} onChange={(e) => form.setData({ ...form.data, school_id: e.target.value, student_ids: [] })}>
            <option value="">Pilih sekolah</option>
            {schools.filter((s) => !zakat || s.muslim_only_eligible).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.level})</option>)}
          </select>
        </label>
      </div>
      {school && (
        <fieldset>
          <legend className="text-xs font-semibold">Anak yang bisa dibantu ({form.data.student_ids.length} dipilih)</legend>
          <div className="mt-2 grid max-h-56 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {students.map((s) => (
              <label key={s.id} className="flex items-center gap-2 rounded-xl border border-gnota-border bg-white px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.data.student_ids.includes(s.id)}
                  onChange={(e) => form.setData('student_ids', e.target.checked
                    ? [...form.data.student_ids, s.id]
                    : form.data.student_ids.filter((id) => id !== s.id))}
                />
                {s.name} (kelas {s.grade})
              </label>
            ))}
            {students.length === 0 && <p className="text-sm text-gnota-muted">Tidak ada anak yang bisa dialokasikan di sekolah ini.</p>}
          </div>
        </fieldset>
      )}
      <button type="submit" disabled={form.processing || form.data.student_ids.length === 0} className="btn-primary">Simpan alokasi</button>
    </form>
  );
}

export default function AllocationsIndex({ allocations, donations, schools }: { allocations: AllocationRow[]; donations: DonationOption[]; schools: SchoolOption[] }) {
  const { auth } = usePage().props as any;
  const roles: string[] = auth?.user?.roles ?? [];
  const canApprove = roles.includes('Ketua') || roles.includes('Bendahara');
  const canWork = roles.some((r) => ['Super Admin', 'Fundraising', 'Program', 'Keuangan'].includes(r));
  const canAllocate = roles.some((r) => ['Super Admin', 'Fundraising', 'Program'].includes(r));
  const mine = (m: NonNullable<AllocationRow['memo']>) =>
    (roles.includes('Ketua') && !!m.ketua_approved_by) || (roles.includes('Bendahara') && !!m.bendahara_approved_by);
  return (
    <StaffLayout title="Alokasi & Dokumen Penyaluran">
      <Head title="Alokasi" />
      {canAllocate && <AllocationForm donations={donations} schools={schools} />}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-gnota-border text-gnota-muted">
              <th scope="col" className="py-2 pr-3">ID</th>
              <th scope="col" className="py-2 pr-3">OTA</th>
              <th scope="col" className="py-2 pr-3">Sekolah</th>
              <th scope="col" className="py-2 pr-3">Tahap</th>
              <th scope="col" className="py-2 pr-3">Kantong</th>
              <th scope="col" className="py-2 pr-3 text-right">Anak</th>
              <th scope="col" className="py-2 pr-3 text-right">Total</th>
              <th scope="col" className="py-2 pr-3">Status</th>
              <th scope="col" className="py-2 text-right">Dokumen & Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gnota-border">
            {allocations.map((a) => (
              <tr key={a.id}>
                <td className="py-3 pr-3 tabular-nums">#{a.id}</td>
                <td className="py-3 pr-3 font-semibold">{a.donation.donor.name}</td>
                <td className="py-3 pr-3">{a.school.name} ({a.level})</td>
                <td className="py-3 pr-3 tabular-nums">{a.stage}</td>
                <td className="py-3 pr-3 text-xs">{bucketLabel[a.bucket] ?? a.bucket}</td>
                <td className="py-3 pr-3 text-right tabular-nums">{a.child_count}</td>
                <td className="py-3 pr-3 text-right tabular-nums font-semibold">{rp(a.total_amount)}</td>
                <td className="py-3 pr-3">
                  <span className="rounded-full bg-gnota-chip px-2.5 py-0.5 text-xs font-semibold text-gnota-navy">
                    {a.status}
                  </span>
                </td>
                <td className="py-3 text-right space-x-2 space-y-1.5">
                  <a href={`/staff/alokasi/${a.id}/mkd`} className="text-xs font-semibold text-gnota-blue underline">MKD</a>
                  {a.status === 'terkunci' && (
                    <a href={`/staff/alokasi/${a.id}/e2`} title="Satu form untuk semua anak di sekolah dan tahap ini" className="text-xs font-semibold text-gnota-blue underline">E-2</a>
                  )}
                  {!a.memo && canAllocate && (
                    <button type="button" onClick={() => router.post(`/staff/alokasi/${a.id}/memo`)} className="btn-secondary py-1 px-2.5 text-xs">
                      Buat Memo
                    </button>
                  )}
                  {a.memo && a.memo.status === 'menunggu_persetujuan' && (
                    <>
                      <span className="text-xs text-gnota-muted">
                        Ketua {a.memo.ketua_approved_by ? '✓' : '…'} · Bendahara {a.memo.bendahara_approved_by ? '✓' : '…'}
                      </span>
                      {canApprove && !mine(a.memo) && (
                        <button type="button" onClick={() => router.post(`/staff/memo/${a.memo!.id}/setujui`)} className="btn-primary py-1 px-2.5 text-xs">
                          Setujui Memo
                        </button>
                      )}
                    </>
                  )}
                  {a.memo && a.memo.status === 'disetujui' && canWork && !a.memo.signed_pdf_path && (
                    <label className="btn-secondary py-1 px-2.5 text-xs cursor-pointer">
                      Unggah memo TTD
                      <input type="file" accept="application/pdf" className="sr-only"
                        onChange={(e) => e.target.files?.[0] && router.post(`/staff/memo/${a.memo!.id}/ttd`, { file: e.target.files[0] }, { forceFormData: true })} />
                    </label>
                  )}
                  {a.memo?.fpd && fpdNext[a.memo.fpd.status] && canWork && (
                    <button type="button" onClick={() => router.post(`/staff/fpd/${a.memo!.fpd!.id}/lanjut`)} className="btn-primary py-1 px-2.5 text-xs">
                      {fpdNext[a.memo.fpd.status]}
                    </button>
                  )}
                  {a.memo?.fpd && <span className="text-xs text-gnota-muted">FPD: {a.memo.fpd.status}</span>}
                </td>
              </tr>
            ))}
            {allocations.length === 0 && (
              <tr><td colSpan={9} className="py-6 text-center text-gnota-muted">Belum ada alokasi.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </StaffLayout>
  );
}
