# 12 - Panduan Setup dan Operasional

## Prasyarat

- **Node.js 20+** dan npm.
- **Git**.
- **Laragon** dengan layanan **MySQL 8.x** aktif di `127.0.0.1:3306` (default pengembangan; versi acuan 8.4.3).

## Instalasi Pertama Kali

```bash
git clone https://github.com/senji830/oceanic-sails-admin.git
cd oceanic-sails-admin
npm install
```

Salin konfigurasi environment:

```bash
cp .env.example .env.local          # Git Bash / macOS / Linux
copy .env.example .env.local        # Windows Command Prompt
```

Isi default Laragon:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=oceanic_sails_admin
```

## Menyiapkan Database

1. Buka Laragon -> **Start All** (pastikan MySQL aktif).
2. Pilih salah satu:
   - **Otomatis (disarankan)**: `npm run db:setup` menjalankan `scripts/init-db.mjs` (upgrade `admins` bila DB lama, eksekusi `database/oceanic_sails_admin.sql` 24 tabel termasuk `crew_sessions`, pastikan kolom `crew_accounts`, seed profil & 5 akun admin/operator).
   - **Manual**: impor `database/oceanic_sails_admin.sql` di HeidiSQL/phpMyAdmin untuk skema lengkap 24 tabel + seed awal.
3. Verifikasi: jalankan aplikasi lalu buka `http://localhost:3000/api/health`; harus mengembalikan `{"ok":true,"database":"oceanic_sails_admin","version":"8.4.3"}`.

Di Windows PowerShell, bila `npm.ps1` terblokir execution policy:

```powershell
cmd /c "npm run db:setup"
```

## Menjalankan Aplikasi

```bash
npm run dev
```

Buka `http://localhost:3000`. Root `/` dan `/login` menampilkan layar login.

Akun default:

| ID Admin | Kata Sandi | Peran |
| --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin |
| `admin` | `admin123` | Admin Pelabuhan |
| `ADM-01` | `admin123` | Super Admin |
| `OPR-02` | `admin123` | Operator Dermaga |
| `OPR-03` | `admin123` | Petugas TPI & Keuangan |

## Perintah npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan (Turbopack) |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan build produksi |
| `npm run lint` | ESLint |
| `npm run db:setup` | Inisialisasi/migrasi kolom & seed database |

## Alur Kerja Git Tim

1. Tarik update terbaru: `git pull origin main`.
2. Bila `package.json` berubah: `npm install`.
3. Sebelum commit: `npm run lint` dan `npm run build` harus lolos.
4. Jangan pernah commit `.env.local` (sudah diabaikan `.gitignore` bersama `.env*` kecuali `.env.example`).
5. Jangan commit isi `.next/` dan `*.tsbuildinfo` (sudah diabaikan).

## Akses Publik via Cloudflare Quick Tunnel

Untuk membagikan dev server (`http://localhost:3000`) sementara waktu memakai subdomain `*.trycloudflare.com`:

```powershell
cloudflared tunnel --url http://localhost:3000 --no-autoupdate
```

- `next.config.ts` sudah memuat `allowedDevOrigins: ["*.trycloudflare.com"]` agar aset dev, HMR, dan WebSocket `/_next/hmr` tidak ditolak dengan `Unauthorized`. Perubahan konfigurasi ini memerlukan restart dev server (Next.js dev biasanya restart otomatis saat `next.config.ts` berubah) dan semua hostname quick tunnel satu label tercakup oleh wildcard tersebut.
- URL quick tunnel bersifat acak dan sementara (hilang bila proses `cloudflared` dihentikan). Jangan menuliskan URL statis di kode.
- Kadang hostname baru terbit di DNS publik dengan delay beberapa menit (gangguan sisi Cloudflare). Jika browser sempat gagal resolve, tunggu lalu muat ulang.
- Aplikasi ini tidak memiliki endpoint WebSocket kustom; realtime di UI memakai `fetch` berkala dan timer `setInterval`. WebSocket yang ada hanyalah HMR dev Next.js.
- Guard sesi sudah aktif (`src/proxy.ts` + guard API), tetapi siapa pun yang membuka URL publik akan melihat halaman login dan belum ada rate limiting percobaan login. Tetap hentikan tunnel setelah selesai, gunakan kredensial kuat, dan jangan sebarkan URL secara luas.

## Troubleshooting

| Gejala | Penyebab umum | Solusi |
| --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:3306` saat login/API | MySQL Laragon belum jalan | Buka Laragon -> Start All; cek `/api/health` |
| `Tidak dapat terhubung` di form login | MySQL Laragon belum jalan (handler login membalas status 503, juga dipakai pesan fallback jaringan di klien) | Nyalakan MySQL, cek kredensial `.env.local` |
| Tabel/kolom baru belum muncul di HeidiSQL/phpMyAdmin | Database belum diinisialisasi ulang | Jalankan `npm run db:setup`, atau impor SQL |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Execution policy PowerShell | Jalankan lewat `cmd /c "npm run ..."` |
| Build gagal karena `useParams()` tanpa Suspense | Melanggar `cacheComponents` | Bungkus konten dengan `<Suspense>` |
| Build gagal karena `cookies()`/DB di GET route | GET handler belum `await connection()` | Tambahkan `await connection()` di awal handler GET |
| WebSocket / HMR gagal di balik Cloudflare Tunnel (`Unauthorized`, status 502) | Origin tunnel belum diizinkan dev server Next.js | Pastikan `allowedDevOrigins` di `next.config.ts` memuat `*.trycloudflare.com`, lalu restart `npm run dev` |
| Data halaman Live Maps/SOS/Pelayaran/Izin/Tangkapan/Laporan & Statistik hilang setelah refresh | Tabel & API `/api/modules/[module]` sudah siap, namun UI halamannya masih memakai `useState` lokal | Memang perilaku saat ini; `Data Kapal`, `Mercusuar Apung`, `Isi BBM`, `Modal Operasional`, dan `Pengaturan` sudah tersimpan penuh ke MySQL |
| Perubahan akun tidak muncul di halaman | Cache/prefetch atau request gagal | Pastikan respons API `ok: true`, refresh; periksa konsol/Network |
| `ER_DUP_ENTRY` saat tambah akun | `account_code` sudah dipakai | Gunakan kode lain atau biarkan otomatis |

## Operasional Database

- **Backup**: gunakan `mysqldump` Laragon/HeidiSQL untuk membuat cadangan terbaru (skema kanonik & seed ada di `database/oceanic_sails_admin.sql`).
- **Reset ke seed bersih**: jalankan `npm run db:setup`. Perhatikan baris ber-ID eksplisit di `sailing_permits`, `catch_reports`, `fuel_refills`, `activity_logs` di-reset ke nilai seed oleh `ON DUPLICATE KEY UPDATE`.
- **Sesi kedaluwarsa**: tidak ada cleanup otomatis; bisa dibersihkan manual `DELETE FROM admin_sessions WHERE expires_at <= NOW()`.
- **Environment produksi**: isi `.env.local`/environment server, set `NODE_ENV=production` agar cookie `secure` aktif (wajib HTTPS), dan jalankan `npm run build` lalu `npm run start` (atau hosting Node.js yang kompatibel Next.js 16).

## Deploy ke Vercel

Aplikasi ini dapat di-deploy ke **Vercel**, tetapi Vercel tidak dapat mengakses MySQL Laragon lokal (`127.0.0.1:3306`). Gunakan database **MySQL cloud** (misalnya TiDB Cloud Serverless, Aiven for MySQL, atau Railway MySQL):

1. Buat database MySQL cloud dan impor `database/oceanic_sails_admin.sql` (24 tabel + seed). Alternatifnya, jalankan `npm run db:setup` dengan environment cloud (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, dan `DB_SSL=true`).
2. Di **Vercel Dashboard -> Project -> Settings -> Environment Variables**, tambahkan:
   - `DB_HOST`
   - `DB_PORT` (umumnya `4000` untuk TiDB Cloud atau `3306`/port layanan)
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME` (default `oceanic_sails_admin`)
   - `DB_SSL` (`true` bila provider mewajibkan TLS)
   - `DB_POOL_LIMIT` (opsional, default otomatis `5` di Vercel)
3. Redeploy proyek setelah environment variable disimpan.
4. Verifikasi endpoint `https://<domain-vercel>/api/health` mengembalikan `{"ok":true,...}`, lalu login dan segera ganti kata sandi default `admin123` bila URL dibagikan publik.

## Aplikasi Mobile Flutter (`mobile_app/`)

```bash
cd mobile_app
flutter pub get
flutter analyze
flutter test

# Build release APK ter-obfuscate (arm64)
flutter build apk --release --target-platform android-arm64 --obfuscate --split-debug-info=build/symbols

# Install ke HP Android (USB debugging aktif)
adb install -r build/app/outputs/flutter-apk/app-release.apk
```

- Akun seed demo mobile: `555-001` (Nahkoda, `KM Samudra Jaya`) dan `333-001` (Kru, `KM Samudra Jaya`) dengan PIN awal `123456` (ganti segera lewat `/ganti-kata-sandi`).
- Endpoint `/api/mobile/*` wajib ikut di-deploy ke server produksi Vercel (`oceanic-sails-dashboard.vercel.app`) agar HP bisa sinkronisasi langsung tanpa akun admin.
- Build sideload lokal masih memakai *debug signing key*; gunakan *release keystore* khusus sebelum distribusi Play Store dan tambahkan rate limiter terdistribusi (mis. Upstash Redis / WAF) untuk skala serverless multi-instance.
- Lihat panduan lengkap di `mobile_app/README.md`.

## Kualitas Kode

- Lint: `npm run lint` (ESLint 9 flat config `eslint.config.mjs` dengan `eslint-config-next`).
- Type check: `npx tsc --noEmit` (belum dijadikan skrip npm; `next build` juga menjalankan pemeriksaan tipe).
- Test: belum ada test otomatis. Bila menambah, pilih setup yang tidak mengganggu Turbopack/cacheComponents.
