# 07 - Referensi API (Route Handlers)

Semua endpoint berada di `src/app/api/**/route.ts` dan mengembalikan JSON. Handler `GET` yang membaca database memanggil `await connection()` dari `next/server` sesuai kebutuhan `cacheComponents: true`.

## Autentikasi Endpoint

- **Publik** (tanpa sesi): `GET /api/health`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` (mengembalikan status login).
- **Terproteksi** (wajib cookie `os_session` yang valid): `GET/POST /api/accounts`, `GET/PATCH/DELETE /api/accounts/[id]`, `GET/PATCH /api/dashboard`, `GET/PATCH /api/settings`, `GET/POST/DELETE /api/modules/[module]`.
- Request terproteksi tanpa sesi valid ditolak oleh `src/proxy.ts` maupun guard `getAuthenticatedAdmin()` di handler dengan status `401`:

```json
{ "ok": false, "error": "Tidak terautentikasi. Silakan login terlebih dahulu." }
```

- Daftar path publik dikelola di `PUBLIC_PATHS` pada `src/proxy.ts`. Detail mekanisme ada di [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md).

## Ringkasan Endpoint

| Method | Endpoint | File | Fungsi |
| --- | --- | --- | --- |
| `GET` | `/api/health` | `api/health/route.ts` | Cek koneksi & versi MySQL |
| `POST` | `/api/auth/login` | `api/auth/login/route.ts` | Login admin, buat sesi & cookie |
| `POST` | `/api/auth/logout` | `api/auth/logout/route.ts` | Hapus sesi & cookie |
| `GET` | `/api/auth/me` | `api/auth/me/route.ts` | Admin yang sedang login |
| `GET` | `/api/dashboard` | `api/dashboard/route.ts` | Data agregat dashboard |
| `PATCH` | `/api/dashboard` | `api/dashboard/route.ts` | Verifikasi izin / tangkapan / BBM |
| `GET` | `/api/accounts` | `api/accounts/route.ts` | Daftar akun, kapal, kode berikutnya |
| `POST` | `/api/accounts` | `api/accounts/route.ts` | Buat akun Nahkoda/Kru baru |
| `GET` | `/api/accounts/[id]` | `api/accounts/[id]/route.ts` | Profil lengkap akun |
| `PATCH` | `/api/accounts/[id]` | `api/accounts/[id]/route.ts` | Edit / reset sandi / kirim email / toggle status |
| `DELETE` | `/api/accounts/[id]` | `api/accounts/[id]/route.ts` | Hapus akun beserta relasi logisnya |
| `GET` | `/api/settings` | `api/settings/route.ts` | Baca konfigurasi sistem (`app_settings`) + daftar operator (`admins`) |
| `PATCH` | `/api/settings` | `api/settings/route.ts` | Simpan pengaturan JSON & upsert akun operator (`action: "upsert_operator"`) |
| `GET` | `/api/modules/[module]` | `api/modules/[module]/route.ts` | Baca (dan auto-seed bila kosong) data modul dari MySQL |
| `POST` | `/api/modules/[module]` | `api/modules/[module]/route.ts` | Insert/update record modul & catat ke `activity_logs` |
| `DELETE` | `/api/modules/[module]` | `api/modules/[module]/route.ts` | Hapus item modul berdasarkan `?id=` (khusus modul tabel baris) |
| `POST` | `/api/mobile/auth/login` | `api/mobile/auth/login/route.ts` | Login Nahkoda/Kru via `account_code` + PIN (rate limit 5x/15 mnt, token SHA-256) |
| `POST` | `/api/mobile/auth/logout` | `api/mobile/auth/logout/route.ts` | Cabut sesi mobile berdasarkan Bearer token |
| `POST` | `/api/mobile/auth/change-password` | `api/mobile/auth/change-password/route.ts` | Ganti PIN/kata sandi awak (cabut sesi perangkat lain) |
| `GET` | `/api/mobile/sync` | `api/mobile/sync/route.ts` | Pull snapshot operasional khusus kapal akun awak |
| `POST` | `/api/mobile/sync` | `api/mobile/sync/route.ts` | Push aksi awak (`sos`, `permit_submit`, `catch_report_submit`, `fuel_refill`, `schedule_confirm`) |

`[id]` pada akun adalah `account_code` (mis. `555-001`), di-`decodeURIComponent` di handler.

---

## GET `/api/health`

Mengembalikan status koneksi database.

Response 200:

```json
{
  "ok": true,
  "database": "oceanic_sails_admin",
  "version": "8.4.3"
}
```

Response 503 (gagal koneksi, tanpa membocorkan detail host/skema internal):

```json
{ "ok": false, "error": "Database tidak dapat dihubungi." }
```

---

## POST `/api/auth/login`

Request body:

```json
{ "adminId": "ADM-001", "password": "admin123", "rememberMe": false }
```

Perilaku:

- `adminId` dicocokkan case-insensitive ke `admins.admin_code`.
- `rememberMe = true` -> sesi 30 hari; `false` -> 12 jam.
- Menulis `last_login_at` dan log `activity_logs` kategori `Login`.

Response 200:

```json
{
  "ok": true,
  "admin": {
    "id": 1,
    "adminCode": "ADM-001",
    "fullName": "Super Admin Pelabuhan",
    "initials": "SA",
    "role": "Super Admin"
  }
}
```

Header: `Set-Cookie: os_session=<token>; Path=/; HttpOnly; SameSite=Lax; Max-Age=...`.

Kode error:

| Status | Kondisi | Body `error` |
| --- | --- | --- |
| 400 | `adminId` atau `password` kosong | `ID Admin dan Kata Sandi wajib diisi.` |
| 401 | Admin tidak ditemukan / sandi salah | `ID Admin atau kata sandi tidak sesuai.` |
| 403 | `is_active = 0` | `Akun admin ini sedang dinonaktifkan.` |
| 503 | `ECONNREFUSED` | `Tidak dapat terhubung` |
| 500 | Error lain | `Terjadi kesalahan saat memverifikasi login.` |

---

## POST `/api/auth/logout`

Tanpa body. Menghapus baris sesi berdasarkan cookie (bila ada), lalu mengosongkan cookie `os_session` (`maxAge: 0`). Error DB diabaikan.

Response 200: `{ "ok": true }`

---

## GET `/api/auth/me`

Response 200:

```json
{
  "authenticated": true,
  "admin": {
    "id": 1,
    "adminCode": "ADM-001",
    "fullName": "Super Admin Pelabuhan",
    "initials": "SA",
    "role": "Super Admin"
  }
}
```

Bila tidak ada sesi valid atau terjadi error: `{ "authenticated": false, "admin": null }`.

---

## GET `/api/dashboard`

Mengambil data dashboard dari tabel: `buoys`, `vessels` (`in_radar = 1`), `sailing_permits`, `catch_reports`, `fuel_refills`, `activity_logs` (6 terbaru, `ORDER BY id DESC`), dan agregasi `crew_accounts` (`GROUP BY role, status`).

Response 200:

```json
{
  "ok": true,
  "buoys": [
    { "id": "MA-01", "location": "Pantai Selatan 1", "active": true, "time": "19.18", "bars": 4, "x": 438, "y": 170 }
  ],
  "radarShips": [
    { "id": "KM Samudra Jaya", "sub": "SOS · 2 mnt lalu", "sos": true, "x": 382, "y": 344 }
  ],
  "izinRows": [
    { "id": 1, "kapal": "KM Bahari 07", "detail": "100 L · 6 kru", "diajukan": "Hari ini 15.30", "status": "Menunggu" }
  ],
  "tangkapanRows": [
    { "id": 1, "kapal": "KM Samudra Jaya", "detail": "124 kg · 3 tangki", "dikirim": "Hari ini 18.20", "status": "Tercatat" }
  ],
  "bbmRows": [
    { "id": 1, "kapal": "KM Nusantara", "pelabuhan": "Pel. Pekalongan", "volume": "500 L", "harga": "Rp 3,4 jt", "bukti": "Ada", "tanggal": "Hari ini 14.20", "status": "Perlu verifikasi" }
  ],
  "logRows": [
    { "id": 6, "waktu": "19.16", "aktor": "Sistem", "aktivitas": "SOS diterima dari KM Samudra Jaya via MA-02", "kategori": "SOS", "color": "text-[#DC2626]" }
  ],
  "userStats": { "nahkodaAktif": 7, "nahkodaTotal": 8, "kruAktif": 14, "kruTotal": 16 }
}
```

Catatan pemetaan:

- `radarShips[].sub` fallback `"Kapal aktif"`; `x`/`y` fallback `380`/`220` bila NULL.
- `logRows[].color` = `text-[#DC2626]` untuk kategori `SOS`, selain itu `text-[#2563EB]`.
- Error 500: `{ "ok": false, "error": "<pesan>" }`.

---

## PATCH `/api/dashboard`

Request body:

```json
{ "type": "permit", "id": 1, "status": "Disetujui", "vesselName": "KM Bahari 07" }
```

| `type` | Nilai `status` valid | Tabel yang diupdate | Kategori log |
| --- | --- | --- | --- |
| `permit` | `Menunggu`, `Disetujui`, `Ditolak` | `sailing_permits` | `Izin` |
| `catch` | `Tercatat`, `Perlu koreksi`, `Terverifikasi` | `catch_reports` | `Laporan` |
| `fuel` | `Perlu verifikasi`, `Terverifikasi` | `fuel_refills` | `BBM` |

Perilaku: validasi parameter wajib (`type`, `id`, `status`) -> 400; validasi nilai status -> 400; update baris -> `recordActivity("Admin", ..., kategori)`.

Response 200: `{ "ok": true }`
Response 400: `{ "error": "Parameter pembaruan tidak lengkap." }` / `{ "error": "Status izin tidak valid." }` (atau pesan serupa untuk `catch`/`fuel`)
Response 500: `{ "error": "Gagal memperbarui status di database." }`

---

## GET `/api/accounts`

Mengambil daftar akun ringkas, daftar nama kapal, dan kode akun berikutnya.

Response 200:

```json
{
  "ok": true,
  "accounts": [
    {
      "dbId": 1,
      "id": "555-001",
      "initials": "BS",
      "name": "Budi Santoso",
      "role": "Nahkoda",
      "ship": "KM Samudra Jaya",
      "contact": "0812-3456-7801",
      "passwordChanged": true,
      "lastLogin": "Hari ini, 07.42",
      "status": "Aktif"
    }
  ],
  "vessels": ["KM Samudra Jaya", "KM Bahari 07", "..."],
  "nextCodes": { "Nahkoda": "555-009", "Kru": "333-017" }
}
```

Algoritma `computeNextCode(role)`:

- Prefix `555` untuk Nahkoda, `333` untuk Kru.
- Ambil semua `account_code` berawalan `prefix-`, cari angka terkecil mulai 1 yang belum terpakai, format 3 digit (`555-001`, `555-002`, ...), sehingga celah kode terisi lebih dulu.

---

## POST `/api/accounts`

Request body (semua opsional kecuali `name` dan `contact`):

```json
{
  "name": "Andi Wijaya",
  "role": "Nahkoda",
  "jobTitle": "Nahkoda (Kapten Kapal)",
  "ship": "KM Samudra Jaya",
  "contact": "0812-0000-0000",
  "email": "andi@email.com",
  "accountCode": "555-009",
  "nik": "330101...",
  "birthPlace": "Cilacap",
  "birthDate": "12 Mar 1980",
  "gender": "Laki-laki",
  "bloodType": "O",
  "address": "...",
  "village": "...",
  "district": "...",
  "ktpFileName": "ktp-andi.jpg",
  "ktpVerified": true,
  "photoUploaded": true,
  "emergencyName": "...",
  "emergencyRelation": "Istri",
  "emergencyPhone": "0813...",
  "joinedDate": "11 Des 2026",
  "workStatus": "Aktif",
  "status": "Aktif",
  "initialPin": "OsAB-cd12-xyz",
  "documents": [
    {
      "docName": "Buku Pelaut",
      "requiredLabel": "Wajib",
      "docNumber": "A-123",
      "validUntil": "14 Agu 2027",
      "fileName": "buku-pelaut.pdf",
      "status": "Lengkap"
    }
  ]
}
```

Perilaku:

- Validasi `name` dan `contact` wajib (400: `Nama lengkap dan nomor telepon wajib diisi.`).
- Default: `role` Kru bila bukan `Nahkoda`; `ship` `"KM Cahaya Timur"`; `jobTitle` sesuai peran; `initialPin` dibuat `generateInitialPassword()` (`OsXX-XXXX-XXX`); `status` Aktif; `accountCode` dihitung otomatis bila kosong; `initials` dari `makeInitials(name)`.
- Hash PIN dengan `hashSecret(initialPin)` disimpan di `pin_hash`, sekaligus `initial_password_plain`.
- `INSERT crew_accounts` dengan `created_by`/`updated_by` `"Admin Satria"`, `updated_label` `"Hari ini"`, `joined_date` default `"11 Des 2026"`, `last_login_label` `"Belum pernah login"`, `voyages_completed` 0, `crew_count_on_ship` 6.
- Menyimpan dokumen: pakai `body.documents` bila array non-kosong, selain itu `DEFAULT_DOCUMENTS` (Buku Pelaut, Sertifikat Keahlian, BPJS Ketenagakerjaan, Kartu Keluarga, NPWP).
- INSERT `account_activity_logs` "Akun dibuat oleh Admin Satria".
- `recordActivity("Admin", "Membuat akun <role> <name> (<code>) untuk <ship>", "Akun")`.

Response 201:

```json
{
  "ok": true,
  "account": {
    "dbId": 25,
    "id": "555-009",
    "initials": "AW",
    "name": "Andi Wijaya",
    "role": "Nahkoda",
    "ship": "KM Samudra Jaya",
    "contact": "0812-0000-0000",
    "email": "andi@email.com",
    "initialPassword": "OsAB-cd12-xyz",
    "passwordChanged": false,
    "lastLogin": "Belum pernah login",
    "status": "Aktif"
  }
}
```

Kode error: 400 validasi, 409 `{ "error": "ID akun tersebut sudah terdaftar." }` (`ER_DUP_ENTRY`), 500 `{ "error": "Gagal menyimpan akun baru ke database." }`.

---

## GET `/api/accounts/[id]`

Mengembalikan profil lengkap (`FullAccountProfile`) beserta dokumen, pelayaran, dan 12 log aktivitas terbaru, serta daftar nama kapal.

Response 200:

```json
{
  "ok": true,
  "account": {
    "dbId": 1,
    "id": "555-001",
    "initials": "BS",
    "name": "Budi Santoso",
    "role": "Nahkoda",
    "jobTitle": "Nahkoda (Kapten Kapal)",
    "ship": "KM Samudra Jaya",
    "contact": "0812-3456-7801",
    "email": "budi.santoso@email.com",
    "nik": "3301011203780001",
    "birthPlace": "Cilacap",
    "birthDate": "12 Mar 1978",
    "gender": "Laki-laki",
    "bloodType": "B",
    "address": "Jl. Kakap No. 7 RT 02 RW 04, Sidakaya",
    "village": "Sidakaya",
    "district": "Cilacap Selatan",
    "ktpFileName": "ktp-budi.jpg",
    "ktpVerified": true,
    "photoUploaded": true,
    "emergencyName": "Sri Wahyuni",
    "emergencyRelation": "Istri",
    "emergencyPhone": "0813-5500-1201",
    "joinedDate": "02 Des 2026",
    "workStatus": "Aktif",
    "initialPassword": "Os7K-4mQ9-xR2",
    "passwordChanged": true,
    "passwordChangedAt": "03 Des 2026, 08.14",
    "emailSentAt": "02 Des 2026",
    "lastLogin": "Hari ini, 07.42",
    "status": "Aktif",
    "createdBy": "Admin Satria",
    "updatedBy": "Admin Satria",
    "updatedLabel": "08 Des 2026",
    "voyagesCompleted": 24,
    "crewCountOnShip": 6,
    "documents": [],
    "voyages": [],
    "activities": []
  },
  "vessels": ["KM Samudra Jaya", "..."]
}
```

Fallback penting:

- `documents` kosong -> pakai `DEFAULT_DOCUMENTS`.
- `activities` kosong -> satu entri "Akun dibuat oleh <created_by>" dengan `timeLabel` = `joined_date`.
- `jobTitle` kosong -> default sesuai peran; `initialPassword` kosong -> `"Os7K-4mQ9-xR2"`.
- Bila akun tidak ada -> 404 `{ "ok": false, "error": "Akun tidak ditemukan." }`.

---

## PATCH `/api/accounts/[id]`

Satu endpoint dengan 4 aksi berdasarkan `body.action`. Bila `action` tidak dikenali/tidak diisi, dianggap `edit`.

### `action: "reset_password"`

Body: `{ "action": "reset_password", "newPin": "opsional" }`

- `newPin` kosong -> `generateInitialPassword()`.
- Update `pin_hash`, `initial_password_plain`, `password_changed = 0`, `password_changed_at = ''`.
- Insert log akun "Kata sandi direset oleh Admin" + `recordActivity` kategori `Akun`.

### `action: "send_email"`

Body: `{ "action": "send_email", "email": "opsional" }`

- Update `email` (bila diberikan) dan `email_sent_at = "Hari ini, HH.MM"`.
- Insert log akun "Email akun terkirim ke <email>" + `recordActivity`.
- **Tidak benar-benar mengirim email**; hanya mencatat.

### `action: "toggle_status"`

- Membalik `status` (`Aktif` <-> `Nonaktif`), update `updated_label`.
- Insert log akun + `recordActivity`.

### `action: "edit"` (default)

- Menggabungkan field yang dikirim dengan profil saat ini (nilai kosong pada `name`/`ship`/`contact`/dsb fallback ke nilai lama).
- Menghitung ulang `initials` dari `name`.
- Update seluruh kolom profil (termasuk `status`, `updated_label = "Hari ini, HH.MM"`).
- Bila `body.documents` adalah array: `DELETE FROM account_documents WHERE account_code = ?` lalu insert ulang semua dokumen (penggantian penuh).
- Insert log akun "Data akun diperbarui oleh Admin" + `recordActivity`.

Response 200 (semua aksi): `{ "ok": true, "account": <FullAccountProfile terbaru> }`
Kode error: 404 akun tidak ditemukan, 500 `{ "error": "Gagal memperbarui akun di database." }`.

---

## DELETE `/api/accounts/[id]`

Menghapus berurutan: `account_documents`, `account_voyages`, `account_activity_logs` (berdasarkan `account_code`), lalu `crew_accounts`. Bila `affectedRows = 0` -> 404 `{ "error": "Akun tidak ditemukan." }`. Sukses: `{ "ok": true }` + `recordActivity("Admin", "Menghapus akun <code>", "Akun")`.

---

## GET & PATCH `/api/settings`

Mengelola seluruh state **Pengaturan Sistem** (`/pengaturan` beserta sub-halaman `/perangkat`, `/satelit`, `/cuaca`).

- **`GET /api/settings`**: memanggil `await connection()`, auto-seed `app_settings` bila kunci belum ada, membaca daftar operator dari tabel `admins`, dan mengembalikan `{ "ok": true, "state": SettingsStoreState }`.
- **`PATCH /api/settings`**: mendukung:
  - `action: "upsert_operator"` + `operator`: `INSERT`/`UPDATE` ke tabel `admins` (operator baru otomatis mendapat hash password default `admin123`).
  - `updates`: pasangan key-value selain `operators` di-upsert ke `app_settings` (`ON DUPLICATE KEY UPDATE`).
  - `logTitle`: bila dikirim, dicatat ke `activity_logs` dengan kategori `Pengaturan`.
  - Mengembalikan `{ "ok": true, "state": <SettingsStoreState terbaru> }`.

---

## GET, POST & DELETE `/api/modules/[module]`

Endpoint generik terproteksi (helper klien di `src/lib/module-client.ts`) dengan parameter route dinamis `RouteContext<"/api/modules/[module]">`. Saat tabel kosong, `GET` otomatis melakukan seed dari konstanta `INITIAL_*` di `src/components/*-data.ts`.

| `[module]` | Tabel MySQL | `GET` response | `POST` body | `DELETE ?id=` |
| --- | --- | --- | --- | --- |
| `vessels` | `master_vessels` | `{ ok, items }` | `{ item: VesselRecord }` | Didukung |
| `buoys` | `master_buoys` | `{ ok, items }` | `{ item: BuoyRecord }` | Didukung |
| `fuel` | `fuel_requests`, `fuel_reimburse_recap` | `{ ok, records, recap }` | `{ record?, recap? }` | Didukung (`fuel_requests`) |
| `permits` | `permit_records` | `{ ok, items }` | `{ item: PermitRecord }` | Didukung |
| `catch-reports` | `catch_report_records` | `{ ok, items }` | `{ item: CatchReportRecord }` | Didukung |
| `schedules` | `voyage_schedules` | `{ ok, items }` | `{ item: ScheduleItem }` | Didukung |
| `sos` | `sos_incidents` | `{ ok, items }` | `{ item: IncidentRecord }` | Didukung |
| `capital` | `capital_expenses` | `{ ok, items }` | `{ item: CustomExpenseEntry }` | Didukung |
| `live-maps` | `module_state_store` | `{ ok, state }` | `{ state }` | Tidak didukung (`400`) |
| `analytics` | `module_state_store` | `{ ok, state }` | `{ state }` | Tidak didukung (`400`) |

---

## Konvensi Error, Validasi, dan Status

- Seluruh endpoint mutasi (`POST`, `PATCH`, `DELETE`) dan parameter rute dinamis memvalidasi input di sisi server melalui `src/lib/security.ts`:
  - `400 Bad Request`: format JSON tidak valid, field wajib kosong, panjang/nilai di luar batas, enum/kunci pengaturan tidak dikenal, ID tidak valid, URL gambar tidak aman (anti-XSS), atau URL endpoint mengarah ke alamat lokal/privat (anti-SSRF).
  - `403 Forbidden`: permintaan mutasi `/api/*` dengan header `Origin` lintas domain (proteksi CSRF di `src/proxy.ts`), atau akun admin berstatus nonaktif saat login.
  - `413 Payload Too Large`: ukuran body JSON melebihi batas yang ditetapkan (`8 KB` login, `16 KB` dashboard, `64 KB` akun, `256 KB` standar, `7 MB` unggah media base64).
  - `500`/`503`: selalu mengembalikan pesan generik Bahasa Indonesia tanpa membocorkan pesan internal MySQL.
- Seluruh respons `/api/*` menyertakan header `Cache-Control: no-store, no-cache, must-revalidate, private` beserta header keamanan global (CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`).
- Error validasi/auth mengembalikan `{ "ok": false, "error": "..." }` (atau `{ "error": "..." }` pada beberapa respons login). Klien memeriksa `res.ok` dan/atau `data.ok`.
- Handler `POST /api/auth/login` dan `POST /api/auth/logout` tidak memanggil `connection()` karena bukan `GET`; handler `GET` (health, auth/me, dashboard, accounts, accounts/[id], settings, modules/[module], mobile/sync) memanggil `await connection()`.
- Tipe konteks route dinamis: `RouteContext<"/api/accounts/[id]">` dan `RouteContext<"/api/modules/[module]">` dengan `await ctx.params`.

---

## API Mobile Nahkoda & Kru (`/api/mobile/*`)

Memungkinkan aplikasi Flutter melakukan sinkronisasi langsung memakai ID Nahkoda/Kru (`crew_accounts.account_code`, mis. `555-001` / `333-001`) **tanpa akun admin**:

- **`POST /api/mobile/auth/login`**: publik, rate limit in-memory 5 percobaan gagal / 15 menit per ID+IP (`429 Retry-After`), verifikasi `verifySecret` (`scryptSync` + `timingSafeEqual`), mengembalikan token 64-hex (di DB `crew_sessions` hanya disimpan hash `SHA-256`).
- **`POST /api/mobile/auth/logout`**: menghapus hash sesi berdasarkan `Authorization: Bearer <token>`.
- **`POST /api/mobile/auth/change-password`**: wajib Bearer token valid, verifikasi PIN lama, kebijakan sandi minimal 8 karakter (huruf + angka), mengosongkan `initial_password_plain`, dan mencabut sesi perangkat lain.
- **`GET /api/mobile/sync`**: wajib Bearer token valid; data **di-scope ketat** ke `vessel_name` akun awak (serta data `master_buoys`).
- **`POST /api/mobile/sync`**: wajib Bearer token valid; memvalidasi enum `action`:
  - `sos` (Nahkoda & Kru) -> menulis `sos_incidents` berstatus `Aktif` untuk kapal sendiri.
  - `permit_submit` (**khusus Nahkoda**, Kru -> `403`) -> dipaksa status `Menunggu`.
  - `catch_report_submit` (**khusus Nahkoda**, Kru -> `403`) -> dipaksa status `Perlu verifikasi`.
  - `fuel_refill` (Nahkoda & Kru) -> dipaksa status `Menunggu verifikasi`.
  - `schedule_confirm` (Nahkoda & Kru) -> mencatat konfirmasi di `activity_logs`.
- Token Bearer mobile **tidak dapat** mengakses endpoint admin (`/api/dashboard`, `/api/accounts*`, `/api/settings`, `/api/modules/*`).
