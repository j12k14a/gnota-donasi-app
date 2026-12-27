import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import StaffLayout from '@/Layouts/StaffLayout';

interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: string | null;
  active: boolean;
  two_factor: boolean;
  must_change_password: boolean;
}

interface Props {
  users: StaffUser[];
  roles: string[];
  issued: { email: string; password: string } | null;
}

function AccountForm({ roles, user, isSelf = false, onDone }: { roles: string[]; user?: StaffUser; isSelf?: boolean; onDone?: () => void }) {
  const form = useForm({ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const options = {
          preserveScroll: true,
          onSuccess: () => {
            form.reset();
            onDone?.();
          },
        };
        if (user) form.put(`/staff/akun/${user.id}`, options);
        else form.post('/staff/akun', options);
      }}
      className="space-y-4"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs font-semibold">
          Nama
          <input required maxLength={255} className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
        </label>
        <label className="text-xs font-semibold">
          Email
          <input required type="email" maxLength={255} autoComplete="off" className="field" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
        </label>
        <label className="text-xs font-semibold">
          Peran
          <select required disabled={isSelf} className="field" value={form.data.role} onChange={(e) => form.setData('role', e.target.value)}>
            <option value="">Pilih peran</option>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={form.processing} className="btn-primary px-4 py-2 text-xs">{user ? 'Simpan perubahan' : 'Buat akun'}</button>
        {user && <button type="button" onClick={onDone} className="btn-secondary px-4 py-2 text-xs">Batal</button>}
      </div>
    </form>
  );
}

function IssuedPassword({ issued }: { issued: NonNullable<Props['issued']> }) {
  const [copied, setCopied] = useState(false);

  return (
    <div role="status" className="space-y-2 rounded-xl border border-gnota-blue/30 bg-gnota-chip px-4 py-3 text-sm">
      <p>Kata sandi sementara untuk <strong>{issued.email}</strong>. Catat sekarang, karena tidak akan tampil lagi.</p>
      <div className="flex flex-wrap items-center gap-3">
        <code className="select-all rounded-lg bg-white px-3 py-1.5 text-base font-bold text-gnota-navy">{issued.password}</code>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(issued.password).then(() => setCopied(true)).catch(() => {})}
          className="btn-secondary px-3 py-1.5 text-xs"
        >
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </div>
      <p className="text-gnota-muted">Kata sandi ini wajib diganti saat pertama kali masuk.</p>
    </div>
  );
}

export default function UsersIndex({ users, roles, issued }: Props) {
  const { auth } = usePage().props as any;
  const [editing, setEditing] = useState<number | null>(null);
  const send = (question: string, url: string, data = {}) => {
    if (window.confirm(question)) router.post(url, data, { preserveScroll: true });
  };

  return (
    <StaffLayout title="Akun Staf">
      <Head title="Akun Staf" />
      {issued && <IssuedPassword key={issued.password} issued={issued} />}
      <div className="card space-y-4">
        <h2 className="font-extrabold text-gnota-navy">Tambah akun staf</h2>
        <AccountForm roles={roles} />
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gnota-border text-gnota-muted">
              <th scope="col" className="py-2 pr-3">Nama</th>
              <th scope="col" className="py-2 pr-3">Peran</th>
              <th scope="col" className="py-2 pr-3">2FA</th>
              <th scope="col" className="py-2 pr-3">Status</th>
              <th scope="col" className="py-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gnota-border">
            {users.map((u) => {
              const isSelf = u.id === auth.user.id;
              const action = 'text-xs font-semibold text-gnota-blue underline';
              return (
                <React.Fragment key={u.id}>
                  <tr>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{u.name}{isSelf && ' (Anda)'}</p>
                      <p className="text-xs text-gnota-muted">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3">{u.role ?? 'Belum ada'}</td>
                    <td className="py-3 pr-3 text-xs">{u.two_factor ? 'Aktif' : 'Belum'}</td>
                    <td className="py-3 pr-3">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.active ? 'bg-green-50 text-gnota-success' : 'bg-gnota-dangerContainer text-gnota-danger'}`}>
                        {u.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                      {u.active && u.must_change_password && <p className="mt-1 text-xs text-gnota-muted">Belum ganti sandi</p>}
                    </td>
                    <td className="space-x-3 py-3 text-right">
                      <button type="button" onClick={() => setEditing(editing === u.id ? null : u.id)} className={action}>Ubah</button>
                      {!isSelf && u.active && (
                        <>
                          <button type="button" className={action} onClick={() => send(`Reset kata sandi ${u.name}? Kata sandi lama langsung tidak berlaku.`, `/staff/akun/${u.id}/reset-sandi`)}>Reset sandi</button>
                          {u.two_factor && <button type="button" className={action} onClick={() => send(`Reset 2FA ${u.name}? Pastikan permintaan ini benar dari pemilik akun.`, `/staff/akun/${u.id}/reset-2fa`)}>Reset 2FA</button>}
                          <button type="button" className="text-xs font-semibold text-gnota-danger underline" onClick={() => send(`Nonaktifkan akun ${u.name}? Pemilik akun langsung dikeluarkan.`, `/staff/akun/${u.id}/status`, { active: false })}>Nonaktifkan</button>
                        </>
                      )}
                      {!isSelf && !u.active && <button type="button" className={action} onClick={() => send(`Aktifkan lagi akun ${u.name}?`, `/staff/akun/${u.id}/status`, { active: true })}>Aktifkan</button>}
                    </td>
                  </tr>
                  {editing === u.id && (
                    <tr>
                      <td colSpan={5} className="bg-gnota-bg p-4">
                        <AccountForm roles={roles} user={u} isSelf={isSelf} onDone={() => setEditing(null)} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </StaffLayout>
  );
}
