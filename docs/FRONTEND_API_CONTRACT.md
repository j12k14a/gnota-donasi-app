# Kontrak API Frontend ↔ Backend Laravel (PRD v0.3)

Dokumen ini menjadi kesepakatan antarmuka antara **Frontend (React + Vite)** dan **Backend (Laravel REST API)** sesuai PRD Portal Donasi Yayasan GNOTA v0.3.

- **Base URL:** dikonfigurasi via `VITE_API_BASE_URL` (contoh: `https://api.gnota.or.id/api/v1`).
- **Auth:** Laravel Sanctum (`Authorization: Bearer <token>` atau cookie session + CSRF).
- **Format:** JSON (`Accept: application/json`), nominal Rupiah disimpan sebagai **integer** (`number`).

---

## 1. Autentikasi, 2FA & RBAC (`FR-39`)

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| `POST` | `/auth/login` | `{ email, password }` | `{ requires_2fa: true, challenge_id }` |
| `POST` | `/auth/2fa/verify` | `{ challenge_id, otp_code }` | `{ token, user: { id, nama, email, role } }` |
| `GET` | `/auth/me` | — | `{ user, permissions: string[] }` |
| `POST` | `/auth/logout` | — | `{ ok: true }` |

**Nilai `role`:** `SUPER_ADMIN`, `FUNDRAISING`, `KEUANGAN`, `PUSAT_DATA`, `PROGRAM`, `PENYETUJU_MEMO`.

---

## 2. Master OTA (`FR-01` s/d `FR-03`)

| Method | Endpoint | Catatan |
|---|---|---|
| `GET` | `/otas?q=&kategori=` | Daftar OTA + deteksi duplikat |
| `POST` | `/otas` | `{ nama, kategori: 'PERORANGAN'|'PERUSAHAAN'|'BADAN_ORGANISASI'|'PAYROLL_UMBRELLA', pic, email, telepon, alamat, kota, wilayah, kodeAlokasi, catatan }` |
| `PUT` | `/otas/{id}` | Pembaruan profil OTA |
| `GET` | `/otas/{id}/history` | Riwayat donasi & daftar anak asuh terkait |

---

## 3. Donasi, Verifikasi Keuangan, UTK & Kuitansi (`FR-04` s/d `FR-08`)

> **Aturan Bisnis #10:** Dokumen resmi tidak diedit. Koreksi dilakukan lewat pembatalan (`void`) tercatat + penerbitan ulang.

| Method | Endpoint | Request / Status |
|---|---|---|
| `GET` | `/donations?tahun_ajaran=&tahap=&bucket=&status=` | Daftar transaksi |
| `POST` | `/donations` | `{ donorCanonicalId, tanggal, tier, bucket, grossNominal, buktiTransferRef, keterangan }` |
| `POST` | `/donations/{id}/verify` | `{ buktiTransferRef, verifikatorKeuangan }` |
| `POST` | `/donations/{id}/void` | `{ reason }` → status berubah menjadi `dibatalkan` |
| `POST` | `/donations/{id}/print-logs` | `{ docType: 'UTK'|'KUITANSI', version, actor }` |

**Status Donasi PRD:** `diinput`, `sebagian teralokasi`, `teralokasi`, `dibatalkan`.

---

## 4. Sekolah & Siswa Form A / A-1 (`FR-09` s/d `FR-13`)

| Method | Endpoint | Catatan |
|---|---|---|
| `GET` | `/schools?tahun_ajaran=&provinsi=&jenjang=` | Termasuk status blokir E-2 |
| `POST` / `PUT` | `/schools` | Menyimpan field Form A (negeri/swasta, email, alamat dusun/RT/RW/desa, kantor pos terdekat, jumlah lembar A-1, tgl pendataan, rekap per kelas & L/P, scan PDF) + array `students` (Form A-1 lengkap) |
| `POST` | `/schools/import` | Upload CSV/Excel (`multipart/form-data`), mengembalikan `{ validRows, errors[] }` |
| `GET` | `/schools/export?tahun_ajaran=` | Ekspor Excel 3 sheet (*Rekap, Daftar Sekolah Penerima, Daftar OTA*) |
| `POST` | `/schools/{npsn}/blacklist-override` | `{ reason }` (hanya peran berwenang) |

---

## 5. Alokasi 2 Lapis, MKD, Memo & FPD (`FR-14` s/d `FR-22`)

- **Lapis 1:** `{ kodeAlokasi, donationId, schoolNpsn, tahunAjaran, tahap, kelasBreakdown: [{ kelas, count }] }`
- **Lapis 2:** `{ allocationId, studentIds: string[] }`
- **Status Alokasi PRD:** `draf`, `MKD dicetak`, `memo disetujui (terkunci)`, `E2 dikirim`, `selesai`.

| Method | Endpoint | Catatan |
|---|---|---|
| `POST` | `/allocations` | Validasi jenjang cocok, siswa `bebas`, saldo mencukupi |
| `POST` | `/allocations/{id}/cancel` | Hanya sebelum status `memo disetujui (terkunci)` |
| `POST` | `/memos` | Membuat Memo & FPD dari data MKD |
| `POST` | `/memos/{id}/approve` | Mengunci alokasi & otomatis membuat entri `school_returns` (Form E-2) |

---

## 6. Pengembalian Form E-2 & Surat LIAA (`FR-23` s/d `FR-28`)

| Method | Endpoint | Catatan |
|---|---|---|
| `PUT` | `/school-returns/{id}` | `{ status: 'menunggu'|'kembali'|'tidak_kembali', tglKembaliE2, returnedCount, catatanLpj }` |
| `POST` | `/school-returns/{id}/evidences` | Upload foto dokumentasi, scan E-2 TTD, dan nota pembelian |
| `POST` | `/liaa-reports` | Generate LIAA (terkunci jika E-2 belum terverifikasi) |
| `POST` | `/liaa-reports/{id}/send` | `{ channel: 'PDF'|'EMAIL'|'WHATSAPP', recipient }` |

---

## 7. History, Naik Kelas + Rollback & Portal Publik (`FR-29` s/d `FR-37`)

| Method | Endpoint | Catatan |
|---|---|---|
| `POST` | `/assistance-histories/generate` | `{ tahunAjaran, publishedToWeb }` → `isLocked: true` |
| `POST` | `/class-promotions/execute` | `{ fromTa, toTa }` → mengembalikan `batchId` |
| `POST` | `/class-promotions/{id}/rollback` | `{ reason }` → mengembalikan kelas & status siswa seperti sebelum batch |
| `GET` | `/public/verify-document?code=` | Endpoint publik dengan **rate limit** untuk cek Kuitansi/UTK/LIAA (tanpa PII anak) |
