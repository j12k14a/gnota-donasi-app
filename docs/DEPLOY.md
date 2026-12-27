# Deploy ke Vercel + Supabase

Setiap push ke `main`: tes jalan → database Supabase dimigrasi → aplikasi naik ke Vercel.
Kalau tes gagal, tidak ada yang naik. Selama secret di bawah belum diisi, langkah deploy dilewati.

Jangan pernah menulis kata sandi atau kunci di repo ini, karena repo-nya publik.

## 1. Supabase

1. Buat project baru, pilih region Singapore kalau tersedia.
2. Klik **Connect** → **Session pooler** (port 5432), lalu salin alamatnya. Ganti `[YOUR-DATABASE-PASSWORD]`
   dengan kata sandi database. Ini nilai `DB_URL`. Jangan pakai *Direct connection* (khusus IPv6) atau
   *Transaction pooler* (port 6543), karena aplikasi memakai schema `gnota`.
3. **Storage** → buat bucket `gnota` dan biarkan **private**. Bukti transfer dan PDF disimpan di sini.
4. **Storage → S3** → buat access key. Catat endpoint, region, access key ID, dan secret.

Tabel sengaja ditaruh di schema `gnota`, bukan `public`, supaya tidak ikut terbuka lewat Data API Supabase.
Jangan tambahkan `gnota` ke daftar *Exposed schemas*.

## 2. Vercel

Jalankan di folder proyek:

```bash
npx vercel login
npx vercel link
```

Lalu buka **Project → Settings → Environment Variables** dan isi untuk Production:

| Nama | Isi |
|---|---|
| `APP_KEY` | hasil `php artisan key:generate --show` (sekali saja, jangan diganti lagi) |
| `APP_URL` | alamat situsnya, mis. `https://nama-proyek.vercel.app` |
| `DB_URL` | alamat Session pooler dari langkah 1 |
| `AWS_ACCESS_KEY_ID` | access key ID Storage |
| `AWS_SECRET_ACCESS_KEY` | secret Storage |
| `AWS_DEFAULT_REGION` | region dari halaman S3 |
| `AWS_ENDPOINT` | endpoint dari halaman S3 |
| `AWS_BUCKET` | `gnota` |

Setelan lain sudah ada di `Dockerfile.vercel`.

## 3. GitHub

Buka **Settings → Secrets and variables → Actions** dan isi:

| Nama | Isi |
|---|---|
| `VERCEL_TOKEN` | token dari Vercel → Account Settings → Tokens |
| `VERCEL_ORG_ID` | `orgId` di `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` di `.vercel/project.json` |
| `DB_URL` | sama dengan yang di Vercel |
| `ADMIN_EMAIL` | email Super Admin pertama |
| `ADMIN_PASSWORD` | kata sandi awal, minimal 12 karakter |

`ADMIN_*` hanya dipakai saat database masih kosong, dan kata sandinya wajib diganti waktu login pertama.
Akun contoh di README tidak dibuat di server online.

Terakhir: **Actions → Deploy ke Vercel → Run workflow**, atau push ke `main`.

## Yang perlu diketahui

- Satu kiriman form maksimal 4,5 MB (batas Vercel).
- Project Supabase gratis dijeda kalau sekitar 7 hari hampir tidak dipakai.
- Paket Hobby Vercel hanya untuk pemakaian pribadi atau nonkomersial. Pastikan ini cocok untuk yayasan.
- Nomor rekening, izin PUB, dan PSE di `database/seeders/SettingSeeder.php` masih contoh.
  Ganti sebelum deploy pertama, karena belum ada halaman untuk mengubahnya.
