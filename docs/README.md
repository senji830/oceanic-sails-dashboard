# Dokumentasi Oceanic Sails - Admin Web Dashboard

Kumpulan dokumentasi teknis modular untuk proyek **Oceanic Sails Admin Web Dashboard**. Setiap topik dipisah ke berkas sendiri agar mudah dibaca dan dirawat tim.

## Peta Dokumen

| No | Dokumen | Isi |
| --- | --- | --- |
| 01 | [Ringkasan Produk](./01-ringkasan-produk.md) | Tujuan aplikasi, pengguna, fitur utama, status implementasi nyata vs prototipe |
| 02 | [Tech Stack](./02-tech-stack.md) | Dependensi, versi, konfigurasi Next.js, Tailwind, TypeScript, skrip npm |
| 03 | [Arsitektur Aplikasi](./03-arsitektur-aplikasi.md) | Lapisan aplikasi, alur request, model rendering, sumber data per fitur |
| 04 | [Struktur Proyek](./04-struktur-proyek.md) | Pohon direktori dan tanggung jawab setiap berkas/komponen |
| 05 | [Skema Database](./05-skema-database.md) | ERD, detail 24 tabel MySQL (termasuk `crew_sessions`), indeks, relasi, seed, dan skrip inisialisasi |
| 06 | [Autentikasi dan Keamanan](./06-autentikasi-dan-keamanan.md) | Auth admin & mobile awak (`/api/mobile/*`), token `SHA-256`, rate limit, hardening Android, validasi input server, anti-injeksi/XSS/SSRF/CSRF, dan CSP |
| 07 | [Referensi API](./07-referensi-api.md) | Seluruh Route Handler (termasuk `/api/mobile/*`), request, response, dan kode error |
| 08 | [Halaman dan Alur Fitur](./08-halaman-dan-alur-fitur.md) | Daftar rute, fitur, sumber data, dan peta navigasi antar halaman |
| 09 | [Komponen dan Modul Data](./09-komponen-dan-data.md) | Komponen bersama, form, kanvas SVG, dan modul data statis |
| 10 | [Desain UI dan Motion](./10-desain-ui-dan-motion.md) | Token warna, layout shell, sistem animasi, aset merek |
| 11 | [Konvensi Pengembangan](./11-konvensi-pengembangan.md) | Aturan Next.js 16, React 19, Tailwind v4, dan batasan desain |
| 12 | [Panduan Setup dan Operasional](./12-panduan-setup-dan-operasional.md) | Instalasi, environment, database, lint/build, troubleshooting, Git |

## Aturan Update Dokumentasi

Dokumentasi ini wajib dijaga tetap sinkron dengan kode:

1. Setiap perubahan yang memengaruhi arsitektur, rute, API, skema database, dependensi, env, keamanan, atau status implementasi fitur wajib memperbarui dokumen terkait di `docs/`.
2. Jika menemukan dokumen yang sudah usang, perbaiki pada kesempatan yang sama agar dokumentasi selalu sinkron dengan kode.

## Ringkasan Singkat

- **Produk**: Dashboard admin pelabuhan perikanan Oceanic Sails (Bahasa Indonesia) beserta aplikasi mobile Flutter (`mobile_app/`, 38 rute dual-role Nahkoda & Kru).
- **Stack inti**: Next.js `16.4.6` (App Router, Turbopack, `cacheComponents: true`), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3`, MySQL `8.4.3` (Laragon), `mysql2`, serta Flutter `3.47.5` / Dart `3.13.4` (`go_router`, `qr_flutter`, `http`).
- **Autentikasi**: Admin memakai ID Admin + kata sandi (`scrypt`) & sesi `admin_sessions` (cookie `httpOnly` `os_session`); Mobile awak memakai ID Nahkoda/Kru + PIN & Bearer token yang disimpan sebagai hash `SHA-256` di `crew_sessions`.
- **Database**: 24 tabel di `oceanic_sails_admin`; skema kanonik & seed di `database/oceanic_sails_admin.sql`.
- **Akun Default**: 5 akun admin/operator aktif (`ADM-001`, `admin`, `ADM-01`, `OPR-02`, `OPR-03`, password `admin123`) dan akun seed mobile awak (mis. `555-001`, `333-001`, PIN awal `123456`).
- **Hardening Mobile Android**: `AndroidKeyStore` AES-256-GCM, `network_security_config.xml` HTTPS/TLS wajib, `allowBackup="false"`, izin minimal (`INTERNET`), R8 minify/shrink, dan `--obfuscate`.
- **Fitur yang sudah terhidrasi & persisten ke MySQL**: Login/logout/sesi, Dashboard, Radar Kapal (sinkronisasi mercusuar), Manajemen Akun lengkap, Izin Berlayar (termasuk status Ditolak), Data Kapal, Mercusuar Apung, Isi BBM, Modal Operasional, dan Pengaturan Sistem (termasuk daftar operator di tabel `admins`).
- **Fitur dengan API & tabel MySQL auto-seed siap pakai (UI masih `useState` lokal)**: Live Maps, SOS dan Insiden, Manajemen Pelayaran, Laporan Tangkapan, dan Laporan & Statistik.

## Titik Masuk Cepat

1. Baca [01-ringkasan-produk.md](./01-ringkasan-produk.md) dan [03-arsitektur-aplikasi.md](./03-arsitektur-aplikasi.md).
2. Untuk pekerjaan database, baca [05-skema-database.md](./05-skema-database.md).
3. Untuk menambah atau mengubah fitur, baca [08-halaman-dan-alur-fitur.md](./08-halaman-dan-alur-fitur.md) dan [11-konvensi-pengembangan.md](./11-konvensi-pengembangan.md).

Dokumen lama di root proyek tetap dipertahankan: `README.md` (panduan instalasi tim) dan `dokumentasi.md` (ringkasan proyek). Folder `docs/` ini adalah sumber dokumentasi teknis yang lebih rinci dan modular.
