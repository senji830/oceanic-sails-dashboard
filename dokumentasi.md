# Dokumentasi Proyek - Oceanic Sails (Admin Web Dashboard)

**Oceanic Sails Admin Web Dashboard** adalah aplikasi web administrasi pelabuhan perikanan berbasis **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **MySQL 8.4 (Laragon)**. Aplikasi ini digunakan oleh Admin Pelabuhan untuk memantau armada kapal, sinyal darurat SOS, mercusuar apung, izin berlayar, laporan tangkapan, verifikasi BBM, serta mengelola akun Nahkoda dan Kru secara penuh.

---

## 1. Teknologi yang Digunakan

| Komponen | Teknologi / Versi |
| --- | --- |
| Framework | Next.js `16.4.6` (App Router, Turbopack, `cacheComponents: true`) |
| UI Library | React `19.3.0`, TypeScript `5` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) |
| Database | MySQL `8.4.3` (Laragon) |
| Driver Database | `mysql2` (`mysql2/promise` connection pool) |
| Autentikasi | Admin: `crypto.scryptSync` + `admin_sessions` + cookie `httpOnly` (`os_session`); Mobile Awak: Bearer token `SHA-256` di `crew_sessions` (`/api/mobile/*`) |
| Aplikasi Mobile | Flutter `3.47.5` / Dart `3.13.4` (`mobile_app/`, 38 rute, `AndroidKeyStore` AES-256-GCM, R8 + `--obfuscate`) |

---

## 2. Prasyarat & Cara Menjalankan

### Prasyarat
- **Node.js** versi 20 atau lebih baru
- **Laragon** dengan layanan **MySQL** aktif pada port default `3306`

### Langkah Instalasi
1. **Pasang dependensi proyek:**
   ```bash
   npm install
   ```
2. **Siapkan konfigurasi lingkungan:**
   Salin `.env.example` menjadi `.env.local` (sudah tersedia untuk pengaturan default Laragon):
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=oceanic_sails_admin
   ```
3. **Nyalakan MySQL di Laragon:**
   Buka aplikasi **Laragon**, lalu klik **Start All** agar layanan MySQL berjalan di `127.0.0.1:3306`.
4. **Inisialisasi dan isi data awal database:**
   ```bash
   npm run db:setup
   ```
   Perintah ini menjalankan `scripts/init-db.mjs` untuk membuat database `oceanic_sails_admin`, seluruh **24 tabel** (termasuk `crew_sessions`), migrasi kolom profil lengkap, upgrade tabel `admins` (4 peran + email), dan data seed awal (5 akun admin/operator). Anda juga dapat mengimpor file `database/oceanic_sails_admin.sql` secara manual melalui HeidiSQL atau phpMyAdmin di Laragon.
5. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka browser di `http://localhost:3000`.

### Perintah Lainnya
- **Linting:** `npm run lint`
- **Build Produksi:** `npm run build`
- **Jalankan Build Produksi:** `npm run start`
- **Catatan Windows PowerShell:** Jika execution policy Windows memblokir `npm.ps1`, bungkus perintah dengan `cmd /c`, misalnya:
  ```powershell
  cmd /c "npm run lint && npm run build"
  ```

---

## 3. Akun Login Admin Default

Kata sandi admin disimpan dalam bentuk hash `scrypt` bergaram (*salted hash*) di tabel `admins`.

| ID Admin | Kata Sandi | Peran | Inisial |
| --- | --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin | `SA` |
| `admin` | `admin123` | Admin Pelabuhan | `AP` |
| `ADM-01` | `admin123` | Super Admin | `AU` |
| `OPR-02` | `admin123` | Operator Dermaga | `RP` |
| `OPR-03` | `admin123` | Petugas TPI & Keuangan | `NK` |

---

## 4. Struktur Proyek

```text
.
├── database/
│   └── oceanic_sails_admin.sql      # Skema SQL lengkap (24 tabel) & data seed awal
├── scripts/
│   └── init-db.mjs                  # Script Node untuk inisialisasi & migrasi DB Laragon
├── mobile_app/                      # Aplikasi Mobile Flutter Oceanic Sails (38 rute, hardened Android)
├── public/ui/                       # Aset logo, wordmark, batik, radar, dan ikon asli
├── src/
│   ├── app/
│   │   ├── globals.css              # Konfigurasi Tailwind v4 & sistem animasi/transisi UI (motion utilities)
│   │   ├── layout.tsx               # Root layout & metadata aplikasi
│   │   ├── template.tsx             # Transisi perpindahan rute antar halaman
│   │   ├── page.tsx                 # Halaman awal (Login)
│   │   ├── login/page.tsx           # Route Login Admin
│   │   ├── dashboard/page.tsx       # Dashboard Pemantauan Pelabuhan
│   │   ├── radar-kapal/page.tsx     # Monitoring Radar Kapal (mode normal & layar penuh)
│   │   ├── live-maps/page.tsx       # Monitoring Live Maps (Semua, Berlayar, Peringatan, Di Pelabuhan & Layar Penuh)
│   │   ├── sos-insiden/
│   │   │   ├── page.tsx             # Monitoring SOS dan Insiden (4 tab + ekspor CSV + timer live)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail Insiden (stepper penanganan, aksi cepat, log live, penutupan)
│   │   │       └── kirim-bantuan/page.tsx # Kirim Bantuan (Peta Bantuan animasi rute & pemilihan penerima)
│   │   ├── manage-pelayaran/
│   │   │   ├── page.tsx             # Manajemen Pelayaran (Tabel, Kalender 14 Hari, Per Kapal + Ekspor CSV)
│   │   │   ├── buat/page.tsx        # Buat Jadwal Baru (Kapal, Peta Rute, Personel, Perbekalan + Ringkasan)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail Jadwal (konfirmasi kru, kesiapan berlayar, modal & hasil)
│   │   │       └── kirim/page.tsx   # Kirim Penugasan (pratinjau email Nahkoda/Kru + modal surat lengkap)
│   │   ├── izin-berlayar/
│   │   │   ├── page.tsx             # Izin Berlayar (KPI, Perlu Diputuskan, Riwayat Pengajuan + Ekspor CSV)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Tinjau Pengajuan Izin (Ringkasan, 6 Syarat, Awak, Rute, Keputusan)
│   │   │       └── disetujui/page.tsx # Izin Disetujui (QR Laik Laut & pratinjau Aplikasi Nahkoda)
│   │   ├── laporan-tangkapan/
│   │   │   ├── page.tsx             # Laporan Tangkapan (KPI, Komposisi Bulan Ini, Daftar Laporan + Ekspor CSV)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail & Verifikasi Laporan (Ringkasan, Tangki AI Scan, Rekap Jenis Ikan)
│   │   │       └── perhitungan/page.tsx # Perhitungan Pajak & Retribusi (input Harga Jual Final & Finalkan)
│   │   ├── modal-operasional/
│   │   │   └── page.tsx             # Modal Operasional (7 tab: Ringkasan, Kapal, Gaji, BBM, Perawatan, Pelayaran, Pajak)
│   │   ├── laporan-keuangan/
│   │   │   └── page.tsx             # Laporan & Statistik (4 tab: Tangkapan, Keuangan, Pelayaran, Insiden)
│   │   ├── isi-bbm/
│   │   │   ├── page.tsx             # Isi BBM (5 tab: Semua, Menunggu, Disetujui, Klarifikasi, Reimburse)
│   │   │   └── [id]/page.tsx        # Detail Tinjau Pengajuan BBM (koordinat, 3 berkas bukti, verifikasi)
│   │   ├── data-kapal/
│   │   │   ├── page.tsx             # Data Kapal (KPI, filter, mode Kartu & Tabel + Ekspor CSV)
│   │   │   ├── tambah/page.tsx      # Tambah Kapal Baru (7 bagian + unggah foto + pratinjau kartu & kelengkapan)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail Kapal (6 tab: Ringkasan, Spesifikasi, Dokumen, Pelacak, Riwayat, Awak)
│   │   │       └── edit/page.tsx    # Edit Kapal (7 bagian + Informasi Kapal & Nonaktifkan Kapal)
│   │   ├── mercusuar-apung/
│   │   │   ├── page.tsx             # Mercusuar Apung (KPI, Peta Mercusuar, Status Jaringan, 6 Kartu Unit)
│   │   │   ├── tambah/page.tsx      # Tambah Mercusuar Baru (5 bagian + pemilih titik peta & pratinjau)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail Mercusuar (5 tab + chart sinyal 24 jam & Jadwalkan Inspeksi)
│   │   │       └── edit/page.tsx    # Edit Mercusuar (5 bagian + Informasi Unit & Nonaktifkan Mercusuar)
│   │   ├── manajemen-akun/
│   │   │   ├── page.tsx             # Daftar Akun Nahkoda & Kru + Filter + Ekspor CSV
│   │   │   ├── tambah/page.tsx      # Tambah Akun Baru (Form lengkap + OCR KTP)
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Detail Akun (5 tab: Ringkasan, Data Diri, Dokumen, Pelayaran, Log)
│   │   │       ├── edit/page.tsx    # Edit Akun (Profil, Dokumen, Akses & Keamanan)
│   │   │       └── berhasil/page.tsx# Konfirmasi Akun Berhasil Dibuat + Pratinjau & Kirim Email
│   │   ├── pengaturan/
│   │   │   ├── page.tsx             # Pengaturan Sistem (4 tab: Akses, Pelabuhan, Aturan, Notifikasi)
│   │   │   ├── perangkat/page.tsx   # Konfigurasi Mercusuar Apung & AI Fish Scanner
│   │   │   ├── satelit/page.tsx     # Konfigurasi Satelit Wilayah (ID-OS-01)
│   │   │   └── cuaca/page.tsx       # Konfigurasi API Cuaca Maritim (BMKG)
│   │   └── api/
│   │       ├── health/route.ts      # Cek koneksi & versi MySQL Laragon
│   │       ├── auth/
│   │       │   ├── login/route.ts   # Verifikasi login & buat sesi cookie httpOnly
│   │       │   ├── logout/route.ts  # Hapus sesi dari database & bersihkan cookie
│   │       │   └── me/route.ts      # Profil admin yang sedang login
│   │       ├── accounts/
│   │       │   ├── route.ts         # GET daftar akun + nextCodes, POST buat akun baru
│   │       │   └── [id]/route.ts    # GET detail lengkap, PATCH edit/reset/email/status, DELETE
│   │       ├── mobile/
│   │       │   ├── auth/            # login, logout, change-password (Bearer token SHA-256)
│   │       │   └── sync/route.ts    # GET/POST sinkronisasi kapal terisolasi RBAC awak
│   │       └── dashboard/route.ts   # GET data dashboard & PATCH verifikasi izin/tangkapan/BBM
│   ├── components/
│   │   ├── admin-shell.tsx          # Layout sidebar kiri (208px), topbar (52px), dan tombol Keluar
│   │   ├── brand-assets.tsx         # Komponen OceanicEmblem & OceanicWordmark
│   │   ├── login-screen.tsx         # Tampilan Login proporsional 1920x1200
│   │   ├── account-form.tsx         # Form bersama untuk Tambah Akun Baru & Edit Akun
│   │   ├── live-maps-canvas.tsx     # Renderer peta maritim SVG interaktif (overview, mini, dock, fullscreen)
│   │   ├── live-maps-data.ts        # Dataset koordinat kapal, rute, mercusuar, dermaga, & peringatan Live Maps
│   │   ├── sos-data.ts              # Dataset 9 insiden SOS, log kejadian, & daftar bantuan terdekat
│   │   ├── sos-dispatch-map.tsx     # Peta Bantuan SVG interaktif dengan animasi rute penyelamatan
│   │   ├── schedule-data.ts         # Dataset 10 jadwal pelayaran, kalender 14 hari, personel, & perbekalan
│   │   ├── schedule-route-map.tsx   # Peta Rute Tangkap SVG & ilustrasi kapal nelayan (TrawlerBoatSvg)
│   │   └── permit-data.ts           # Dataset pengajuan Izin Berlayar, 6 syarat, awak, & kode QR Laik Laut
│   │   ├── settings-data.ts         # Store sesi klien Pengaturan Sistem & sub-konfigurasi integrasi
│   │   ├── settings-ui.tsx          # Komponen SettingsToggle, SettingsSubpageBar, SettingsToast
│   │   ├── fuel-data.ts             # Store sesi klien Isi BBM, SPBN, tangki armada, & rekap reimburse
│   │   ├── fuel-spbn-map.tsx        # Peta skematik Pelabuhan Cilacap & SPBN terdekat SVG
│   │   └── fuel-ui.tsx              # Kartu bukti Nota/Flowmeter/Foto, stepper reimburse, badge, toast
│   └── lib/
│       ├── db.ts                    # Pool koneksi mysql2/promise + helper query & log aktivitas
│       ├── auth.ts                  # Hash/verifikasi scrypt & manajemen sesi admin
│       ├── mobile-auth.ts           # Sesi Bearer SHA-256, rate limit, & guard RBAC awak mobile
│       ├── security.ts              # Validasi input server, anti-prototype-pollution, anti-XSS/SSRF
│       ├── csv.ts                   # Pembangun CSV aman (anti CSV Formula Injection)
│       ├── module-client.ts         # Helper klien untuk /api/modules/[module]
│       └── account-types.ts         # Tipe data akun, generator kata sandi, & perhitungan kelengkapan data
├── .env.example                     # Template konfigurasi koneksi MySQL
├── .env.local                       # Konfigurasi lokal aktif (tidak di-commit ke Git)
└── dokumentasi.md                   # Dokumentasi proyek ini
```

---

## 5. Daftar Halaman & Fitur Utama

### 1. Login (`/`, `/login`)
- Autentikasi menggunakan **ID Admin** dan **Kata Sandi** yang diverifikasi ke tabel `admins` di MySQL Laragon.
- Opsi **Ingat saya** (memperpanjang masa berlaku sesi hingga 30 hari) dan informasi **Lupa kata sandi?**.
- Tombol tampilkan/sembunyikan kata sandi.

### 2. Dashboard (`/dashboard`)
- **Perlu Perhatian Segera:** Kartu peringatan darurat **SOS Aktif** (`45%`) dan kartu **Prakiraan Cuaca & Tinggi Gelombang** (`55%`).
- **4 Kartu KPI Sparkline:** Kapal Berlayar, Menunggu Izin, Laporan Masuk, dan Mercusuar Apung.
- **Mercusuar Apung:** Status 5 unit mercusuar (`MA-01` sampai `MA-05`) lengkap dengan indikator kekuatan sinyal dari MySQL.
- **Pemantauan Harian:** Panel **Radar Kapal** interaktif dan **Live Maps** dengan toggle layer (Kapal, Rute, Zona, Cuaca) serta daftar kapal berlayar.
- **Pelayaran dan Laporan:** Tabel **Izin Berlayar Menunggu**, **Laporan Tangkapan Masuk**, dan **Isi BBM di Pelabuhan Lain** yang dapat diverifikasi langsung ke database.
- **Statistik dan Keuangan:** Grafik **Statistik Tangkapan** (7 hari / 30 hari / 3 bulan) dan **Ringkasan Keuangan** (Bulanan / 3 Bulan / Tahunan).
- **Aktivitas Terkini:** Tabel **Log Aktivitas** (`64%`) dari database dan panel **Pengguna Aktif** (`36%`).

### 3. Manajemen Akun (`/manajemen-akun`)
- 4 kartu ringkasan KPI dinamis: **Total Akun**, **Nahkoda**, **Kru**, dan **Belum Ganti Kata Sandi**.
- Pencarian real-time (nama, ID akun, atau kapal), filter dropdown (Peran, Kapal, Status), dan tab cepat (`Semua`, `Nahkoda`, `Kru`, `Nonaktif`).
- Tabel akun dengan pagination (8 baris per halaman), ekspor ke CSV (`Ekspor`), serta aksi cepat per baris: **Lihat Detail**, **Edit**, **Reset Kata Sandi**, dan **Aktifkan/Nonaktifkan**.

### 4. Tambah Akun Baru (`/manajemen-akun/tambah`)
- **Peran dan Akun:** Pilihan kartu radio Nahkoda/Kru dengan pembuatan ID akun otomatis (`555-XXX` untuk Nahkoda, `333-XXX` untuk Kru) dan pilihan jabatan.
- **Data KTP:** Pratinjau pemindaian OCR KTP, unggah foto KTP, tombol **Pindai Ulang**, dan 9 kolom identitas KTP dengan indikator terverifikasi.
- **Kontak & Kontak Darurat:** Nomor telepon, email, serta nama, hubungan, dan telepon kontak darurat.
- **Penugasan Kapal:** Pemilihan kapal, tanggal bergabung, dan status kerja.
- **Dokumen dan Sertifikat:** Kelola dokumen wajib (Buku Pelaut, Sertifikat Keahlian, BPJS Ketenagakerjaan) dan opsional (Kartu Keluarga, NPWP) serta tombol **+ Tambah Sertifikat**.
- **Keamanan Login:** Generator **Kata Sandi Awal** (`Buat Ulang`, `Salin`) dan pengaturan aktivasi akun.
- **Panel Samping Kanan:** Unggah **Foto Diri**, **Pratinjau Akun** (kartu identitas biru gradasi), progres **Kelengkapan Data** otomatis, dan panduan **Setelah Disimpan**.

### 5. Akun Berhasil Dibuat (`/manajemen-akun/[id]/berhasil`)
- Banner konfirmasi dengan pintasan **Lihat Akun** dan **Tambah Akun Lain**.
- **Ringkasan Akun** lengkap dengan tombol lihat/salin kata sandi awal dan **Status Pengiriman** 5 tahap.
- Panel **Kirim ke Email** dengan pratinjau isi email berlogo Oceanic Sails, tombol **Cetak Slip** (`window.print()`), **Kirim Nanti**, dan **Kirim Email** (menyimpan status pengiriman ke MySQL).

### 6. Detail Akun (`/manajemen-akun/[id]`)
- Header profil lengkap dengan inisial, badge peran/status, info kapal/kontak/email, 3 kartu metrik (**Pelayaran selesai**, **Login terakhir**, **Kelengkapan data**), serta tombol aksi cepat (`Reset Kata Sandi`, `Kirim Ulang Email`, `Nonaktifkan`, `Edit Akun`).
- 5 tab terstruktur: **Ringkasan**, **Data Diri**, **Dokumen**, **Riwayat Pelayaran**, dan **Log Aktivitas**.

### 7. Edit Akun (`/manajemen-akun/[id]/edit`)
- Memuat seluruh data profil dan dokumen dari MySQL untuk diubah.
- Dilengkapi bagian **Akses dan Keamanan** (`Reset Kata Sandi`, `Kirim Ulang Email`, toggle aktif), kartu **Informasi Akun**, dan kartu **Nonaktifkan Akun**.

### 8. Monitoring Radar Kapal (`/radar-kapal`)
- **Mode Normal:** Kanvas radar maritim interaktif dengan sapuan radar berputar, filter layer (*Kapal*, *Mercusuar*, *SOS*, *Jejak*), pilihan jangkauan (`10 km` sampai `100 km`), tombol kompas & layar penuh (`[ ]`), kartu peringatan **SOS Aktif** (`KM Samudra Jaya`) dengan 4 tahap penanganan, daftar **Kontak Terdeteksi** (`Semua`, `Kapal`, `Mercusuar`), tabel **Kapal Terpantau**, **Status Mercusuar Apung**, serta **Riwayat Kejadian Radar**.
- **Mode Layar Penuh:** Tampilan radar penuh satu layar dengan HUD mengambang, kontrol zoom vertikal kiri, kartu SOS & kontak kanan, serta dukungan tombol `Escape` dan browser Fullscreen API.

### 9. Monitoring Live Maps (`/live-maps`)
- **4 Tab Pemantauan:** **Semua (6)**, **Berlayar (4)**, **Peringatan (2)**, dan **Di Pelabuhan (2)** lengkap dengan 5 toggle layer (*Batas Wilayah*, *Zona Bahaya*, *Rute*, *Mercusuar (5/6)*, *Cuaca*).
- **Overview & Per Kapal:** Peta *Perairan Selatan Cilacap (WPPNRI 573)*, banner merah *Peringatan Zona Bahaya*, 4 KPI ringkasan, grid 2x2 *Per Kapal* (`KM Samudra Jaya`, `KM Bahari 07`, `KM Mutiara`, `KM Nusantara`), *Peta Peringatan* bernomor, serta *Pelabuhan Perikanan Cilacap* dengan checklist 6 syarat kesiapan berlayar.
- **Mode Layar Penuh Per Kapal:** Switcher 4 kapal di HUD atas, kartu telemetri kaca gelap di kanan (*Posisi Sekarang*, 6 metrik, *Cuaca di Lokasi*, *Riwayat Posisi*), dan bar **Putar ulang jejak** (`1x`/`2x`/`4x`, Play/Pause, dan slider timeline interaktif).

### 10. Monitoring SOS dan Insiden (`/sos-insiden`)
- **Halaman Utama (`/sos-insiden`):** 4 tab (**Semua**, **Aktif**, **Dalam Penanganan**, **Selesai**), hero banner *SOS AKTIF* & *HILANG KONTAK* dengan timer berjalan real-time, 4 KPI, tabel *Riwayat Insiden* (filter jenis, periode, pencarian, paginasi, ekspor CSV), serta panel *Saran Tindakan* / *Yang Sedang Berjalan*.
- **Detail Insiden (`/sos-insiden/[id]`):** *Status Penanganan* 4 tahap interaktif dengan timer berjalan, 3 *Aksi Penanganan*, formulir *Catatan dan Penutupan*, daftar *Bantuan Terdekat*, mini-map *Posisi Kapal*, *Kapal dan Kondisi Lokasi*, *Cetak Laporan*, dan *Log Insiden* `Live` yang otomatis menambahkan entri saat aksi dijalankan.
- **Kirim Bantuan (`/sos-insiden/[id]/kirim-bantuan`):** *Peta Bantuan* interaktif dengan animasi garis rute putus-putus bergerak menuju lokasi SOS yang sinkron dengan pemilihan penerima (`KM Bahari 07`, `KM Mutiara`, `Tim SAR`, `Patroli Pelabuhan`), pesan otomatis yang dapat diubah, dan 3 toggle lampiran.

### 11. Sistem Animasi & Transisi UI
- **Pindah Halaman & Sidebar:** Topbar menampilkan garis progres rute (`.animate-route-bar`), konten `<main>` masuk halus (`.animate-page-enter`) dengan kemunculan blok bertahap (`.page-stagger`), menu sidebar aktif menampilkan animasi pill & indikator vertikal (`.animate-nav-pill`, `.animate-nav-indicator`), dan drawer mobile meluncur masuk dengan dukungan tombol `Escape`.
- **Tab, Kartu, & Overlay:** Perpindahan tab memakai `.animate-tab-switch`, grid kartu memakai `.stagger-grid` dan `.card-interactive`, toast & log baru memakai `.animate-slide-in-right`, overlay layar penuh memakai `.animate-modal-in`, dan seluruh animasi non-esensial menghormati `prefers-reduced-motion: reduce`.

---

## 6. Skema Database MySQL (`oceanic_sails_admin`)

| No | Nama Tabel | Fungsi Utama |
| --- | --- | --- |
| 1 | `admins` | Data akun admin pelabuhan & hash kata sandi `scrypt` |
| 2 | `admin_sessions` | Token sesi login admin yang aktif dan waktu kedaluwarsa |
| 3 | `crew_sessions` | Hash `SHA-256` token Bearer sesi mobile Nahkoda & Kru |
| 4 | `vessels` | Data master kapal, status pelayaran, dan koordinat radar |
| 5 | `crew_accounts` | Data lengkap akun Nahkoda & Kru (KTP, kontak darurat, penugasan, keamanan) |
| 6 | `account_documents` | Daftar dokumen & sertifikat per akun (nomor, masa berlaku, file, status) |
| 7 | `account_voyages` | Riwayat pelayaran per akun (tanggal berangkat, durasi, tangkapan, status) |
| 8 | `account_activity_logs` | Riwayat aktivitas khusus per akun (login, reset sandi, kirim email, dll.) |
| 9 | `buoys` | Data 5 unit Mercusuar Apung (`MA-01` sampai `MA-05`) dan kekuatan sinyal |
| 10 | `sailing_permits` | Antrean izin berlayar kapal yang menunggu peninjauan/persetujuan |
| 11 | `catch_reports` | Laporan tangkapan masuk dari kapal |
| 12 | `fuel_refills` | Catatan pengisian BBM di pelabuhan lain untuk diverifikasi |
| 13 | `activity_logs` | Log aktivitas global sistem dan tindakan admin di Dashboard |
| 14 | `app_settings` | Konfigurasi key-value JSON `/pengaturan` & 3 sub-halaman integrasi |
| 15 | `master_vessels` | Data lengkap Data Kapal (`payload_json` + indeks status) |
| 16 | `master_buoys` | Data lengkap Mercusuar Apung (`payload_json` + zona/status) |
| 17 | `fuel_requests` | Data lengkap pengajuan & verifikasi Isi BBM |
| 18 | `fuel_reimburse_recap` | Rekap reimburse BBM per kapal |
| 19 | `permit_records` | Rekam lengkap pengajuan Izin Berlayar |
| 20 | `catch_report_records` | Rekam lengkap Laporan Tangkapan & pajak/retribusi |
| 21 | `voyage_schedules` | Jadwal pelayaran lengkap (`/manage-pelayaran`) |
| 22 | `sos_incidents` | Rekam insiden SOS & penanganan (`/sos-insiden`) |
| 23 | `capital_expenses` | Catatan pengeluaran Modal Operasional (`/modal-operasional`) |
| 24 | `module_state_store` | State JSON lintas modul (`live-maps`, `analytics`) |

---

## 7. Referensi Endpoint API

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/health` | Mengecek status koneksi dan versi MySQL Laragon |
| `POST` | `/api/auth/login` | Memverifikasi `adminId` & `password`, membuat sesi di DB, dan mengatur cookie `os_session` |
| `POST` | `/api/auth/logout` | Menghapus sesi di `admin_sessions` dan mengosongkan cookie |
| `GET` | `/api/auth/me` | Mengembalikan data admin yang sedang login berdasarkan sesi |
| `GET` | `/api/accounts` | Mengambil seluruh daftar akun, daftar kapal, serta `nextCodes` (`Nahkoda` & `Kru`) |
| `POST` | `/api/accounts` | Menyimpan akun Nahkoda/Kru baru beserta dokumen awalnya ke MySQL |
| `GET` | `/api/accounts/[id]` | Mengambil profil lengkap akun (`crew_accounts` + dokumen + pelayaran + log aktivitas) |
| `PATCH` | `/api/accounts/[id]` | Mendukung aksi `edit`, `reset_password`, `send_email`, dan `toggle_status` |
| `DELETE` | `/api/accounts/[id]` | Menghapus akun beserta dokumen, pelayaran, dan log terkait |
| `GET` | `/api/dashboard` | Mengambil data mercusuar, kapal radar, izin berlayar, tangkapan, BBM, log, & statistik pengguna |
| `PATCH` | `/api/dashboard` | Memperbarui status `permit`, `catch`, atau `fuel` dan mencatat log aktivitas |
| `GET` / `PATCH` | `/api/settings` | Membaca & menyimpan konfigurasi sistem (`app_settings`) serta upsert operator (`admins`) |
| `GET` / `POST` / `DELETE` | `/api/modules/[module]` | Persistensi & auto-seed MySQL untuk `vessels`, `buoys`, `fuel`, `permits`, `catch-reports`, `schedules`, `sos`, `capital`, `live-maps`, `analytics` |
| `POST` | `/api/mobile/auth/login` | Login Nahkoda/Kru via `accountCode` + PIN (rate limit 5 gagal/15 mnt, hash token `SHA-256`) |
| `POST` | `/api/mobile/auth/logout` | Cabut sesi mobile berdasarkan Bearer token |
| `POST` | `/api/mobile/auth/change-password` | Ganti sandi/PIN awak (min. 8 karakter huruf+angka, cabut sesi lain) |
| `GET` / `POST` | `/api/mobile/sync` | Pull & push data operasional khusus kapal awak dengan RBAC terpisah |

---

## 8. Aplikasi Mobile Flutter (`mobile_app/`) & Sinkronisasi Awak

- **Rute & fitur**: 38 rute dual-role (**Nahkoda** `555-001` & **Kru** `333-001`, PIN seed `123456`), mencakup Beranda, Cuaca, Live Map, Pelayaran, Kesiapan 18 item, Status Izin & QR Laik Laut, Data Tangkapan 6 Tangki + AI Kru 5 langkah, Pengesahan PIN, Logistik & BBM, Modal Operasional, SOS tahan 3 detik (offline queue & PTT), Notifikasi, Profil, dan **Koneksi Admin** (`/koneksi-admin`).
- **Sinkronisasi tanpa akun admin**: tab default **ID Nahkoda / Kru** memakai `/api/mobile/*` dengan token Bearer yang hanya disimpan hash **`SHA-256`**-nya di `crew_sessions`. Status `permit_submit` & `catch_report_submit` dikunci server dan hanya diizinkan untuk peran **Nahkoda**.
- **Hardening Android**: `AndroidKeyStore` **AES-256-GCM** (`MainActivity.kt` + `secure_token_store.dart`), `network_security_config.xml` (HTTPS/TLS wajib), `allowBackup="false"`, izin minimal (`INTERNET`), R8 minify/shrink, serta `--obfuscate --split-debug-info=build/symbols`. Panduan lengkap tersedia di [`mobile_app/README.md`](./mobile_app/README.md).

---

## 9. Pemecahan Masalah (Troubleshooting)

- **Error `ECONNREFUSED 127.0.0.1:3306` saat login atau membuka API:**
  Pastikan aplikasi **Laragon** sudah dibuka dan tombol **Start All** (khususnya layanan MySQL) sudah aktif. Cek juga `http://localhost:3000/api/health`.
- **Tabel atau kolom baru belum muncul di HeidiSQL/phpMyAdmin:**
  Jalankan ulang `npm run db:setup` untuk memastikan seluruh 24 tabel dan kolom profil terbaru sudah termigrasi.
- **Error Execution Policy di PowerShell saat menjalankan `npm`:**
  Jalankan perintah lewat `cmd /c "npm run dev"` atau `cmd /c "npm run build"`.
