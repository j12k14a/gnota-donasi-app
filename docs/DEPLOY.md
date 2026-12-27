# Deploy ke Vercel + Supabase

Semuanya diurus Vercel. Setiap push ke `main`: aplikasi dibangun → naik → tabel di Supabase disiapkan
saat server menyala.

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

Import repo ini di Vercel, lalu buka **Settings → Environment Variables**. Isi untuk **Production** saja:

| Nama | Isi |
|---|---|
| `APP_KEY` | hasil `php artisan key:generate --show` (sekali saja, jangan diganti lagi) |
| `APP_URL` | alamat situsnya, mis. `https://nama-proyek.vercel.app` |
| `DB_URL` | alamat Session pooler dari langkah 1 |
| `ADMIN_EMAIL` | email Super Admin pertama |
| `ADMIN_PASSWORD` | kata sandi awal, minimal 12 karakter |
| `AWS_ACCESS_KEY_ID` | access key ID Storage |
| `AWS_SECRET_ACCESS_KEY` | secret Storage |
| `AWS_DEFAULT_REGION` | region dari halaman S3 |
| `AWS_ENDPOINT` | endpoint dari halaman S3 |
| `AWS_BUCKET` | `gnota` |

Setelan lain sudah ada di `Dockerfile.vercel`. Setiap kali nilainya diubah, klik **Deployments → Redeploy**.

`ADMIN_*` hanya dipakai saat database masih kosong. Setelah login pertama dan mengganti kata sandi,
keduanya boleh dihapus. Akun contoh di README tidak dibuat di server online.

Kalau halamannya error, buka **Logs** di Vercel dan cari `SETELAN BELUM DIISI` atau `production.ERROR`.

## Yang perlu diketahui

- Satu kiriman form maksimal 4,5 MB (batas Vercel).
- Project Supabase gratis dijeda kalau sekitar 7 hari hampir tidak dipakai.
- Paket Hobby Vercel hanya untuk pemakaian pribadi atau nonkomersial. Pastikan ini cocok untuk yayasan.
- Nomor rekening, izin PUB, dan PSE di `database/seeders/SettingSeeder.php` masih contoh.
  Ganti sebelum deploy pertama, karena belum ada halaman untuk mengubahnya.
