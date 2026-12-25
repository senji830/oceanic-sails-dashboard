# 06 - Autentikasi dan Keamanan

Implementasi utama: `src/lib/auth.ts`, `src/app/api/auth/*`, `src/components/login-screen.tsx`, `src/components/admin-shell.tsx`.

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
   - Path publik (`PUBLIC_PATHS`): `/`, `/login`, `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`.
   - Belum login valid: halaman -> `307` redirect ke `/login`; path `/api/*` -> `401` JSON `{ ok: false, error: "Tidak terautentikasi. Silakan login terlebih dahulu." }`. Cookie yang tidak valid dihapus.
   - Sudah login valid dan membuka `/` atau `/login` -> redirect ke `/dashboard`.
   - Jika database gagal dihubungi saat validasi: request halaman dengan cookie tetap dilanjutkan (tidak menendang pengguna yang sudah login ke `/login` saat refresh), sedangkan request API dibalas `503` JSON `{ ok: false, error: "Database tidak dapat dihubungi. Sesi belum dapat diverifikasi." }` sampai database pulih. Guard di Route Handler tetap menjadi lapis validasi data.
2. **Guard di Route Handler** (`src/lib/api-auth.ts`): handler terproteksi memanggil `getAuthenticatedAdmin()` dan mengembalikan `unauthorizedResponse()` (401) bila sesi tidak valid. Ini menjaga data tetap aman walau proxy dilewati.

## Catatan Keamanan (Kondisi Saat Ini)

| Area | Kondisi sekarang | Risiko / rekomendasi |
| --- | --- | --- |
| Proteksi rute halaman | Aktif via `src/proxy.ts`; halaman admin redirect ke `/login` bila belum login; pengguna login diarahkan dari `/login` ke `/dashboard` | Pertahankan daftar `PUBLIC_PATHS` saat menambah rute publik |
| Otorisasi API | `/api/accounts*`, `/api/dashboard`, `/api/settings`, dan `/api/modules/[module]` memerlukan sesi valid (guard proxy + `getAuthenticatedAdmin()`) | Endpoint publik sengaja: `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` |
| Peran (RBAC) | `role` admin disimpan tetapi belum dipakai untuk otorisasi | Terapkan pembatasan `Super Admin` vs `Admin Pelabuhan` bila dibutuhkan |
| Rate limiting login | Tidak ada | Pertimbangkan pembatasan percobaan login |
| Kata sandi awal kru | `initial_password_plain` disimpan plaintext di `crew_accounts` agar bisa ditampilkan admin | Sadari implikasinya; pertimbangkan enkripsi/kolom terpisah atau hanya tampilkan sekali |
| `secure` cookie | Hanya aktif saat `NODE_ENV=production` | Pastikan HTTPS di produksi |
| Sesi kedaluwarsa | Query sudah memfilter `expires_at > NOW()`; tidak ada pembersihan baris kedaluwarsa | Tambahkan job/cleanup berkala |
| Validasi input | Validasi manual terbatas di handler (mis. wajib nama & kontak) | Tambahkan validasi skema yang lebih ketat untuk semua field |
| Transaksi | Operasi multi-tabel tidak memakai transaksi | Gunakan transaksi mysql2 untuk konsistensi data akun |
| SQL injection | Query memakai placeholder `?` (`db.execute`) | Pertahankan pola ini; jangan interpolasi string ke SQL |
| XSS | React melakukan escaping bawaan | Hindari `dangerouslySetInnerHTML`; belum ada penggunaannya |
| Email | Pengiriman email hanya mencatat status, tanpa SMTP | Jangan menganggap data kredensial benar-benar terkirim |
| File upload | Tidak ada penyimpanan file nyata | Validasi dan sanitasi wajib bila nanti diimplementasikan |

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
