# Yayasan GNOTA — Aplikasi Web Program Satu Demi Satu

Aplikasi web full-stack untuk mengelola siklus 10 tahap Yayasan GNOTA: data OTA, donasi & buku besar 5 kantong, sekolah & siswa (Form A / A-1), alokasi, dokumen resmi PDF (UTK, Kuitansi, MKD, Memo, E-2, LIAA), pengembalian E-2 (satu form per sekolah per tahap), history agregat publik, dan naik kelas tahunan.

## Stack
- **Backend**: Laravel 13, PHP 8.6, PostgreSQL di Supabase, Redis (hanya Docker Compose)
- **Frontend**: Inertia.js, React 18, TypeScript, Tailwind CSS 3, Vite 5
- **Paket utama**: `spatie/laravel-permission`, `laravel/fortify` (2FA TOTP wajib staf), `barryvdh/laravel-dompdf`

## Menjalankan Secara Lokal
```powershell
cd C:\Code\gnota-donasi-app
composer install
npm install
copy .env.example .env
php artisan key:generate
# isi DB_URL di .env dengan alamat Session pooler Supabase, lalu:
php artisan gnota:siapkan-database
npm run build
php artisan serve
```

## Menjalankan dengan Docker Compose
```bash
docker compose up -d --build
docker compose exec app php artisan migrate --seed
```
Layanan: Nginx (`http://localhost:8080`), PostgreSQL 16 (`5432`), Redis (`6379`), Mailpit (`http://localhost:8025`).

## Akun Staf Contoh (Fiktif)
Password semua akun contoh: `password`. Semua staf wajib mengaktifkan 2FA setelah login pertama.
- `admin@gnota.example` — Super Admin
- `fundraising@gnota.example` — Fundraising
- `program@gnota.example` — Program
- `keuangan@gnota.example` — Keuangan
- `pusatdata@gnota.example` — Pusat Data
- `ketua@gnota.example` — Ketua
- `bendahara@gnota.example` — Bendahara (memo harus disetujui Ketua dan Bendahara)

## Kelola Akun Staf
Pendaftaran publik (`/register`) ditutup. Super Admin membuat akun di `/staff/akun`; kata sandi sementara hanya tampil sekali dan wajib diganti saat pertama masuk. Sebelum aplikasi online, nonaktifkan semua akun contoh di atas.

## Variabel Lingkungan Penting
- `APP_KEY`, `APP_URL`, `APP_ENV`, `APP_DEBUG`
- `DB_CONNECTION=pgsql`, `DB_URL` (Session pooler Supabase), `DB_SCHEMA` (`gnota` untuk online, `gnota_lokal` untuk lokal), `DB_SSLMODE`
- `REDIS_HOST`, `QUEUE_CONNECTION`, `CACHE_STORE`
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM_ADDRESS`

## Menjalankan Tes
```powershell
php artisan test
```
Semua tes memakai SQLite `:memory:` (`phpunit.xml`) sehingga tidak menyentuh Supabase.

## Deploy

Push ke `main` otomatis naik ke Vercel dengan database Supabase. Cara menyiapkannya ada di [docs/DEPLOY.md](docs/DEPLOY.md).
