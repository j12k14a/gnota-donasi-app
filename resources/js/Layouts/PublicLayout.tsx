import React from 'react';
import { Link, usePage } from '@inertiajs/react';

interface SharedProps {
  auth?: { user: { id: number; name: string } | null };
  settings?: {
    pub_number?: string;
    pse_number?: string;
    foundation_name?: string;
  };
  [key: string]: unknown;
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { auth, settings } = usePage<SharedProps>().props;

  return (
    <div className="min-h-screen flex flex-col bg-white text-gnota-text">
      {/* White sticky navbar matching gn-ota.or.id (66px) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gnota-border/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[66px] flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gnota-blue text-white font-extrabold text-sm">
              GN
            </span>
            <div className="leading-tight">
              <p className="font-extrabold text-base text-gnota-navy tracking-tight">GNOTA</p>
              <p className="text-[10px] font-semibold text-gnota-muted hidden sm:block">Gerakan Nasional Orang Tua Asuh</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold text-gnota-text">
            <Link href="/" className="px-3.5 py-2 rounded-full hover:bg-gnota-chip hover:text-gnota-blue transition">Beranda</Link>
            <a href="/#paket" className="px-3.5 py-2 rounded-full hover:bg-gnota-chip hover:text-gnota-blue transition">Paket</a>
            <Link href="/akuntabilitas" className="px-3.5 py-2 rounded-full hover:bg-gnota-chip hover:text-gnota-blue transition">Akuntabilitas</Link>
            <Link href="/penyaluran" className="px-3.5 py-2 rounded-full hover:bg-gnota-chip hover:text-gnota-blue transition">Penyaluran</Link>
            <Link href="/cek-dokumen" className="px-3.5 py-2 rounded-full hover:bg-gnota-chip hover:text-gnota-blue transition">Cek Dokumen</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {auth?.user ? (
              <a
                href="/staff"
                className="px-4 py-2 rounded-full text-sm font-semibold text-gnota-navy hover:bg-gnota-chip transition hidden sm:inline-flex"
              >
                Dashboard staf
              </a>
            ) : (
              <a
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-semibold text-gnota-navy hover:bg-gnota-chip transition hidden sm:inline-flex"
              >
                Masuk
              </a>
            )}
            <Link
              href="/donasi"
              className="inline-flex items-center justify-center rounded-full bg-gnota-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-gnota-navy transition shadow-sm"
            >
              Donasi Sekarang
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Primary brand blue footer matching gn-ota.or.id (#1C64A6) */}
      <footer className="bg-gnota-blue text-white pt-14 pb-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-10 pb-10 border-b border-white/15">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-gnota-blue font-extrabold text-sm">
                GN
              </span>
              <p className="font-extrabold text-lg">
                {settings?.foundation_name ?? 'Yayasan Lembaga Gerakan Nasional Orang Tua Asuh'}
              </p>
            </div>
            <p className="text-sm text-white/85 leading-relaxed">
              Didirikan pada 29 Mei 1996. Fokus pada bidang pendidikan dan kemanusiaan melalui Program Satu Demi Satu untuk membantu anak Indonesia tetap bersekolah.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-extrabold text-gnota-yellow uppercase tracking-wider text-xs">Tautan Cepat</p>
            <ul className="space-y-2 text-white/90">
              <li><Link href="/donasi" className="hover:underline">Donasi Sekarang</Link></li>
              <li><Link href="/akuntabilitas" className="hover:underline">Akuntabilitas 10 Tahap</Link></li>
              <li><Link href="/penyaluran" className="hover:underline">History Penyaluran</Link></li>
              <li><Link href="/cek-dokumen" className="hover:underline">Cek Keaslian Dokumen</Link></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm tabular-nums">
            <p className="font-extrabold text-gnota-yellow uppercase tracking-wider text-xs">Legalitas & Perizinan</p>
            <p className="text-white/90">Izin PUB: <strong>{settings?.pub_number ?? '-'}</strong></p>
            <p className="text-white/90">Terdaftar PSE: <strong>{settings?.pse_number ?? '-'}</strong></p>
            <p className="text-white/80 text-xs pt-2">
              Portal publik tidak pernah menampilkan nama atau NISN anak, dan nama donatur selalu disamarkan.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-white/80">
          <p>Copyright &copy; 2026 - Yayasan Lembaga GNOTA</p>
          <p>Program Satu Demi Satu</p>
        </div>
      </footer>
    </div>
  );
}
