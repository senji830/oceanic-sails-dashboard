# Oceanic Sails - Admin Web Dashboard

**Oceanic Sails Admin Web Dashboard** adalah aplikasi web administrasi pelabuhan perikanan berbahasa Indonesia (basis operasi contoh: Pelabuhan Perikanan Cilacap, WPPNRI 573) yang membantu **Admin Pelabuhan** dan **Super Admin** memantau armada kapal, sinyal darurat SOS, mercusuar apung, jadwal pelayaran, izin berlayar, laporan tangkapan, serta mengelola akun Nahkoda dan Kru dalam satu panel terintegrasi.

---

## Tentang Proyek & Teknologi

Aplikasi ini dibangun tanpa library UI/peta/grafik pihak ketiga (seluruh peta maritim, radar, chart sinyal, dan ilustrasi dibuat dengan SVG kustom dan utilitas Tailwind):

| Komponen | Teknologi / Versi |
| --- | --- |
| Framework | Next.js `16.4.6` (App Router, Turbopack, `cacheComponents: true`) |
| UI & Bahasa | React `19.3.0`, TypeScript `5` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) + sistem motion di `globals.css` |
| Database | MySQL `8.4.3` (Laragon) dengan driver `mysql2` (`mysql2/promise` pool) |
| Autentikasi & Guard | Admin: `crypto.scryptSync` + `admin_sessions` + cookie `httpOnly` `os_session` + `src/proxy.ts` & `src/lib/api-auth.ts`; Mobile Awak: Bearer token di-hash `SHA-256` di `crew_sessions` (`/api/mobile/*`) |
| Keamanan Web | Validasi input server (`src/lib/security.ts`), anti-SQLi (prepared statement `?`), anti-XSS/SSRF/CSRF Origin guard, anti-CSV formula (`src/lib/csv.ts`), CSP & HTTP security headers (`next.config.ts`) |
| Aplikasi Mobile | Flutter `3.47.5` / Dart `3.13.4` (`mobile_app/`), `go_router`, `qr_flutter`, `http`, `AndroidKeyStore` AES-256-GCM, R8 + `--obfuscate`, HTTPS wajib |

---

## Fitur Utama & Peta Rute

### 1. Utama & Autentikasi
- **Login & Guard Sesi (`/`, `/login`)**: Masuk dengan ID Admin dan Kata Sandi; seluruh rute non-publik dan endpoint API terproteksi dijaga oleh `src/proxy.ts` (halaman diarahkan `307` ke `/login`, API membalas `401`) serta avatar profil sesi aktif & jam topbar real-time mengikuti waktu lokal di `AdminShell`.
- **Dashboard (`/dashboard`)**: Kartu SOS aktif, prakiraan cuaca & tinggi gelombang, 4 KPI sparkline, status 5 mercusuar apung (`MA-01`..`MA-05`), radar & live maps mini, antrean verifikasi Izin Berlayar / Laporan Tangkapan / Isi BBM, statistik tangkapan, ringkasan keuangan, log aktivitas, dan pengguna aktif.
- **Manajemen Akun (`/manajemen-akun`)**: Daftar akun Nahkoda (`555-XXX`) dan Kru (`333-XXX`) dengan filter & ekspor CSV, **Tambah Akun** (`/tambah`, + simulasi OCR KTP & generator sandi awal), **Detail Akun** (`/[id]`, 5 tab), **Edit Akun** (`/[id]/edit`), serta halaman **Akun Berhasil Dibuat** (`/[id]/berhasil`) + pratinjau kirim email.

### 2. Monitoring
- **Radar Kapal (`/radar-kapal`)**: Peta radar interaktif (jangkauan `10-100 km`), mode layar penuh, daftar kapal/mercusuar terpantau, panel SOS aktif, status mercusuar apung, serta riwayat kejadian radar.
- **Live Maps (`/live-maps`)**: Peta maritim interaktif 4 tab (`Semua`, `Berlayar`, `Peringatan`, `Di Pelabuhan`), toggle layer (`Kapal`, `Rute`, `Zona`, `Cuaca`), mode layar penuh per kapal, dan pemutar ulang jejak rute (*playback*).
- **SOS dan Insiden (`/sos-insiden`)**: 4 tab status, timer durasi berjalan, ekspor CSV, **Detail Insiden** (`/[id]`) dengan stepper penanganan 4 tahap dan log live, serta **Kirim Bantuan** (`/[id]/kirim-bantuan`) dengan animasi rute penyelamatan dan pemilihan penerima.

### 3. Pelayaran & Tangkapan
- **Manajemen Pelayaran (`/manage-pelayaran`)**: 3 tampilan (`Tabel`, `Kalender 14 Hari`, `Per Kapal`), **Buat Jadwal Baru** (`/buat`, 4 langkah + kalkulator modal perbekalan & peta rute), **Detail Jadwal** (`/[id]`), dan **Kirim Penugasan** (`/[id]/kirim`, pratinjau email & surat lengkap).
- **Izin Berlayar (`/izin-berlayar`)**: 4 KPI, kartu antrean **Perlu Diputuskan**, riwayat pengajuan + ekspor CSV, **Tinjau Pengajuan** (`/[id]`, cek 6 syarat & susunan awak), dan **Izin Disetujui** (`/[id]/disetujui`) dengan kode QR Laik Laut & pratinjau Aplikasi Nahkoda.
- **Laporan Tangkapan (`/laporan-tangkapan`)**: 4 KPI, bar segmen **Komposisi Bulan Ini**, daftar laporan (`LTK-*`) + ekspor CSV, **Detail & Verifikasi** (`/[id]`, 5 tangki AI Scan, rekap jenis ikan, pengesahan Nahkoda), serta **Perhitungan Pajak & Retribusi** (`/[id]/perhitungan`) interaktif.
- **Isi BBM (`/isi-bbm`)**: 5 tab (`Semua Pengajuan`, `Menunggu Verifikasi`, `Disetujui`, `Klarifikasi / Ditolak`, `Reimburse`) mencakup **Peta Pelabuhan & SPBN Terdekat**, status ketersediaan SPBN, panel verifikasi bukti Nota/Flowmeter/Foto, **Detail Tinjau Kapal** (`/[id]`, identitas, titik koordinat DMS/desimal, detail 3 berkas + modal pratinjau), pelacakan reimburse 4 tahap, audit selisih penolakan, rekap per kapal, modal **+ Catat BBM Manual**, ekspor Excel (CSV) & cetak PDF.

### 4. Keuangan
- **Modal Operasional (`/modal-operasional`)**: 7 tab (`Ringkasan`, `Sewa / Beli Kapal`, `Gaji Karyawan`, `BBM`, `Perawatan`, `Biaya Pelayaran`, `Pajak & Lainnya`) mencakup **Rincian per Kategori** (`1`..`8` vs anggaran), pie chart SVG **Komposisi Modal**, tabel tagihan jatuh tempo, rincian per divisi/SPBN/perawatan/trip/pajak, modal **Catat Pengeluaran** / **+ Tambah**, ekspor Excel (CSV) & cetak PDF.
- **Laporan & Statistik (`/laporan-keuangan`)**: 4 tab (`Tangkapan`, `Keuangan`, `Pelayaran`, `Insiden`) mencakup grafik area tangkapan harian, komposisi & rincian jenis ikan, kualitas AI, grafik kumulatif pendapatan vs biaya, perhitungan hasil per pelayaran, peta zona tangkap & rute terjadwal, grafik pelayaran bulanan, peta sebaran insiden & detail kronologi, rincian kerugian, ekspor Excel (CSV) & cetak PDF.

### 5. Data Master
- **Data Kapal (`/data-kapal`)**: 4 KPI, pencarian & filter, tampilan **Kartu** dan **Tabel** + ekspor CSV, **Detail Kapal** (`/[id]`, 6 tab), serta form 7 bagian **Tambah** (`/tambah`) & **Edit Kapal** (`/[id]/edit`) lengkap dengan unggah foto kapal sendiri, pratinjau kartu, dan kelengkapan data live.
- **Mercusuar Apung (`/mercusuar-apung`)**: 4 KPI, **Peta Mercusuar Apung** interaktif & panel **Status Jaringan**, grid 6 kartu unit (`MA-01`..`MA-06`), **Detail Mercusuar** (`/[id]`, 5 tab, chart kekuatan sinyal `24 jam` / `7 hari` / `30 hari`, modal **+ Jadwalkan Inspeksi**), serta form 5 bagian **Tambah** (`/tambah`) & **Edit Mercusuar** (`/[id]/edit`) dengan pemilih titik koordinat pada peta.

### 6. Sistem
- **Pengaturan Sistem (`/pengaturan`)**: 4 tab (`Akses & Aktivitas`, `Pelabuhan & Aplikasi`, `Aturan & Standar`, `Notifikasi & Integrasi`) mencakup kelola operator & matriks hak akses, log aktivitas CSV, profil pangkalan & unggah logo aplikasi, aturan kelayakan & kalkulator estimasi logistik live, kanal notifikasi, cadangan/ekspor, serta 3 sub-halaman konfigurasi: **Mercusuar & AI Scanner** (`/pengaturan/perangkat`), **Satelit Wilayah ID-OS-01** (`/pengaturan/satelit`), dan **API Cuaca Maritim BMKG** (`/pengaturan/cuaca`).

> **Status Data:** Database MySQL (`oceanic_sails_admin`) kini memiliki **24 tabel** (termasuk `crew_sessions` untuk sesi mobile awak) dan **5 akun admin/operator aktif**. Fitur **Autentikasi**, **Dashboard**, **Manajemen Akun**, **Izin Berlayar**, **Data Kapal**, **Mercusuar Apung**, **Isi BBM**, **Modal Operasional**, **Pengaturan Sistem**, dan **API Mobile Awak (`/api/mobile/*`)** sudah terhubung penuh ke MySQL. Modul **Radar Kapal**, **Live Maps**, **SOS dan Insiden**, **Manajemen Pelayaran**, **Laporan Tangkapan**, dan **Laporan & Statistik** sudah memiliki tabel MySQL dan endpoint API yang terisi otomatis (auto-seed), sementara komponen halamannya masih bertahap dihubungkan untuk hidrasi penuh di sisi klien. Seluruh 14 menu sidebar sudah memiliki halaman tersendiri.

---

## Aplikasi Mobile Flutter (`mobile_app/`)

Proyek ini juga dilengkapi aplikasi mobile **Oceanic Sails Mobile** berbasis **Flutter** (`id.oceanicsails.oceanic_sails_mobile`) di folder [`mobile_app/`](./mobile_app/README.md) untuk **Nahkoda** dan **Kru**, yang terhubung ke Admin Web Dashboard ini.

### Fitur & Keunggulan Utama
- **38 rute dual-role (Nahkoda & Kru)**: Splash screen, Welcome, Masuk, Ganti Kata Sandi Pertama, Beranda, Cuaca & Gelombang, Live Map interaktif, Pelayaran & Jadwal, Checklist Kesiapan (18 item), Status Izin & QR Laik Laut, Data Tangkapan 6 Tangki + alur AI Kru 5 langkah, Pengesahan Laporan PIN 6 digit, Logistik & Isi BBM, Modal Operasional, SOS tahan 3 detik (antre offline & interkom PTT), Notifikasi, Profil, dan **Koneksi Dashboard Admin** (`/koneksi-admin`).
- **Sinkronisasi ID Nahkoda / Kru tanpa akun admin**: tab default di `/koneksi-admin` menggunakan endpoint `/api/mobile/*` (`POST /api/mobile/auth/login`, `POST /api/mobile/auth/logout`, `POST /api/mobile/auth/change-password`, `GET/POST /api/mobile/sync`). Tab **Akun Admin** tetap tersedia sebagai opsi kedua.
- **Tampilan & motion**: ikon peluncur bulat/adaptif dan splash screen native memakai logo asli **Oceanic Sails**, tata letak terpusat untuk perangkat mobile maupun pratinjau desktop `440px`, serta sistem animasi ringan (`oceanic_motion.dart`) yang mengikuti pola `MOTION 2 / Balanced` dan menghormati pengaturan `disableAnimations`.

### Ringkasan Keamanan Mobile & API
- **Token ter-hash di server**: `crew_sessions` hanya menyimpan digest **`SHA-256`** dari token acak 32 byte (`64` karakter hex).
- **Anti brute-force & RBAC terpisah**: login mobile dibatasi `5` percobaan gagal per `15 menit` per `accountCode + IP` (`429 Retry-After`); `GET /api/mobile/sync` membatasi data hanya pada kapal akun awak; aksi `permit_submit` & `catch_report_submit` hanya untuk **Nahkoda** (`403` untuk **Kru**); status awal dikunci server (`Menunggu`, `Perlu verifikasi`, `Menunggu verifikasi`).
- **Hardening Android**: penyimpanan token menggunakan `AndroidKeyStore` **AES-256-GCM** melalui `MethodChannel("id.oceanicsails.security/keystore")`, HTTP cleartext diblokir (`network_security_config.xml` + `usesCleartextTraffic="false"`), backup nonaktif (`allowBackup="false"`), izin minimal (`INTERNET`), serta R8 shrinking & `--obfuscate`.

### Menjalankan, Build, & Pasang di HP Android

```bash
cd mobile_app
flutter pub get
flutter analyze
flutter test

# Build release APK ter-obfuscate (arm64)
flutter build apk --release --target-platform android-arm64 --obfuscate --split-debug-info=build/symbols

# Pasang ke HP Android yang terhubung USB
adb install -r build/app/outputs/flutter-apk/app-release.apk
```

Akun seed demo mobile: Nahkoda **`555-001`** (`Budi Santoso`, `KM Samudra Jaya`) dan Kru **`333-001`** (`Agus Setiawan`, `KM Samudra Jaya`) dengan PIN awal **`123456`** (disarankan segera diganti lewat `/ganti-kata-sandi`).

> **Catatan produksi:** Endpoint `/api/mobile/*` harus ikut di-deploy ke server produksi Vercel (`oceanic-sails-dashboard.vercel.app`) agar HP bisa melakukan sinkronisasi langsung. Sebelum distribusi Play Store, gunakan *release keystore* khusus (build sideload lokal masih memakai *debug signing key*) dan pertimbangkan rate limiter terdistribusi (mis. Upstash Redis / Vercel WAF).

---

## Video Demo

### Aplikasi Mobile Flutter (Nahkoda & Kru)

[![Tonton Video Demo Oceanic Sails Mobile Full Tour](https://drive.google.com/thumbnail?id=18wd9NMvk5TXNtwy17rw-YKOhhtTgYHpf&sz=w1200)](https://drive.google.com/file/d/18wd9NMvk5TXNtwy17rw-YKOhhtTgYHpf/view?usp=drivesdk)

Klik gambar di atas atau tautan berikut untuk menonton tur lengkap aplikasi mobile: [oceanic-sails-mobile-full-tour.mp4 (Google Drive)](https://drive.google.com/file/d/18wd9NMvk5TXNtwy17rw-YKOhhtTgYHpf/view?usp=drivesdk)

### Admin Web Dashboard

[![Tonton Video Demo Oceanic Sails Full Tour](https://drive.google.com/thumbnail?id=1Fxy8gP6lF7r7cjlY0Nla97EkgMTuOQUX&sz=w1200)](https://drive.google.com/file/d/1Fxy8gP6lF7r7cjlY0Nla97EkgMTuOQUX/view?usp=drivesdk)

Klik gambar di atas atau tautan berikut untuk menonton tur lengkap aplikasi web dashboard: [oceanic-sails-full-tour.mp4 (Google Drive)](https://drive.google.com/file/d/1Fxy8gP6lF7r7cjlY0Nla97EkgMTuOQUX/view?usp=drivesdk)

---

## Struktur Direktori Ringkas

```text
.
├── docs/                      # Dokumentasi teknis modular lengkap
├── dokumentasi.md             # Dokumentasi ringkas proyek
├── database/
│   └── oceanic_sails_admin.sql    # Skema kanonik 24 tabel + seed awal
├── scripts/
│   └── init-db.mjs            # Script setup & migrasi database otomatis
├── mobile_app/                # Aplikasi Flutter Mobile (Nahkoda & Kru, 38 rute, hardened Android)
├── public/ui/                 # Aset logo, wordmark, batik, radar, & ikon asli
└── src/
    ├── proxy.ts               # Guard sesi halaman/API + CSRF Origin guard
    ├── app/                   # Halaman App Router & API Route Handlers (/api/*, termasuk /api/mobile/*)
    ├── components/            # Komponen UI bersama, peta/ilustrasi SVG, & store klien tersinkron API
    └── lib/                   # db.ts, auth.ts, mobile-auth.ts, security.ts, csv.ts, module-client.ts, tipe akun
```

---

## Tutorial Memasang Lengkap (Dari Nol sampai Jalan)

Panduan ini dibuat agar setiap anggota tim bisa memasang dan menjalankan **Oceanic Sails Admin Web Dashboard** di perangkat lokal dengan lancar (Windows / macOS / Linux).

### 0. Prasyarat & Cek Versi

Pastikan 3 perangkat lunak berikut sudah terpasang di perangkat Anda:

1. **Git** - untuk mengunduh repository dari GitHub ([git-scm.com](https://git-scm.com/downloads)).
2. **Node.js versi `20+` (disarankan LTS)** - termasuk `npm` ([nodejs.org](https://nodejs.org)).
3. **MySQL `8.x` (disarankan lewat Laragon)** - untuk database lokal ([laragon.org](https://laragon.org/download)).
   *(Alternatif: XAMPP/MariaDB atau MySQL Server standalone selama aktif di port `3306`.)*

Cek di terminal (PowerShell / Command Prompt / Terminal):

```bash
git --version
node -v
npm -v
```

Pastikan `node -v` menampilkan **`v20.x.x`** atau lebih baru.

> **Catatan Windows PowerShell:** Jika muncul error `cannot be loaded because running scripts is disabled on this system`, jalankan setiap perintah `npm` dengan awalan `cmd /c`, misalnya:
> ```powershell
> cmd /c "npm install"
> ```

---

### Langkah 1 - Clone Repository dari GitHub

Buka terminal di folder tempat Anda menyimpan proyek (misalnya `C:\projects` atau `~/projects`), lalu jalankan:

```bash
git clone https://github.com/senji830/oceanic-sails-admin.git
cd oceanic-sails-admin
```

*(Pastikan sekarang terminal berada di dalam folder `oceanic-sails-admin` yang berisi file `package.json`.)*

---

### Langkah 2 - Pasang Dependensi (`node_modules`)

Jalankan perintah berikut untuk mengunduh seluruh paket yang dibutuhkan proyek (Next.js, React, Tailwind CSS, `mysql2`, TypeScript, ESLint):

```bash
npm install
```

Di Windows PowerShell bila terblokir execution policy:

```powershell
cmd /c "npm install"
```

Tunggu hingga selesai tanpa error.

---

### Langkah 3 - Siapkan File Konfigurasi Environment (`.env.local`)

Salin file template `.env.example` menjadi `.env.local`:

- **Git Bash / macOS / Linux:**
  ```bash
  cp .env.example .env.local
  ```
- **Windows Command Prompt (`cmd`):**
  ```cmd
  copy .env.example .env.local
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env.local
  ```

Buka `.env.local` dan sesuaikan dengan konfigurasi MySQL di perangkat Anda. Nilai bawaan untuk **Laragon** adalah:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=oceanic_sails_admin
```

Penjelasan variabel:

| Variabel | Default Laragon | Keterangan |
| --- | --- | --- |
| `DB_HOST` | `127.0.0.1` | Alamat server MySQL lokal (gunakan `127.0.0.1`, bukan `localhost`) |
| `DB_PORT` | `3306` | Port MySQL (ubah jika Laragon/MySQL memakai port lain) |
| `DB_USER` | `root` | Username MySQL |
| `DB_PASSWORD` | *(kosong)* | Password MySQL (isi jika MySQL Anda diberi password) |
| `DB_NAME` | `oceanic_sails_admin` | Nama database yang akan dibuat/dipakai |

> **Penting:** Jangan pernah commit file `.env.local` ke GitHub (sudah otomatis diabaikan oleh `.gitignore`).

---

### Langkah 4 - Nyalakan Layanan MySQL di Laragon

1. Buka aplikasi **Laragon**.
2. Klik tombol **Start All** (atau klik **Menu -> MySQL -> Start**).
3. Pastikan indikator **MySQL** menyala hijau dan berjalan di port **`3306`**.

*(Jika memakai MySQL Server / XAMPP di luar Laragon, pastikan service MySQL sudah berstatus **Running**.)*

---

### Langkah 5 - Inisialisasi Database (Pilih Salah Satu Cara)

#### Opsi A - Otomatis via Script (Direkomendasikan)

Jalankan perintah berikut di terminal (dalam folder proyek):

```bash
npm run db:setup
```

*(PowerShell terblokir: `cmd /c "npm run db:setup"`)*

Script `scripts/init-db.mjs` akan otomatis:
- Membuat database `oceanic_sails_admin` jika belum ada.
- Memperbarui struktur tabel `admins` (`role` ENUM 4 peran + kolom `email`) pada database lama sebelum migrasi.
- Membuat seluruh **24 tabel** dari `database/oceanic_sails_admin.sql`.
- Memastikan seluruh kolom profil lengkap pada `crew_accounts` tersedia.
- Mengisi data awal (seed), termasuk 5 akun admin/operator default.

#### Opsi B - Impor Manual lewat HeidiSQL / phpMyAdmin

1. Dari Laragon, klik tombol **Database** (membuka HeidiSQL) atau buka phpMyAdmin di browser (`http://localhost/phpmyadmin`).
2. Buat database baru bernama **`oceanic_sails_admin`** dengan collation `utf8mb4_unicode_ci`.
3. Pilih database tersebut, lalu jalankan/impor file **`database/oceanic_sails_admin.sql`** *(skema kanonik lengkap 24 tabel + seed awal)*.
4. Pastikan ke-24 tabel muncul (12 tabel inti + `crew_sessions` + 11 tabel modul: `app_settings`, `master_vessels`, `master_buoys`, `fuel_requests`, `fuel_reimburse_recap`, `permit_records`, `catch_report_records`, `voyage_schedules`, `sos_incidents`, `capital_expenses`, `module_state_store`).

---

### Langkah 6 - Jalankan Aplikasi (Mode Pengembangan)

Jalankan server pengembangan Next.js:

```bash
npm run dev
```

*(PowerShell terblokir: `cmd /c "npm run dev"`)*

Setelah terminal menampilkan `Ready` di `http://localhost:3000`:

1. **Cek koneksi database** terlebih dahulu dengan membuka:
   `http://localhost:3000/api/health`
   Respons yang benar berbentuk JSON: `{"ok":true,...}` (beserta versi MySQL).
2. **Buka aplikasi** di browser:
   `http://localhost:3000`
3. **Login** menggunakan salah satu akun admin default pada bagian di bawah.
4. Setelah login berhasil, Anda akan diarahkan otomatis ke **`/dashboard`**.

> Untuk menghentikan server pengembangan, tekan **`Ctrl + C`** di terminal.

---

### Langkah 7 - Build & Jalankan Mode Produksi (Opsional)

Untuk menguji hasil build produksi atau menjalankan aplikasi secara optimal:

```bash
npm run lint
npm run build
npm run start
```

*(PowerShell terblokir: `cmd /c "npm run lint && npm run build"`)*

---

### Checklist Verifikasi Cepat

- [ ] `npm install` selesai tanpa error
- [ ] File `.env.local` sudah ada dan sesuai konfigurasi MySQL lokal
- [ ] Layanan MySQL di Laragon aktif di port `3306`
- [ ] Database `oceanic_sails_admin` berisi **24 tabel**
- [ ] `http://localhost:3000/api/health` mengembalikan `{"ok":true,...}`
- [ ] Bisa login ke `http://localhost:3000/login` dengan `ADM-001` / `admin123` dan masuk ke `/dashboard`

---

## Daftar Perintah (`npm scripts`)

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js (Turbopack) di `http://localhost:3000` |
| `npm run build` | Memeriksa TypeScript & membuat build produksi optimal |
| `npm run start` | Menjalankan server produksi (setelah `npm run build`) |
| `npm run lint` | Menjalankan pemeriksaan ESLint di seluruh kode |
| `npm run db:setup` | Membuat database, 24 tabel, migrasi kolom, dan seed data awal otomatis |

---

## Akun Login Admin & Operator Default

| ID Admin | Kata Sandi | Peran |
| --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin |
| `admin` | `admin123` | Admin Pelabuhan |
| `ADM-01` | `admin123` | Super Admin |
| `OPR-02` | `admin123` | Operator Dermaga |
| `OPR-03` | `admin123` | Petugas TPI & Keuangan |

> Seluruh 5 akun di atas aktif tersimpan di tabel `admins` dengan password ter-hash (`crypto.scryptSync` + salt) dan terhubung langsung dengan daftar operator pada halaman `/pengaturan`.

---

## Alur Kerja Tim (Git)

1. Sebelum mulai mengerjakan perubahan, selalu tarik update terbaru:
   ```bash
   git pull origin main
   ```
2. Jika ada perubahan dependensi (`package.json`), jalankan `npm install`.
3. Pastikan lolos pemeriksaan lint dan build sebelum commit & push:
   ```bash
   npm run lint
   npm run build
   ```
   *(Di Windows PowerShell jika terblokir execution policy, jalankan lewat `cmd /c "npm run lint && npm run build"`).*
4. Jangan pernah commit file `.env.local` (sudah diabaikan oleh `.gitignore`).
5. Setiap perubahan kode wajib memperbarui dokumen terkait di `docs/`.

---

## Pemecahan Masalah Umum

| Gejala / Error | Penyebab Umum | Solusi |
| --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL belum berjalan atau beda port | Buka **Laragon -> Start All**, pastikan port MySQL sama dengan `DB_PORT` di `.env.local` |
| Pesan login `Tidak dapat terhubung` | Server Next.js gagal terhubung ke MySQL | Cek layanan MySQL Laragon & akses `http://localhost:3000/api/health` |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` atau `DB_PASSWORD` tidak cocok | Cocokkan username/password MySQL di `.env.local` lalu restart `npm run dev` |
| `running scripts is disabled` di PowerShell | Execution Policy Windows memblokir `npm.ps1` | Gunakan `cmd /c "npm run dev"`, `cmd /c "npm run db:setup"`, atau `cmd /c "npm install"` |
| Port `3000` sudah dipakai aplikasi lain | Instance `next dev` lain masih aktif | Tutup terminal sebelumnya atau jalankan `npx next dev -p 3001` |
| Port `3306` bentrok | Ada MySQL/MariaDB lain (mis. XAMPP) | Hentikan salah satu service, atau ubah port MySQL & `DB_PORT` di `.env.local` |
| Tabel belum muncul di HeidiSQL / phpMyAdmin | Database belum diinisialisasi | Jalankan ulang `npm run db:setup` atau impor `database/oceanic_sails_admin.sql` |
| Error aneh setelah `git pull` | Dependensi baru belum terpasang | Jalankan `npm install` lalu restart `npm run dev` |
| Perubahan `.env.local` tidak terbaca | Server dev belum di-restart | Hentikan server (`Ctrl + C`) lalu jalankan ulang `npm run dev` |

---

## Dokumentasi Lengkap

- **Dokumentasi teknis modular (arsitektur, tech stack, skema database, API, alur fitur):** [docs/README.md](./docs/README.md)
- **Dokumentasi ringkas:** [dokumentasi.md](./dokumentasi.md)


## ini adalah demo
yap ini adalah demo web dashboard alias proyek untuk keperluan tugas!
data yang digunakan saat ini adalah dummy karena host dan kru belum memungkinkan untuk mendapatkan data asli untuk keperluan hal besar.
tentu saja semua data itu Dummy!!!
