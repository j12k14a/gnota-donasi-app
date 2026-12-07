# Yayasan GNOTA — Future Backend, Database ERD & Accounting Specification

> **Note:** The current web application is a **frontend UI/UX prototype** using in-memory React state (`src/data/mockGnotaData.ts`). This document specifies the target backend schema, 5-bucket accounting invariants, and REST API contracts for production implementation.

---

## 1. Entity-Relationship Diagram (ERD) & Core Keys

```mermaid
erDiagram
  TAHUN_AJARAN ||--o{ SCHOOLS : "has"
  SCHOOLS ||--o{ STUDENTS_FORM_A1 : "submits"
  DONORS ||--o{ DONOR_EMPLOYEES : "payroll_umbrella"
  DONORS ||--o{ DONATIONS_UTK : "transfers"
  DONATIONS_UTK ||--o{ ALLOCATION_MATCHES : "funds"
  SCHOOLS ||--o{ ALLOCATION_MATCHES : "receives"
  ALLOCATION_MATCHES ||--|| MEMO_KETUA : "authorizes"
  MEMO_KETUA ||--|| FORM_E2_MONITORING : "verifies"
  FORM_E2_MONITORING ||--|| SURAT_LIAA : "unlocks"
```

### Primary & Business Keys
| Entity | Primary Key | Natural / Business Key | Constraints |
| :--- | :--- | :--- | :--- |
| `tahun_ajaran_tariffs` | `tahun_ajaran` | `TA 2026/2027` | `locked = true` once first donation recorded |
| `schools` | `npsn` (8-digit) | `NPSN` | Validated against Kemendikbudristek NPSN |
| `students_form_a1` | `id` (UUID) | `(nisn_nik, tahun_ajaran)` | `UNIQUE (nisn_nik, tahun_ajaran)` blocks duplicates |
| `donors` | `canonical_donor_id` | `OTA-PAY-001` | Supports `INDIVIDU`, `CSR_LANGSUNG`, `PAYROLL_UMBRELLA` |
| `donor_employees` | `id` (UUID) | `(canonical_donor_id, sub_pool)` | `sub_pool IN ('REGULER', 'RESIGN', '10_UP')` |
| `donations_utk` | `id` (UUID) | `kuitansi_no`, `utk_no`, `kode_alokasi` | Immutable once `Terverifikasi` |
| `memo_ketua` | `id` (UUID) | `memo_no` (`MEMO/GNOTA/YYYY/NNN`) | Requires 3 signatories + `signed_pdf_url` |
| `form_e2_monitoring` | `id` (UUID) | `memo_id` | 30-day SLA from `disbursed_at` |
| `surat_liaa` | `id` (UUID) | `liaa_no` (`LIAA/GNOTA/YYYY/NNN`) | `CHECK (e2_verified = true)`; tier rows locked to DB keys |
| `audit_logs` | `id` (BIGSERIAL) | `timestamp` | Append-only (`REVOKE UPDATE, DELETE`) |

---

## 2. Five-Bucket Accounting Rules (`5 Kantong Dana`)

For every incoming transfer $G$ (gross IDR) in `Tahun Ajaran` $T$:
- **Unit Tariffs (Locked per TA):**
  - `tier_sd_225k`: Net Aid = `225,000`, Ops Fee = `25,000`, Gross Unit = `250,000`
  - `tier_smp_275k`: Net Aid = `275,000`, Ops Fee = `25,000`, Gross Unit = `300,000`
  - `tier_sma_425k`: Net Aid = `425,000`, Ops Fee = `25,000`, Gross Unit = `450,000`
- **Bucket Segregation:**
  1. **Kantong 1 (`RESTRICTED_AID`)**: $n \times \text{NetAid}$, where $n = \lfloor G / \text{GrossUnit} \rfloor$.
  2. **Kantong 2 (`OPS_FEE`)**: $n \times 25,000$.
  3. **Kantong 3 (`ZAKAT`)**: Isolated ledger. `ops_fee = 0`, `sisa_ops = 0`. Can only match to `schools.muslim_only_eligible = true` and Muslim students.
  4. **Kantong 4 (`DONASI_UMUM`)**: Unrestricted funds for 3T / emergency relief.
  5. **Kantong 5 (`SISA_OPS`)**: Fractional remainder $G - (n \times \text{GrossUnit})$ swept automatically to operational reserve.

---

## 3. REST API Endpoint Contracts (Single Admin Role)

All `/api/v1/admin/*` endpoints require a valid Single-Admin session token and automatically write a `Before/After` diff record to `audit_logs`.

| Method & Path | Purpose | Key SOP Gate / Validation |
| :--- | :--- | :--- |
| `GET /api/v1/portal/verify?code=...` | Public verification of `Kuitansi` / `Surat LIAA` | Returns validity & hash without PII |
| `POST /api/v1/admin/form-a1/import` | Bulk validate & persist `Form A-1` rows | Blocks duplicate `NISN/NIK`, `PIP/PKH`, locks `Alm` $\rightarrow$ `"Almarhum"` |
| `POST /api/v1/admin/donations/utk` | Record transfer & generate `Surat UTK` / `Kuitansi` | Computes 5-bucket split from locked TA tariffs |
| `POST /api/v1/admin/allocations/match` | Match `Kode Alokasi` balance to verified `Form A-1` school | Enforces `Zakat` Muslim-only rule & balance cap |
| `POST /api/v1/admin/memos/:id/authorize` | Upload signed `Memo Ketua` PDF & 3 signatories | Blocks transition to `Siap Cair` without PDF scan |
| `POST /api/v1/admin/form-e2/:id/verify` | Record `Form E-2` receipt count & returned aid | Unlocks linked `Surat LIAA` generation |
| `POST /api/v1/admin/liaa/:id/generate` | Generate `Surat LIAA` + `Detil Anak Asuh` | Hard-blocked (`409 Conflict`) if `Form E-2` unverified |
| `GET /api/v1/admin/audit-logs` | Query immutable `Before/After` audit trail | Read-only; paginated by `tahun_ajaran` & `action` |
