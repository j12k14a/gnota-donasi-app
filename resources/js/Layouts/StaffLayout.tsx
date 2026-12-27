import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  School,
  GitBranch,
  FileText,
  ClipboardCheck,
  History,
  GraduationCap,
  ShieldCheck,
  KeyRound,
  UserCog,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

interface AuthUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
  two_factor_enabled: boolean;
}

interface PageProps {
  auth: { user: AuthUser | null };
  flash?: { success?: string; warning?: string; error?: string };
  [key: string]: unknown;
}

const navItems: { label: string; href: string; icon: typeof Users; role?: string }[] = [
  { label: 'Dashboard', href: '/staff', icon: LayoutDashboard },
  { label: 'OTA', href: '/staff/ota', icon: Users },
  { label: 'Donasi', href: '/staff/donasi', icon: HeartHandshake },
  { label: 'Sekolah & Siswa', href: '/staff/sekolah', icon: School },
  { label: 'Alokasi', href: '/staff/alokasi', icon: GitBranch },
  { label: 'Dokumen', href: '/staff/dokumen', icon: FileText },
  { label: 'Pengembalian E2', href: '/staff/e2', icon: ClipboardCheck },
  { label: 'History', href: '/staff/history', icon: History },
  { label: 'Naik Kelas', href: '/staff/naik-kelas', icon: GraduationCap },
  { label: 'Akun Staf', href: '/staff/akun', icon: UserCog, role: 'Super Admin' },
  { label: 'Kata Sandi', href: '/staff/security/password', icon: KeyRound },
  { label: 'Keamanan 2FA', href: '/staff/security/two-factor', icon: ShieldCheck },
];

export default function StaffLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const { auth, flash, errors } = usePage<PageProps>().props;
  const problems = [flash?.error, ...Object.values((errors ?? {}) as Record<string, string | Record<string, string>>).flatMap((e) => (typeof e === 'string' ? [e] : Object.values(e)))].filter(Boolean);
  const currentUrl = typeof window !== 'undefined' ? window.location.pathname : '';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const renderSidebarContent = (showClose = false) => (
    <div className="flex flex-col h-full bg-gnota-navy text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link href="/staff" onClick={() => setMobileNavOpen(false)} className="font-extrabold text-lg tracking-tight text-white">
          GNOTA <span className="text-gnota-sky font-semibold text-xs ml-1">STAF</span>
        </Link>
        {showClose && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Tutup menu"
            className="p-1.5 rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.filter((item) => !item.role || auth.user?.roles?.includes(item.role)).map((item) => {
          const Icon = item.icon;
          const active = currentUrl === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileNavOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ease-expressive ${
                active
                  ? 'bg-gnota-sky text-gnota-navy shadow-sm'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10 text-xs text-white/75 space-y-2 shrink-0">
        <div>
          <p className="font-semibold text-white">{auth.user?.name}</p>
          <p className="text-gnota-sky">{auth.user?.roles?.join(', ')}</p>
        </div>
        <button
          type="button"
          onClick={() => router.post('/logout')}
          className="flex items-center gap-2 text-white/80 hover:text-white transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-gnota-bg text-gnota-text">
      <aside className="w-64 shrink-0 border-r-2 border-gnota-sky/60 hidden md:block sticky top-0 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl border-r-2 border-gnota-sky/60">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gnota-border px-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu staf"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gnota-border text-gnota-navy hover:bg-gnota-chip shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-gnota-navy truncate">{title}</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gnota-chip px-3 py-1 text-xs font-semibold text-gnota-navy shrink-0">
            {auth.user?.two_factor_enabled ? (
              <>
                <span className="w-2 h-2 rounded-full bg-gnota-success" />
                2FA Aktif
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-gnota-warning" />
                2FA Belum Aktif
              </>
            )}
          </span>
        </header>

        <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-4">
          {problems.length > 0 && (
            <div role="alert" className="rounded-xl border border-gnota-danger/30 bg-gnota-dangerContainer px-4 py-3 text-sm text-gnota-danger">
              {problems.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
          {flash?.warning && (
            <div className="rounded-xl border border-gnota-warning/30 bg-amber-50 px-4 py-3 text-sm text-gnota-warning">
              {flash.warning}
            </div>
          )}
          {flash?.success && (
            <div className="rounded-xl border border-gnota-success/30 bg-green-50 px-4 py-3 text-sm text-gnota-success">
              {flash.success}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
