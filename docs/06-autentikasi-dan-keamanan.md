# 06 - Autentikasi dan Keamanan

Implementasi utama: `src/lib/auth.ts`, `src/lib/security.ts`, `src/lib/csv.ts`, `src/proxy.ts`, `next.config.ts`, `src/app/api/*`, `src/components/login-screen.tsx`, `src/components/admin-shell.tsx`.

## Alur Login

1. Pengguna membuka `/` atau `/login` -> `LoginScreen` (komponen klien).
2. Form mengirim `POST /api/auth/login` dengan body `{ adminId, password, rememberMe }`.
3. Handler `src/app/api/auth/login/route.ts`:
   - Validasi `adminId` dan `password` tidak kosong (400).
   - `SELECT ... FROM admins WHERE LOWER(admin_code) = LOWER(?) LIMIT 1` (ID tidak peka huruf besar/kecil).
   - Tolak bila admin tidak ada atau password salah (401, pesan sama: "ID Admin atau kata sandi tidak sesuai.").
   - Tolak bila `is_active = 0` (403).
   - Verifikasi `verifySecret(password, password_hash)`.
   - Buat sesi di `admin_sessions` lewat `createAdminSession(admin.id, rememberMe)`:
     - Token `crypto.randomBytes(32).toString("hex")` (64 karakter hex).
     - Masa berlaku: `rememberMe` = 30 hari, selain itu 12 jam.
     - `INSERT INTO admin_sessions (token, admin_id, remember_me, expires_at)`.
   - `UPDATE admins SET last_login_at = NOW()`.
   - `recordActivity(admin.full_name, "Login ke Panel Admin (<admin_code>)", "Login")`.
   - Set cookie `os_session` = token, dengan atribut `httpOnly`, `sameSite: "lax"`, `secure: NODE_ENV === "production"`, `path: "/"`, serta `maxAge: maxAgeSeconds` **hanya saat `rememberMe = true`** (30 hari). Jika `rememberMe = false`, cookie dibuat sebagai **session cookie** (tanpa `maxAge`) agar otomatis hilang saat browser ditutup, sementara masa berlaku server di `admin_sessions` tetap dibatasi 12 jam.
   - Response `{ ok: true, rememberMe, admin: { id, adminCode, fullName, initials, role } }`.
4. Klien menyimpan penanda tab aktif `sessionStorage.setItem("os_tab_active", "1")`, lalu `router.push("/dashboard")` dan `router.refresh()`.

### Akun default

| ID Admin | Kata Sandi | Peran | Inisial |
| --- | --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin | `SA` |
| `admin` | `admin123` | Admin Pelabuhan | `AP` |
| `ADM-01` | `admin123` | Super Admin | `AU` |
| `OPR-02` | `admin123` | Operator Dermaga | `RP` |
| `OPR-03` | `admin123` | Petugas TPI & Keuangan | `NK` |

## Hash Kata Sandi

```ts
hashSecret(plainText, salt?) : string
```

- Salt: 16 byte acak -> hex (32 karakter) bila tidak diberikan.
- Derivasi: `crypto.scryptSync(plainText, salt, 64)` -> hex (128 karakter).
- Format tersimpan: `"<saltHex>:<derivedHex>"`.

```ts
verifySecret(plainText, storedHash) : boolean
```

- Memisahkan `salt:expectedHex`; gagal bila format bukan dua bagian.
- Menghitung ulang scrypt dengan salt tersimpan.
- Membandingkan buffer dengan `crypto.timingSafeEqual` (panjang berbeda -> false).

Fungsi yang sama dipakai untuk `admins.password_hash` dan `crew_accounts.pin_hash` (kata sandi awal kru, walau login kru belum ada).

## Sesi Admin

- Nama cookie: `os_session` (`SESSION_COOKIE_NAME`).
- Sesi disimpan di server (tabel `admin_sessions`) sehingga bisa dicabut dengan menghapus baris.
- `getSessionAdmin()`:
  - Membaca cookie via `await cookies()`.
  - Query gabungan `admin_sessions` + `admins` dengan syarat `s.token = ? AND s.expires_at > NOW() AND a.is_active = 1`.
  - Mengembalikan `{ id, adminCode, fullName, initials, role, rememberMe }` atau `null`.
- `GET /api/auth/me` mengembalikan `{ authenticated: true, rememberMe, admin }` atau `{ authenticated: false, rememberMe: false, admin: null }` (error ditangkap -> false).
- `AdminShell` memeriksa penanda per-tab `sessionStorage` (`os_tab_active`) melalui `useSyncExternalStore` dan hasil `GET /api/auth/me`:
  - Jika penanda `os_tab_active` tidak ada (tab baru atau tab sebelumnya sudah ditutup) dan `rememberMe` bernilai `false`, klien menampilkan layar verifikasi singkat lalu memanggil `POST /api/auth/logout` dan mengarahkan ke `/login` via `window.location.replace("/login")`.
  - Jika `rememberMe` bernilai `true`, penanda tab dipulihkan sehingga sesi tetap aktif hingga 30 hari.
  - Refresh halaman (`F5`) dan navigasi menu di tab yang sama mempertahankan `os_tab_active` sehingga tetap login tanpa jeda.
- `POST /api/auth/logout` menghapus cookie, lalu `DELETE FROM admin_sessions WHERE token = ?` bila token ada; cookie dikosongkan dengan `maxAge: 0`. Error database diabaikan agar cookie tetap dibersihkan.
- Tombol Keluar di `AdminShell` menghapus `os_tab_active`, memanggil logout, lalu menjalankan `window.location.replace("/login")`.

## Guard Rute dan API (Aktif)

Sejak 2026-12-18, akses tanpa login sudah diblokir di dua lapis:

1. **`src/proxy.ts` (Proxy Next.js 16, Node.js runtime)** berjalan untuk semua request kecuali `_next/`, `ui/`, `favicon.ico`, dan berkas gambar/ikon:
   - Membaca cookie `os_session`, lalu memvalidasi token ke database lewat `getAdminBySessionToken(token)` (`admin_sessions.expires_at > NOW()` dan `admins.is_active = 1`).
   - Path publik (`PUBLIC_PATHS`): `/`, `/login`, `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/mobile/auth/login`, `/api/mobile/auth/logout`.
   - Path `/api/mobile/*` melewati pemeriksaan cookie sesi admin di proxy (tetapi tetap melewati pemeriksaan CSRF `Origin` untuk metode mutasi) karena masing-masing handler mobile memverifikasi Bearer token di `crew_sessions`.
   - Belum login valid: halaman -> `307` redirect ke `/login`; path `/api/*` -> `401` JSON `{ ok: false, error: "Tidak terautentikasi. Silakan login terlebih dahulu." }`. Cookie yang tidak valid dihapus.
   - Sudah login valid dan membuka `/` atau `/login` -> redirect ke `/dashboard`.
   - Jika database gagal dihubungi saat validasi: request halaman dengan cookie tetap dilanjutkan (tidak menendang pengguna yang sudah login ke `/login` saat refresh), sedangkan request API dibalas `503` JSON `{ ok: false, error: "Database tidak dapat dihubungi. Sesi belum dapat diverifikasi." }` sampai database pulih. Guard di Route Handler tetap menjadi lapis validasi data.
2. **Guard di Route Handler** (`src/lib/api-auth.ts`): handler terproteksi memanggil `getAuthenticatedAdmin()` dan mengembalikan `unauthorizedResponse()` (401) bila sesi tidak valid. Ini menjaga data tetap aman walau proxy dilewati.

## Validasi Input & Proteksi Injeksi (Aktif)

Sejak 2026-12-27, seluruh lapisan backend, ekspor data, dan header HTTP telah diperkeras dengan prinsip *zero-trust input*:

1. **Validasi di Sisi Server (`src/lib/security.ts`)**:
   - Seluruh Route Handler mutasi (`POST`, `PATCH`, `DELETE`) dan parameter dinamis (`[id]`, `[module]`) memvalidasi dan menyaring input langsung di server (tidak bergantung pada validasi browser):
     - `readJsonObject(request, { maxBytes, allowMediaPayload })`: membatasi ukuran payload (`8 KB` untuk login, `16 KB` untuk dashboard, `64 KB` untuk akun, `256 KB` default, `7 MB` khusus unggah foto kapal/logo base64) dan mengembalikan `413` bila melebihi batas.
     - `stripDangerousKeys`: menghapus kunci *prototype pollution* (`__proto__`, `constructor`, `prototype`), membatasi kedalaman JSON (`<= 12`) dan panjang array (`<= 500`), serta membersihkan karakter kontrol ASCII berbahaya.
     - Validasi tipe, panjang, enum, angka terbatas, format email (`assertValidOptionalEmail`), format ID aman (`requireSafeId` dengan pola `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$`), dan decode parameter aman (`safeDecodeParam`).
     - Whitelist eksplisit untuk seluruh 16 kunci `app_settings` pada `PATCH /api/settings` (kunci asing ditolak `400`).
     - Error `500`/`503` pada seluruh API (termasuk `/api/health`) menggunakan pesan generik Bahasa Indonesia agar tidak membocorkan detail host, query, atau skema MySQL internal.
2. **Pencegahan SQL Injection & Injeksi Lainnya**:
   - Seluruh query MySQL menggunakan *prepared statement* berparameter (`?`) via `db.execute` (`queryRows` & `execSql` di `src/lib/db.ts`).
   - Tidak ada interpolasi template string (`${...}`) pada pernyataan SQL di seluruh proyek: pemetaan tabel pada `src/app/api/modules/[module]/route.ts` menggunakan konstanta query statis `COUNT_SQL_BY_TABLE` dan `DELETE_SQL_BY_MODULE`.
   - Tidak ada penggunaan `eval()`, `new Function()`, atau `child_process` di `src/`.
   - **Anti CSV Formula Injection (`src/lib/csv.ts`)**: seluruh ekspor CSV memakai `buildSafeCsv` / `sanitizeCsvCell` yang mengawali sel berawalan `=`, `+`, `-`, `@`, `\t`, atau `\r` dengan tanda petik tunggal (`'`) serta melakukan escape tanda kutip sesuai RFC 4180.
3. **Pencegahan XSS, SSRF, dan CSRF**:
   - **XSS & DOM Sink Aman**: seluruh tampilan React memakai output escaping bawaan; nol penggunaan `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, maupun `insertAdjacentHTML`.
   - **Validasi URL Gambar (`assertSafeImageUrl`)**: `photoUrl` kapal (`POST /api/modules/vessels`) dan `appIdentity.logoPreviewUrl` (`PATCH /api/settings`) hanya mengizinkan path lokal `/ui/...` (tanpa `..`) atau data URI raster `data:image/(png|jpeg|jpg|webp);base64,...`, sehingga menolak skema `javascript:` dan payload `data:image/svg+xml`.
   - **Anti-SSRF (`assertSafeExternalUrl`)**: aplikasi tidak melakukan outbound HTTP fetch dari input pengguna, dan setiap URL endpoint eksternal yang disimpan di pengaturan (`weather.endpointUrl` wajib `https:`, `satellite.endpointUrl` wajib `https:`/`wss:`) divalidasi untuk menolak kredensial tertanam, `localhost`, `127.0.0.0/8`, RFC1918 (`10.x`, `172.16-31.x`, `192.168.x`), link-local / cloud metadata (`169.254.169.254`), IPv6 privat/link-local (`fc00::/7`, `fe80::/10`, `::ffff:`), serta domain `.local` / `.internal`.
   - **Anti-CSRF Origin Guard (`src/proxy.ts`)**: setiap permintaan mutasi (`POST`, `PATCH`, `PUT`, `DELETE`) ke `/api/*` dengan header `Origin` lintas domain ditolak dengan status `403`.
4. **Content Security Policy (CSP) & HTTP Security Headers (`next.config.ts`)**:
   - `poweredByHeader: false` (menyembunyikan header `X-Powered-By`).
   - `Content-Security-Policy`: `default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; upgrade-insecure-requests` (di pengembangan, `'unsafe-eval'` dan `ws: wss:` diizinkan khusus HMR).
   - Header tambahan untuk seluruh rute: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `X-DNS-Prefetch-Control: off`, `Cross-Origin-Opener-Policy: same-origin`, dan `Strict-Transport-Security` (produksi).
   - Header khusus `/api/*`: `Cache-Control: no-store, no-cache, must-revalidate, private`.

## Autentikasi Mobile Awak (`/api/mobile/*`) & Hardening Android

Aplikasi mobile Flutter (`mobile_app/`) mendukung sinkronisasi langsung memakai **ID Nahkoda / Kru** (mis. `555-001` atau `333-001`) tanpa membutuhkan akun admin. Implementasi backend berada di `src/lib/mobile-auth.ts` dan `src/app/api/mobile/*`.

### Lapisan Keamanan Backend Mobile

- **Penyimpanan token ter-hash (`crew_sessions`)**: token sesi acak 32 byte (`64` karakter hex) dikembalikan ke klien hanya saat login; database hanya menyimpan digest **`SHA-256`** pada kolom `token_hash`. Sesi kedaluwarsa otomatis dibersihkan saat login baru (`12 jam` standar, `14 hari` jika `rememberMe = true`).
- **Verifikasi sandi & anti brute-force**: `POST /api/mobile/auth/login` memverifikasi `crew_accounts.pin_hash` dengan `verifySecret` (`scryptSync` + `timingSafeEqual`). Percobaan gagal dibatasi `5` kali per `15 menit` per kombinasi `accountCode + IP` (mengembalikan `429` dengan header `Retry-After`). Catatan: limiter in-memory berlaku per instance Node; untuk skala serverless multi-instance disarankan limiter terdistribusi (mis. Upstash Redis / WAF).
- **Ganti kata sandi (`POST /api/mobile/auth/change-password`)**: wajib Bearer token valid, memverifikasi PIN/sandi lama, mewajibkan sandi baru minimal `8` karakter dengan kombinasi huruf dan angka serta berbeda dari sandi lama, menghapus `initial_password_plain`, menandai `password_changed = 1`, dan mencabut seluruh sesi perangkat lain (`revokeOtherCrewSessions`).
- **Isolasi RBAC & scoping per kapal (`GET`/`POST /api/mobile/sync`)**:
  - `GET` membatasi data operasional (`permit_records`, `voyage_schedules`, `catch_report_records`, `fuel_requests`, `sos_incidents`) strictly pada `crew.vesselName` (selain `master_buoys` yang bersifat umum).
  - `POST` memvalidasi `action` via enum whitelist (`sos`, `permit_submit`, `catch_report_submit`, `fuel_refill`, `schedule_confirm`). Aksi `permit_submit` dan `catch_report_submit` hanya diizinkan untuk peran `Nahkoda` (`403` untuk `Kru`).
  - Status awal dikunci di server sehingga akun mobile tidak bisa memverifikasi/menyetujui sendiri (`permit_submit` -> `'Menunggu'`, `catch_report_submit` -> `'Perlu verifikasi'`, `fuel_refill` -> `'Menunggu verifikasi'`).
- **Logout (`POST /api/mobile/auth/logout`)**: mencabut hash token terkait dari `crew_sessions`.

### Hardening Aplikasi Flutter Android (`mobile_app/android/`)

- **Hardware-backed token vault**: `MainActivity.kt` menyediakan `MethodChannel("id.oceanicsails.security/keystore")` yang mengenkripsi dan mendekripsi token menggunakan `AndroidKeyStore` **AES-256-GCM** (`AES/GCM/NoPadding`) sebelum disimpan di `SharedPreferences` privat (`os_secure_vault`), diakses dari Dart melalui `mobile_app/lib/data/secure_token_store.dart`.
- **HTTPS/TLS wajib**: `android:usesCleartextTraffic="false"` dan `res/xml/network_security_config.xml` memblokir trafik HTTP plaintext secara global (pengecualian khusus pengujian lokal: `localhost`, `127.0.0.1`, `10.0.2.2`). `dashboard_api_service.dart` juga memvalidasi URL endpoint dengan `isSecureEndpoint`.
- **Pembatasan backup & izin minimal**: `android:allowBackup="false"`, `android:fullBackupContent="false"`, dan hanya meminta izin `android.permission.INTERNET` di `AndroidManifest.xml`.
- **Obfuscation & R8**: build release Android mengaktifkan R8 (`isMinifyEnabled = true`, `isShrinkResources = true`) serta flag `--obfuscate --split-debug-info=build/symbols`. Catatan: build sideload lokal masih memakai debug signing key; gunakan release keystore khusus sebelum distribusi Play Store.

## Catatan Keamanan (Kondisi Saat Ini)

| Area | Kondisi sekarang | Risiko / rekomendasi |
| --- | --- | --- |
| Proteksi rute halaman | Aktif via `src/proxy.ts`; halaman admin redirect ke `/login` bila belum login; pengguna login diarahkan dari `/login` ke `/dashboard` | Pertahankan daftar `PUBLIC_PATHS` saat menambah rute publik |
| Otorisasi API | `/api/accounts*`, `/api/dashboard`, `/api/settings`, dan `/api/modules/[module]` memerlukan sesi admin valid (proxy + `getAuthenticatedAdmin()`); `/api/mobile/auth/change-password` dan `/api/mobile/sync` memerlukan Bearer token awak valid (`getAuthenticatedCrew()`) | Endpoint publik sengaja: `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/mobile/auth/login`, `/api/mobile/auth/logout` |
| Validasi input sisi server | Aktif di seluruh Route Handler melalui `src/lib/security.ts` (batas ukuran payload, anti-prototype-pollution, whitelist enum/key, validasi ID & email) | Pertahankan penggunaan helper `src/lib/security.ts` di setiap endpoint baru |
| SQL injection | 100% query memakai prepared statement `?` (`db.execute`) dan peta query statis (0 interpolasi string SQL) | Pertahankan pola ini; jangan pernah interpolasi input ke SQL |
| XSS & CSP | Output escaping React + 0 dangerous DOM sink + validasi URL gambar (`assertSafeImageUrl`) + CSP & HTTP security headers di `next.config.ts` | Evaluasi migrasi `script-src` berbasis nonce bila kebutuhan keamanan semakin tinggi |
| SSRF | Tidak ada outbound fetch dari input user; URL endpoint pengaturan (`weather`, `satellite`) divalidasi anti-SSRF (`assertSafeExternalUrl`) | Bila nanti menambah server-side fetch ke BMKG/Satelit, wajib validasi ulang DNS/IP tujuan sebelum koneksi keluar |
| CSRF | Cookie `SameSite=Lax` + pemeriksaan header `Origin` same-origin untuk seluruh mutasi `/api/*` di `src/proxy.ts` (`403`) | Pastikan seluruh form/fetch mutasi tetap dikirim dari origin yang sama |
| CSV Formula Injection | Seluruh 10 titik ekspor CSV memakai `buildSafeCsv` (`src/lib/csv.ts`) | Wajib pakai `buildSafeCsv` untuk setiap fitur ekspor CSV baru |
| Peran (RBAC) | `role` admin disimpan tetapi belum dipakai untuk otorisasi granular di API | Terapkan pembatasan `Super Admin` vs `Operator` di API bila dibutuhkan |
| Rate limiting login | Mobile crew login sudah memiliki in-memory limiter (`5` gagal / `15 menit` per `accountCode + IP`); login admin belum dibatasi | Tambahkan rate limiter terdistribusi (mis. Upstash/Vercel WAF) untuk kedua login pada produksi multi-instance |
| Kata sandi awal kru | `initial_password_plain` disimpan plaintext di `crew_accounts` agar bisa ditampilkan admin | Pertimbangkan enkripsi atau tampilkan hanya satu kali saat pembuatan akun |
| `secure` cookie | Aktif saat `NODE_ENV=production` + HSTS aktif di produksi | Pastikan akses produksi selalu melalui HTTPS |
| Sesi kedaluwarsa | Query sudah memfilter `expires_at > NOW()`; belum ada cron cleanup baris lama | Tambahkan cleanup berkala pada `admin_sessions` |
| Transaksi | Operasi multi-tabel belum memakai transaksi SQL | Gunakan transaksi mysql2 untuk konsistensi data akun |
| Email | Pengiriman email hanya mencatat status, tanpa SMTP | Jangan menganggap data kredensial benar-benar terkirim |

## Menambah Guard pada Endpoint Baru

Contoh pendekatan yang dipakai di handler terproteksi:

```ts
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";

export async function GET() {
  await connection(); // wajib untuk GET yang membaca DB
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  // ... query database
}
```

Untuk handler non-GET, cukup panggil guard di awal sebelum `try`:

```ts
export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  // ... proses update
}
```

- Endpoint baru yang tidak boleh diakses publik otomatis terlindungi oleh `proxy.ts` (karena tidak ada di `PUBLIC_PATHS`) dan tetap wajib memakai guard `getAuthenticatedAdmin()` di dalam handler.
- Bila menambah path publik baru, tambahkan ke `PUBLIC_PATHS` di `src/proxy.ts` dan dokumentasikan alasannya.
- Validasi token murni tanpa `next/headers` (mis. di komponen/utility non-request) dapat memakai `getAdminBySessionToken(token)` dari `src/lib/session-store.ts`.
- `AdminShell` tidak boleh memanggil `usePathname()` (lihat [11-konvensi-pengembangan.md](./11-konvensi-pengembangan.md)), dan route dinamis memakai `Suspense`.
