# 01 - Ringkasan Produk

## Identitas Aplikasi

| Item | Nilai |
| --- | --- |
| Nama | Oceanic Sails - Admin Web Dashboard |
| Package | `oceanic-sails-admin` (`package.json`) |
| Domain | Administrasi pelabuhan perikanan |
| Bahasa UI | Bahasa Indonesia |
| Basis operasi | Pelabuhan Perikanan Cilacap (data contoh: perairan selatan Cilacap, WPPNRI 573) |
| Target pengguna | Admin Pelabuhan dan Super Admin |

## Tujuan

Aplikasi ini membantu admin pelabuhan untuk:

1. Memantau armada kapal, mercusuar apung, dan sinyal darurat SOS.
2. Mengelola akun Nahkoda dan Kru pelayaran (data KTP, dokumen, penugasan kapal, kata sandi awal).
3. Meninjau izin berlayar, laporan tangkapan, dan verifikasi pengisian BBM.
4. Mengelola jadwal pelayaran, mengirim penugasan, dan memantau kesiapan kapal.
5. Melihat ringkasan aktivitas sistem serta pengguna aktif.

## Peran Pengguna

| Peran | Sumber | Akses saat ini |
| --- | --- | --- |
| `Super Admin` | Tabel `admins` | Login ke panel (`ADM-001`, `ADM-01`), akses semua halaman |
| `Admin Pelabuhan` | Tabel `admins` | Login ke panel (`admin`), akses semua halaman |
| `Operator Dermaga` | Tabel `admins` | Login ke panel (`OPR-02`), kelola operasional dermaga & panel |
| `Petugas TPI & Keuangan` | Tabel `admins` | Login ke panel (`OPR-03`), kelola TPI/keuangan & panel |
| `Nahkoda` / `Kru` | Tabel `crew_accounts` | Login mobile Flutter (`mobile_app/`) via ID Akun + PIN (`/api/mobile/auth/login`) dan sinkronisasi data terisolasi per kapal (`/api/mobile/sync`) |

> Catatan: pembedaan hak akses antar 4 peran di tabel `admins` belum diterapkan sebagai guard RBAC di level rute maupun API. Seluruh akun admin/operator saat ini dapat mengakses menu yang sama.

## Peta Fitur

| Area | Rute Utama | Status Data |
| --- | --- | --- |
| Login Admin | `/`, `/login` | MySQL (`admins`, `admin_sessions`, `activity_logs`) |
| Dashboard | `/dashboard` | MySQL via `/api/dashboard` + fallback lokal |
| Manajemen Akun | `/manajemen-akun`, `/tambah`, `/[id]`, `/[id]/edit`, `/[id]/berhasil` | MySQL penuh via `/api/accounts` |
| Radar Kapal | `/radar-kapal` | Data lokal + sinkronisasi mercusuar dari `/api/dashboard` |
| Live Maps | `/live-maps` | Tabel `module_state_store` + API `/api/modules/live-maps` (UI masih lokal `live-maps-data.ts`) |
| SOS dan Insiden | `/sos-insiden`, `/[id]`, `/[id]/kirim-bantuan` | Tabel `sos_incidents` + API `/api/modules/sos` (UI masih lokal `sos-data.ts`) |
| Manajemen Pelayaran | `/manage-pelayaran`, `/buat`, `/[id]`, `/[id]/kirim` | Tabel `voyage_schedules` + API `/api/modules/schedules` (UI masih lokal `schedule-data.ts`) |
| Izin Berlayar | `/izin-berlayar`, `/[id]`, `/[id]/disetujui`, `/[id]/ditolak` | MySQL penuh (`permit_records`) via `/api/modules/permits` |
| Laporan Tangkapan | `/laporan-tangkapan`, `/[id]`, `/[id]/perhitungan` | Tabel `catch_report_records` + API `/api/modules/catch-reports` (UI masih lokal `catch-report-data.ts`) |
| Isi BBM | `/isi-bbm`, `/[id]` | MySQL penuh (`fuel_requests`, `fuel_reimburse_recap`) via `/api/modules/fuel` |
| Modal Operasional | `/modal-operasional` (`?tab=kapal\|gaji\|bbm\|perawatan\|pelayaran\|pajak`) | MySQL penuh (`capital_expenses`) via `/api/modules/capital` |
| Laporan & Statistik | `/laporan-keuangan` (`?tab=tangkapan\|keuangan\|pelayaran\|insiden`) | Tabel `module_state_store` + API `/api/modules/analytics` (UI masih lokal `analytics-data.ts`) |
| Data Kapal | `/data-kapal`, `/tambah`, `/[id]`, `/[id]/edit` | MySQL penuh (`master_vessels`) via `/api/modules/vessels` (termasuk foto unggahan) |
| Mercusuar Apung | `/mercusuar-apung`, `/tambah`, `/[id]`, `/[id]/edit` | MySQL penuh (`master_buoys`) via `/api/modules/buoys` |
| Pengaturan Sistem | `/pengaturan`, `/perangkat`, `/satelit`, `/cuaca` | MySQL penuh (`app_settings`, `admins`) via `/api/settings` |
| Aplikasi Mobile (Flutter) | `mobile_app/` (38 rute: `/koneksi-admin`, `/ganti-kata-sandi`, dll.) | MySQL via `/api/mobile/auth/*` & `/api/mobile/sync` (token `SHA-256` di `crew_sessions`, RBAC & scoping kapal) |

## Status Implementasi

### Sudah terhidrasi & persisten penuh di MySQL

- Login, logout, sesi admin (`admins`, `admin_sessions`) untuk 5 akun aktif (`ADM-001`, `admin`, `ADM-01`, `OPR-02`, `OPR-03`).
- Manajemen Akun: daftar, tambah akun, detail profil lengkap, edit akun, ganti dokumen, reset kata sandi, aktif/nonaktif, catat pengiriman email, hapus akun (API).
- Dashboard: data mercusuar apung, kapal radar, antrean izin berlayar, laporan tangkapan, isi BBM, log aktivitas, statistik akun pengguna; verifikasi status izin/tangkapan/BBM lewat `PATCH /api/dashboard`.
- Radar Kapal: memperbarui status lokasi/aktif/sinyal mercusuar dari database (bila API berhasil).
- Data Kapal (`vessel-data.ts` -> `/api/modules/vessels`), Mercusuar Apung (`buoy-data.ts` -> `/api/modules/buoys`), Izin Berlayar (`permit-data.ts` -> `/api/modules/permits`), Isi BBM (`fuel-data.ts` -> `/api/modules/fuel`), Modal Operasional (`capital-data.ts` -> `/api/modules/capital`), dan Pengaturan Sistem (`settings-data.ts` -> `/api/settings` + sinkronisasi operator di `admins`).
- Log aktivitas global (`activity_logs`) dicatat pada setiap aksi tulis utama.

### API & tabel MySQL siap pakai (UI masih `useState` lokal)

- Live Maps, SOS dan Insiden, Manajemen Pelayaran, Laporan Tangkapan, dan Laporan & Statistik sudah memiliki tabel MySQL & endpoint `/api/modules/[module]` auto-seed, namun komponen halamannya belum memanggil `src/lib/module-client.ts` untuk hidrasi penuh saat halaman dimuat ulang.
- Pengiriman email pada menu akun hanya mencatat `email_sent_at` dan log; tidak ada integrasi SMTP/email provider.
- OCR KTP, unggah dokumen PDF/izin, dan cetak surat masih berupa simulasi UI; unggah foto diri akun (`URL.createObjectURL`) masih bersifat sementara di browser.
- Ekspor CSV dijalankan di browser dengan `Blob` dan unduhan langsung.

## Alur Bisnis Utama yang Tergambar di UI

1. **Login admin** -> Dashboard.
2. **Kelola akun kru/nahkoda**: daftar -> tambah (kode akun otomatis `555-XXX` untuk Nahkoda, `333-XXX` untuk Kru) -> halaman berhasil -> kirim email (simulasi) -> detail/edit.
3. **Monitoring**: Dashboard -> Radar Kapal / Live Maps -> detail SOS -> kirim bantuan.
4. **Pelayaran**: Manajemen Pelayaran -> buat jadwal (4 langkah) -> kirim penugasan -> detail jadwal.
5. **Perizinan**: Izin Berlayar -> tinjau pengajuan -> setujui -> halaman izin disetujui.
6. **Tangkapan**: Laporan Tangkapan -> detail/verifikasi -> perhitungan pajak dan retribusi.
7. **Keuangan**: Laporan Keuangan -> pilih trip selesai bongkar muat -> tinjau tangkapan AI dan kalkulasi pajak & bagi hasil -> sahkan tutup buku / unduh slip / ekspor PDF & CSV.
8. **Data master**:
   - Data Kapal -> tambah/edit (termasuk unggah foto kapal)/detail (6 tab) -> tautan ke pelayaran, akun, dan monitoring.
   - Mercusuar Apung -> peta & grid unit -> tambah/edit (pemilih titik peta)/detail (5 tab + jadwal inspeksi) -> tautan ke kapal, SOS, dan radar.
9. **Pengaturan sistem**: Pengaturan (4 tab) -> konfigurasi integrasi (`/perangkat`, `/satelit`, `/cuaca`) -> tautan ke detail mercusuar & data kapal.

## Batasan yang Diketahui

- Guard sesi halaman dan API sudah aktif lewat `src/proxy.ts` dan `src/lib/api-auth.ts`, namun pembedaan otorisasi antara peran `Super Admin` dan `Admin Pelabuhan` (RBAC) belum diterapkan; lihat [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md).
- Tidak ada framework migrasi database; perubahan skema dilakukan lewat `database/oceanic_sails_admin.sql` dan `scripts/init-db.mjs`.
- Tidak ada test otomatis (unit/integration/e2e).
