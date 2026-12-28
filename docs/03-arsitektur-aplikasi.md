# 03 - Arsitektur Aplikasi

## Gambaran Tingkat Tinggi

```text
Browser
  |
  | (HTTP, cookie os_session)
  v
Next.js 16 App Router
  ├── App Pages (src/app/**/page.tsx)        -> hampir semuanya Client Component ("use client")
  |     └── AdminShell (sidebar + topbar)     -> komponen klien bersama
  |     └── Data statis (src/components/*-data.ts) atau fetch() ke Route Handler
  |
  └── Route Handlers (src/app/api/**/route.ts) -> Server, memanggil connection() untuk GET
        └── src/lib/db.ts (pool mysql2)        -> queryRows / execSql / recordActivity
        └── src/lib/auth.ts (scrypt + admin_sessions)
        └── src/lib/mobile-auth.ts (SHA-256 Bearer + crew_sessions)
              └── MySQL 8.4 oceanic_sails_admin (24 tabel)

Flutter Mobile App (mobile_app/)
  └── HTTPS + Authorization: Bearer <token> (disimpan via AndroidKeyStore AES-256-GCM)
        └── /api/mobile/auth/* & /api/mobile/sync -> scoped ke kapal awak (RBAC terpisah)
```

## Lapisan Aplikasi

| Lapisan | Lokasi | Tanggung jawab |
| --- | --- | --- |
| Root layout | `src/app/layout.tsx` | Metadata, `lang="id"`, background/body global |
| Transisi rute | `src/app/template.tsx` | Membungkus konten dengan `.animate-backdrop-in` |
| Halaman | `src/app/**/page.tsx` | Merender fitur; sebagian besar `"use client"` dan memakai `AdminShell` |
| Shell UI | `src/components/admin-shell.tsx` | Sidebar 208px, topbar 52px, drawer mobile, info admin dari `/api/auth/me`, tombol Keluar |
| Komponen fitur | `src/components/*.tsx` | Form bersama (`account-form`, `vessel-form`), kanvas peta/radar (`live-maps-canvas`, `sos-dispatch-map`, `schedule-route-map`), aset merek |
| Dataset UI | `src/components/*-data.ts` | Konstanta data statis + tipe + helper format |
| Route Handler | `src/app/api/**/route.ts` | Endpoint REST JSON untuk auth, akun, dashboard, settings, modules, health |
| Library server | `src/lib/db.ts`, `src/lib/auth.ts`, `src/lib/mobile-auth.ts`, `src/lib/session-store.ts`, `src/lib/api-auth.ts`, `src/lib/security.ts` | Pool MySQL, helper query, hash scrypt, sesi admin & sesi mobile Bearer `SHA-256`, guard API, validasi input server & anti-XSS/SSRF |
| Helper klien | `src/lib/module-client.ts`, `src/lib/csv.ts` | Helper browser `/api/modules/[module]` dan pembangun CSV aman (anti formula injection) |
| Tipe bersama | `src/lib/account-types.ts` | Tipe akun, dokumen default, job title, generator sandi, kelengkapan data |
| Database | `database/*.sql`, `scripts/init-db.mjs` | Skema, seed, dan skrip inisialisasi |

## Model Rendering

- Aplikasi memakai App Router dengan pendekatan **client-heavy**: halaman adalah Client Component yang mengambil data lewat `fetch` di `useEffect`.
- **Tidak ada Server Component yang membaca database langsung** untuk halaman; satu-satunya akses database adalah lewat Route Handler.
- Halaman dinamis (`[id]`) menggunakan `useParams()`; karena `cacheComponents: true`, konten dibungkus `<Suspense fallback={...}>` dan komponen dalam `Suspense` dipisah (misal `DetailAkunContent`) agar build lolos.
- `AdminShell` menerima `title`, `activeHref`, dan `dateTimeText` sebagai prop deterministik (bukan `usePathname()`) sehingga aman dipakai di dalam fallback `Suspense`.
- Untuk mencegah `setState` langsung di dalam `useEffect` (aturan React 19 `react-hooks/set-state-in-effect`), banyak halaman memakai pola `fetch(...).then(...)` dengan flag `active = true` dan cleanup `active = false`.

## Pola State dan Data

### Pola A: Halaman dengan data statis (mayoritas)

- Mengimpor konstanta dari `src/components/*-data.ts` (misalnya `INITIAL_INCIDENTS`, `INITIAL_SCHEDULES`, `INITIAL_VESSELS`).
- Menyalin data ke `useState` lokal; filter, tab, modal, dan perubahan status hanya mengubah state klien.
- Tidak ada persistensi; refresh mengembalikan data awal.
- Navigasi antar halaman dinamis memakai ID dari objek data (`schedule.id`, `permit.id`, `incident.id`, `report.id`, `vessel.id`) dengan `Link` atau `router.push`.

### Pola B: Halaman dengan data MySQL

- `dashboard/page.tsx`: `GET /api/dashboard` saat mount, fallback ke konstanta lokal (`BUOYS`, `IZIN_ROWS`, `TANGKAPAN_ROWS`, `BBM_ROWS`, `LOG_ROWS`) bila API gagal/kosong; aksi verifikasi memanggil `PATCH /api/dashboard`.
- `radar-kapal/page.tsx`: memuat data lokal lalu memanggil `GET /api/dashboard` untuk menyinkronkan `buoys` (lokasi, aktif, kekuatan sinyal). Tombol reload hanya memicu fetch ulang.
- `manajemen-akun/**` dan `account-form.tsx`: seluruh operasi CRUD lewat `/api/accounts` dan `/api/accounts/[id]`. Detail akun memakai `fetch` lalu render; edit dan tambah memakai `AccountForm` mode `edit`/`create`.
- `admin-shell.tsx`: `GET /api/auth/me` untuk menampilkan nama/inisial admin di topbar (default "Super Admin Pelabuhan" / "SA" bila gagal).

## Alur Request

### Login

```text
LoginScreen (POST /api/auth/login {adminId, password, rememberMe})
  -> api/auth/login/route.ts
      -> SELECT admins WHERE LOWER(admin_code) = LOWER(?)
      -> cek is_active, verifySecret(password, password_hash) (scrypt + timingSafeEqual)
      -> createAdminSession(): INSERT admin_sessions (token 32 byte hex, expires_at)
      -> UPDATE admins SET last_login_at = NOW()
      -> recordActivity(...) ke activity_logs
      -> Set-Cookie os_session (httpOnly, sameSite lax, secure di produksi, maxAge 12 jam / 30 hari)
  -> router.push("/dashboard")
```

### Akses halaman admin

```text
Request (halaman / API)
  -> src/proxy.ts (Next.js 16 Proxy, Node.js runtime)
      -> baca cookie os_session, validasi token via getAdminBySessionToken()
         (JOIN admin_sessions + admins WHERE expires_at > NOW() AND is_active = 1)
      -> path publik: "/", "/login", "/api/health", "/api/auth/login|logout|me"
      -> belum login:
           - halaman -> redirect 307 ke /login
           - API -> 401 JSON { ok: false, error: "Tidak terautentikasi..." }
      -> database gagal dihubungi saat validasi:
           - halaman dengan cookie -> lanjut (tidak redirect ke /login)
           - API -> 503 JSON (sesi belum dapat diverifikasi)
      -> sudah login valid:
           - "/" atau "/login" -> redirect ke /dashboard
           - lanjut ke halaman / Route Handler
  -> Page (Client Component)
      -> AdminShell
          -> fetch("/api/auth/me") untuk menampilkan nama/inisial admin
      -> fetch("/api/dashboard" | "/api/accounts...") dengan cookie yang sama
          -> Route Handler memanggil getAuthenticatedAdmin() (guard lapis kedua)
```

Matcher proxy mengecualikan `_next/`, `ui/`, `favicon.ico`, dan file berekstensi gambar/ikon agar aset statis dan WebSocket HMR tetap berjalan.

### CRUD Akun

```text
/manajemen-akun          -> GET /api/accounts
/manajemen-akun/tambah   -> AccountForm mode=create
                              -> GET /api/accounts (vessels + nextCodes)
                              -> POST /api/accounts (insert crew_accounts + account_documents + log)
/manajemen-akun/[id]     -> GET /api/accounts/[id] (crew_accounts + documents + voyages + logs)
                              -> PATCH { action: reset_password | send_email | toggle_status }
/manajemen-akun/[id]/edit-> GET /api/accounts/[id] -> AccountForm mode=edit -> PATCH { action:"edit", ... }
/manajemen-akun/[id]/berhasil -> GET /api/accounts/[id] -> PATCH { action:"send_email" }
```

### Verifikasi Dashboard

```text
PATCH /api/dashboard { type: "permit" | "catch" | "fuel", id, status, vesselName? }
  -> validasi nilai status sesuai ENUM/daftar
  -> UPDATE tabel terkait
  -> recordActivity(...) ke activity_logs
```

## Penanganan Error

- Route Handler mengembalikan JSON `{ ok: false, error: "..." }` atau `{ error: "..." }` dengan status HTTP sesuai (400, 401, 403, 404, 409, 500, 503).
- Halaman klien umumnya menampilkan toast/banner error lokal atau tetap memakai data fallback.
- `recordActivity` membungkus INSERT dengan `try/catch` agar kegagalan log tidak menggagalkan operasi utama.
- `api/auth/login` khusus mendeteksi `ECONNREFUSED` dan mengembalikan 503 dengan pesan `Tidak dapat terhubung`.
- `api/auth/logout` tetap menghapus cookie walau database tidak dapat dihubungi.

## Diagram Komponen per Area

```text
AdminShell
├── Brand: OceanicEmblem + OceanicWordmark
├── Navigasi: NAV_GROUPS (UTAMA, MONITORING, PELAYARAN, DATA MASTER, KEUANGAN, SISTEM)
├── Topbar: title, dateTimeText, notifikasi, inisial admin
└── children (halaman)

Komponen khusus:
├── account-form.tsx     -> dipakai /manajemen-akun/tambah & /[id]/edit
├── vessel-form.tsx      -> dipakai /data-kapal/tambah & /[id]/edit
├── live-maps-canvas.tsx -> dirender halaman /live-maps dan dashboard (mini map)
├── sos-dispatch-map.tsx -> halaman /sos-insiden/[id]/kirim-bantuan
├── schedule-route-map.tsx -> /manage-pelayaran/buat & /[id]/kirim
├── ship-illustration.tsx -> ilustrasi kapal (TrawlerBoatSvg juga di schedule-route-map)
└── brand-assets.tsx     -> OceanicEmblem, OceanicWordmark
```

## Keamanan Arsitektur (Ringkas)

- Hash kata sandi: `scryptSync(plain, salt, 64)` disimpan sebagai `salt:hex`; verifikasi dengan `timingSafeEqual`.
- Sesi disimpan di database dengan token acak 32 byte dan waktu kedaluwarsa; cookie `httpOnly`, `sameSite: lax`, `secure` hanya saat `NODE_ENV=production`.
- **Guard sesi & CSRF aktif**: `src/proxy.ts` menolak mutasi API lintas `Origin` (`403`), mengarahkan rute halaman non-publik ke `/login`, dan menolak API non-publik dengan `401` bila cookie `os_session` tidak valid; guard lapis kedua ada di handler (`getAuthenticatedAdmin()` / `unauthorizedResponse()`).
- **Validasi server, anti-injeksi, & CSP**: seluruh Route Handler memvalidasi input melalui `src/lib/security.ts` (batas ukuran payload, anti-prototype-pollution, whitelist enum/kunci, validasi URL gambar anti-XSS, validasi URL eksternal anti-SSRF), 100% SQL memakai prepared statement `?` tanpa interpolasi string, seluruh ekspor CSV memakai `src/lib/csv.ts`, dan `next.config.ts` menerapkan **Content Security Policy (CSP)** beserta HTTP security headers. Detail lengkap ada di [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md).
