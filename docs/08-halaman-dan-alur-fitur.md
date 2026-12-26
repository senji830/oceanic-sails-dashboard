# 08 - Halaman dan Alur Fitur

Semua rute berada di bawah `src/app/`. Halaman admin dibungkus `AdminShell` dengan prop `title`, `activeHref`, dan `dateTimeText` (nilai tanggal statis, mis. `"Jumat, 11 Desember 2026 · 14.25"`).

## Daftar Rute

| Rute | Berkas | Tipe | Sumber data | Menu aktif |
| --- | --- | --- | --- | --- |
| `/` | `app/page.tsx` | Server (render LoginScreen) | API auth | - |
| `/login` | `app/login/page.tsx` | Server (render LoginScreen) | API auth | - |
| `/dashboard` | `app/dashboard/page.tsx` | Client | `/api/dashboard` + fallback | `/dashboard` |
| `/manajemen-akun` | `app/manajemen-akun/page.tsx` | Client | `/api/accounts` | `/manajemen-akun` |
| `/manajemen-akun/tambah` | `app/manajemen-akun/tambah/page.tsx` | Server (render AccountForm) | `/api/accounts` | - |
| `/manajemen-akun/[id]` | `app/manajemen-akun/[id]/page.tsx` | Client + Suspense | `/api/accounts/[id]` | `/manajemen-akun` |
| `/manajemen-akun/[id]/edit` | `app/manajemen-akun/[id]/edit/page.tsx` | Client + Suspense | `/api/accounts/[id]` | `/manajemen-akun` |
| `/manajemen-akun/[id]/berhasil` | `app/manajemen-akun/[id]/berhasil/page.tsx` | Client + Suspense | `/api/accounts/[id]` | `/manajemen-akun` |
| `/radar-kapal` | `app/radar-kapal/page.tsx` | Client | Lokal + `/api/dashboard` (buoys) | `/radar-kapal` |
| `/live-maps` | `app/live-maps/page.tsx` | Client | `live-maps-data.ts` | `/live-maps` |
| `/sos-insiden` | `app/sos-insiden/page.tsx` | Client | `sos-data.ts` | `/sos-insiden` |
| `/sos-insiden/[id]` | `app/sos-insiden/[id]/page.tsx` | Client + Suspense | `sos-data.ts` | `/sos-insiden` |
| `/sos-insiden/[id]/kirim-bantuan` | `app/sos-insiden/[id]/kirim-bantuan/page.tsx` | Client + Suspense | `sos-data.ts` | `/sos-insiden` |
| `/manage-pelayaran` | `app/manage-pelayaran/page.tsx` | Client | `schedule-data.ts` | `/manage-pelayaran` |
| `/manage-pelayaran/buat` | `app/manage-pelayaran/buat/page.tsx` | Client | `schedule-data.ts` | `/manage-pelayaran` |
| `/manage-pelayaran/[id]` | `app/manage-pelayaran/[id]/page.tsx` | Client + Suspense | `schedule-data.ts` | `/manage-pelayaran` |
| `/manage-pelayaran/[id]/kirim` | `app/manage-pelayaran/[id]/kirim/page.tsx` | Client + Suspense | `schedule-data.ts` | `/manage-pelayaran` |
| `/izin-berlayar` | `app/izin-berlayar/page.tsx` | Client | `permit-data.ts` | `/izin-berlayar` |
| `/izin-berlayar/[id]` | `app/izin-berlayar/[id]/page.tsx` | Client + Suspense | `permit-data.ts` | `/izin-berlayar` |
| `/izin-berlayar/[id]/disetujui` | `app/izin-berlayar/[id]/disetujui/page.tsx` | Client + Suspense | `permit-data.ts` | `/izin-berlayar` |
| `/izin-berlayar/[id]/ditolak` | `app/izin-berlayar/[id]/ditolak/page.tsx` | Client + Suspense | `permit-data.ts` | `/izin-berlayar` |
| `/laporan-tangkapan` | `app/laporan-tangkapan/page.tsx` | Client | `catch-report-data.ts` | `/laporan-tangkapan` |
| `/laporan-tangkapan/[id]` | `app/laporan-tangkapan/[id]/page.tsx` | Client + Suspense | `catch-report-data.ts` | `/laporan-tangkapan` |
| `/laporan-tangkapan/[id]/perhitungan` | `app/laporan-tangkapan/[id]/perhitungan/page.tsx` | Client + Suspense | `catch-report-data.ts` | `/laporan-tangkapan` |
| `/isi-bbm` | `app/isi-bbm/page.tsx` | Client + Suspense | `fuel-data.ts` | `/isi-bbm` |
| `/isi-bbm/[id]` | `app/isi-bbm/[id]/page.tsx` | Client + Suspense | `fuel-data.ts` | `/isi-bbm` |
| `/modal-operasional` | `app/modal-operasional/page.tsx` | Client + Suspense | `capital-data.ts` | `/modal-operasional` |
| `/laporan-keuangan` | `app/laporan-keuangan/page.tsx` | Client + Suspense | `analytics-data.ts` | `/laporan-keuangan` |
| `/data-kapal` | `app/data-kapal/page.tsx` | Client | `vessel-data.ts` | `/data-kapal` |
| `/data-kapal/tambah` | `app/data-kapal/tambah/page.tsx` | Server (render VesselForm) | `vessel-data.ts` | - |
| `/data-kapal/[id]` | `app/data-kapal/[id]/page.tsx` | Client + Suspense | `vessel-data.ts` | `/data-kapal` |
| `/data-kapal/[id]/edit` | `app/data-kapal/[id]/edit/page.tsx` | Client + Suspense | `vessel-data.ts` | `/data-kapal` |
| `/mercusuar-apung` | `app/mercusuar-apung/page.tsx` | Client | `buoy-data.ts` | `/mercusuar-apung` |
| `/mercusuar-apung/tambah` | `app/mercusuar-apung/tambah/page.tsx` | Server (render BuoyForm) | `buoy-data.ts` | `/mercusuar-apung` |
| `/mercusuar-apung/[id]` | `app/mercusuar-apung/[id]/page.tsx` | Client + Suspense | `buoy-data.ts` | `/mercusuar-apung` |
| `/mercusuar-apung/[id]/edit` | `app/mercusuar-apung/[id]/edit/page.tsx` | Client + Suspense | `buoy-data.ts` | `/mercusuar-apung` |
| `/pengaturan` | `app/pengaturan/page.tsx` | Client + Suspense | `settings-data.ts` | `/pengaturan` |
| `/pengaturan/perangkat` | `app/pengaturan/perangkat/page.tsx` | Client | `settings-data.ts` | `/pengaturan` |
| `/pengaturan/satelit` | `app/pengaturan/satelit/page.tsx` | Client | `settings-data.ts` | `/pengaturan` |
| `/pengaturan/cuaca` | `app/pengaturan/cuaca/page.tsx` | Client | `settings-data.ts` | `/pengaturan` |

## Navigasi Sidebar (`NAV_GROUPS` di `admin-shell.tsx`)

| Grup | Item | Href | Catatan |
| --- | --- | --- | --- |
| UTAMA | Dashboard | `/dashboard` | - |
| UTAMA | Manajemen Akun | `/manajemen-akun` | - |
| MONITORING | Radar Kapal | `/radar-kapal` | - |
| MONITORING | Live Maps | `/live-maps` | - |
| MONITORING | SOS dan Insiden | `/sos-insiden` | - |
| PELAYARAN | Manajemen Pelayaran | `/manage-pelayaran` | - |
| PELAYARAN | Izin Berlayar | `/izin-berlayar` | - |
| PELAYARAN | Laporan Tangkapan | `/laporan-tangkapan` | - |
| PELAYARAN | Isi BBM | `/isi-bbm` | - |
| DATA MASTER | Data Kapal | `/data-kapal` | - |
| DATA MASTER | Mercusuar Apung | `/mercusuar-apung` | - |
| KEUANGAN | Modal Operasional | `/modal-operasional` | 7 tab (Ringkasan + 6 rincian kategori) |
| KEUANGAN | Laporan & Statistik | `/laporan-keuangan` | 4 tab (Tangkapan, Keuangan, Pelayaran, Insiden) |
| SISTEM | Pengaturan | `/pengaturan` | - |

Item dengan hash tidak punya halaman khusus dan `activeHref` tidak pernah sama dengan href ber-hash sehingga tidak pernah tersorot aktif. Setiap halaman baru wajib memperbarui `NAV_GROUPS` dan union type `activeHref`.

## Detail Halaman

### 1. Login (`/`, `/login`)

- `src/components/login-screen.tsx`.
- Guard di `src/proxy.ts`: pengunjung yang belum punya sesi valid diarahkan ke `/login` saat membuka rute admin mana pun; pengunjung yang sudah login valid dan membuka `/` atau `/login` langsung diarahkan ke `/dashboard`.
- Layout desktop proporsional Figma `1920x1200` dengan variabel CSS `--s = min(100vw/1920, 100vh/1200)`; ada versi mobile terpisah.
- Panel kiri: `OceanicEmblem` putih, `OceanicWordmark` putih, latar `/ui/batik-login.png` opacity 10%, judul "SISTEM MANAJEMEN PELABUHAN PERIKANAN".
- Form kanan: ID Admin, Kata Sandi (toggle tampil), Ingat saya, tombol masuk, info "Lupa kata sandi?" (notice lokal).
- Submit ke `/api/auth/login`, error ditampilkan inline, sukses redirect `/dashboard`.

### 2. Dashboard (`/dashboard`)

- `src/app/dashboard/page.tsx` (komponen klien besar).
- Bagian utama:
  - Kartu "Perlu Perhatian Segera": SOS Aktif (45%) + Prakiraan Cuaca & Tinggi Gelombang (55%).
  - 4 kartu KPI sparkline: Kapal Berlayar, Menunggu Izin, Laporan Masuk, Mercusuar Apung.
  - Status 5 mercusuar apung (`MA-01`..`MA-05`) dari DB.
  - Radar Kapal mini interaktif dan Live Maps mini dengan toggle layer (Kapal, Rute, Zona, Cuaca).
  - Tabel Izin Berlayar Menunggu, Laporan Tangkapan Masuk, Isi BBM di Pelabuhan Lain; tombol verifikasi memanggil `PATCH /api/dashboard`.
  - Statistik Tangkapan (toggle 7 hari / 30 hari / 3 bulan) dan Ringkasan Keuangan (bulanan / 3 bulan / tahunan) berbasis data tampilan lokal.
  - Log Aktivitas (64%) dari DB dan Pengguna Aktif (36%).
- Saat mount: `GET /api/dashboard`; bila gagal tetap memakai konstanta lokal `BUOYS`, `RADAR_SHIPS`, `IZIN_ROWS`, `TANGKAPAN_ROWS`, `BBM_ROWS`, `LOG_ROWS`.

### 3. Manajemen Akun (`/manajemen-akun`)

- `src/app/manajemen-akun/page.tsx`.
- 4 KPI: Total Akun, Nahkoda, Kru, Belum Ganti Kata Sandi.
- Pencarian (nama/ID/kapal), filter dropdown (Peran, Kapal, Status), tab cepat (Semua, Nahkoda, Kru, Nonaktif), pagination 8 baris/halaman, Ekspor CSV di browser.
- Sumber: `GET /api/accounts`; aksi baris memanggil `PATCH /api/accounts/[id]` untuk reset sandi dan toggle status; tautan ke detail/edit.
- Ekspor CSV: `manajemen-akun-oceanic-sails.csv`.

### 4. Tambah Akun (`/manajemen-akun/tambah`)

- `AccountForm` mode `create`.
- Bagian: Peran & Akun (kartu radio Nahkoda/Kru, kode akun otomatis dari `nextCodes`), Data KTP (simulasi OCR, 9 kolom, indikator verifikasi), Kontak & Kontak Darurat, Penugasan Kapal, Dokumen & Sertifikat (5 default + tambah sertifikat), Keamanan Login (generator kata sandi awal), panel kanan (foto diri simulasi, pratinjau kartu akun, kelengkapan data, panduan).
- Saat mount memanggil `GET /api/accounts` untuk daftar kapal dan `nextCodes`.
- Submit `POST /api/accounts`; sukses redirect ke `/manajemen-akun/[id]/berhasil` (atau `/manajemen-akun` bila dikonfigurasi).

### 5. Akun Berhasil Dibuat (`/manajemen-akun/[id]/berhasil`)

- `useParams` -> fetch `GET /api/accounts/[id]`.
- Banner konfirmasi, ringkasan akun, tampil/salin kata sandi awal, status pengiriman 5 tahap, panel Kirim ke Email dengan pratinjau email berlogo, cetak slip (`window.print()`), tombol Kirim Nanti dan Kirim Email -> `PATCH /api/accounts/[id]` `{ action: "send_email", email }`.

### 6. Detail Akun (`/manajemen-akun/[id]`)

- Fetch `GET /api/accounts/[id]`.
- Header profil, badge peran/status, 3 metrik (Pelayaran selesai, Login terakhir, Kelengkapan data), tombol Reset Kata Sandi, Kirim Ulang Email, Nonaktifkan/Aktifkan, Edit Akun.
- 5 tab: Ringkasan, Data Diri, Dokumen, Riwayat Pelayaran, Log Aktivitas.
- Aksi memakai `PATCH /api/accounts/[id]`.

### 7. Edit Akun (`/manajemen-akun/[id]/edit`)

- Fetch akun + vessels, lalu `AccountForm` mode `edit` (No. ID akun tetap).
- Bagian Akses & Keamanan (reset sandi, kirim ulang email, toggle aktif), Informasi Akun, Nonaktifkan Akun.
- Submit `PATCH /api/accounts/[id]` `{ action: "edit", ..., documents }`.

### 8. Radar Kapal (`/radar-kapal`)

- Data lokal `INITIAL_SHIPS`, `INITIAL_BUOYS`, `INITIAL_EVENTS`; sinkronisasi `buoys` dari `GET /api/dashboard`.
- Mode normal: kanvas radar SVG dengan sapuan berputar, filter layer (Kapal, Mercusuar, SOS, Jejak), jangkauan 10-100 km, tombol kompas & layar penuh, kartu SOS Aktif (`KM Samudra Jaya`) dengan 4 tahap, daftar Kontak Terdeteksi, tabel Kapal Terpantau, Status Mercusuar Apung, Riwayat Kejadian.
- Mode layar penuh: HUD mengambang, zoom vertikal, kartu SOS & kontak kanan, keluar via `Escape` dan Fullscreen API.
- Tautan: ke `/live-maps`, `/sos-insiden`, `/sos-insiden/INS-0128`, detail kapal via `findVesselIdByName` -> `/data-kapal/[id]`, dan `/data-kapal`.

### 9. Live Maps (`/live-maps`)

- Data statis `live-maps-data.ts` + `findVesselIdByName`.
- 4 tab: Semua, Berlayar, Peringatan, Di Pelabuhan; 5 toggle layer: Batas Wilayah, Zona Bahaya, Rute, Mercusuar, Cuaca.
- Overview perairan selatan Cilacap (WPPNRI 573), banner peringatan zona bahaya, 4 KPI, grid per kapal, peta peringatan bernomor, panel Pelabuhan Perikanan Cilacap dengan checklist 6 syarat.
- Mode layar penuh per kapal: switcher 4 kapal, kartu telemetri, cuaca lokasi, riwayat posisi, dan bar Putar ulang jejak (kecepatan 1x/2x/4x, play/pause, slider timeline).
- Tautan ke `/sos-insiden/INS-0128`, `/data-kapal/[id]`, `/manage-pelayaran/buat` (dari tab Di Pelabuhan), `/radar-kapal`.

### 10. SOS dan Insiden (`/sos-insiden`)

- Data statis `sos-data.ts` (`INITIAL_INCIDENTS`, `DISPATCH_RECIPIENTS`, `formatElapsed`).
- 4 tab: Semua, Aktif, Dalam Penanganan, Selesai; hero banner SOS AKTIF & HILANG KONTAK dengan timer berjalan; 4 KPI; tabel Riwayat Insiden dengan filter jenis, periode, pencarian, paginasi; Ekspor CSV (`laporan-sos-insiden-<tab>.csv`); panel Saran Tindakan / Yang Sedang Berjalan.
- Detail `/sos-insiden/[id]`: Status Penanganan 4 tahap interaktif dengan timer, 3 aksi penanganan, formulir catatan & penutupan, bantuan terdekat, mini-map posisi, kondisi lokasi, cetak laporan, Log Insiden live (entri bertambah saat aksi).
- `/sos-insiden/[id]/kirim-bantuan`: Peta Bantuan SVG beranimasi rute, pemilihan penerima (KM Bahari 07, KM Mutiara, Tim SAR, Patroli Pelabuhan), pesan otomatis yang bisa diedit, 3 toggle lampiran (posisi, cuaca, kontak), tombol kirim -> kembali ke detail dengan banner.

### 11. Manajemen Pelayaran (`/manage-pelayaran`)

- Data statis `schedule-data.ts` (`INITIAL_SCHEDULES`, `CALENDAR_DAYS`, opsi kapal/nahkoda/kru/zona, `EMAIL_RECIPIENTS_DRAFT`).
- 3 tampilan: Tabel, Kalender 14 Hari, Per Kapal; filter kapal; Ekspor CSV (`manajemen-pelayaran.csv`); tautan detail, ubah, kirim.
- `/manage-pelayaran/buat`: wizard 4 langkah (Kapal & Rute, Personel, Perbekalan, Ringkasan), kalkulator modal perbekalan (kru & kapal), peta rute `ScheduleRouteMap`, ilustrasi `TrawlerBoatSvg`.
- `/manage-pelayaran/[id]`: detail jadwal, konfirmasi kru, kesiapan berlayar, modal & perbekalan, hasil pelayaran; tautan ke laporan tangkapan saat selesai.
- `/manage-pelayaran/[id]/kirim`: pratinjau email penugasan (tab nahkoda/kru), toggle sertakan peta, auto remind, subjek, deadline, pratinjau surat lengkap; kirim -> kembali ke detail.

### 12. Izin Berlayar (`/izin-berlayar`)

- Store MySQL (`permit-data.ts` -> `/api/modules/permits`, tabel `permit_records`, `useSyncExternalStore`) mencakup 8 pengajuan izin, syarat, awak, QR, serta alasan/catatan penolakan.
- 4 KPI dinamis, kartu Perlu Diputuskan, Riwayat Pengajuan + Ekspor CSV (`riwayat-izin-berlayar.csv`).
- `/izin-berlayar/[id]`: ringkasan, 6 syarat, susunan awak, rute, keputusan admin; setujui -> menyimpan ke MySQL dan menuju `/izin-berlayar/[id]/disetujui`; tolak -> menyimpan alasan/catatan ke MySQL dan menuju `/izin-berlayar/[id]/ditolak`.
- `/izin-berlayar/[id]/disetujui`: izin disetujui, QR Laik Laut, pratinjau aplikasi Nahkoda.
- `/izin-berlayar/[id]/ditolak`: banner merah penolakan, alasan & catatan admin, hasil pemeriksaan 6 syarat (sorot merah untuk syarat tidak terpenuhi), tombol `Buka Tinjau Ulang` (reopen status), tautan `Buka Manajemen Akun`, pratinjau tampilan status ditolak di aplikasi Nahkoda, dan riwayat pengajuan.

### 13. Laporan Tangkapan (`/laporan-tangkapan`)

- Data statis `catch-report-data.ts` (`INITIAL_CATCH_REPORTS`, `MONTHLY_COMPOSITION`, scan tangki, rekap jenis ikan, tarif).
- 4 KPI, Komposisi Bulan Ini, daftar laporan, Ekspor CSV (`laporan-tangkapan.csv`).
- `/laporan-tangkapan/[id]`: ringkasan, 5 tangki AI Scan, rekap jenis ikan, pengesahan nahkoda; verifikasi mengubah status lokal -> tautan perhitungan.
- `/laporan-tangkapan/[id]/perhitungan`: kalkulator pajak & retribusi interaktif, input Harga Jual Final, kalkulasi otomatis, tombol Finalkan Perhitungan.

### 14. Data Kapal (`/data-kapal`)

- Store MySQL (`vessel-data.ts` -> `/api/modules/vessels`, tabel `master_vessels`, `INITIAL_VESSELS` 6 kapal `GT-15-0298`..`GT-30-0556`, dokumen, pelacak, riwayat, awak; helper `findVesselById`, `findVesselIdByName`, `formatDecimalId`).
- 4 KPI, pencarian & filter (jenis kapal, alat tangkap, status), tampilan Kartu & Tabel, Ekspor CSV (`data-kapal-oceanic-sails.csv`), aksi detail/edit.
- `/data-kapal/tambah` & `/[id]/edit`: `VesselForm` mode `create`/`edit` dengan 7 bagian, unggah foto kapal dari perangkat (JPG/PNG/WebP maks. 5 MB, klik atau seret berkas, pratinjau langsung di zona unggah & kartu kanan, ganti/hapus foto), pratinjau kartu & kelengkapan data live; submit menyimpan ke MySQL (`upsertVesselRecord` -> `POST /api/modules/vessels`) dan mengarahkan ke `/data-kapal/[id]`.
- `/data-kapal/[id]`: detail 6 tab (Ringkasan, Spesifikasi Teknis, Dokumen dan Izin, Perangkat Pelacak, Riwayat Pelayaran, Awak) + menampilkan foto kapal unggahan bila tersedia + tautan ke pelayaran, akun, live maps, radar.

### 15. Mercusuar Apung (`/mercusuar-apung`)

- Store MySQL (`buoy-data.ts` -> `/api/modules/buoys`, tabel `master_buoys`, `INITIAL_BUOYS` 6 unit `MA-01`..`MA-06`, `subscribeBuoys`, `getBuoysSnapshot`, `getBuoysServerSnapshot`, `upsertBuoyRecord`, `addBuoyInspection`).
- 4 KPI (`Total Mercusuar`, `Aktif`, `Tidak Ada Update`, `Dalam Perawatan`), pencarian & filter zona/status, Peta Mercusuar Apung interaktif + Status Jaringan + daftar peringatan (`MA-04`, `MA-06`) + grid 6 kartu unit.
- `/mercusuar-apung/tambah` & `/[id]/edit`: `BuoyForm` mode `create`/`edit` 5 bagian (`Identitas Unit`, `Lokasi dan Jangkauan` dengan pemilih koordinat peta interaktif, `Perangkat Komunikasi`, `Daya dan Fisik`, `Pemeliharaan`) + pratinjau kartu & kelengkapan live; submit menyimpan ke MySQL lalu redirect ke `/mercusuar-apung/[id]`.
- `/mercusuar-apung/[id]`: detail 5 tab (`Ringkasan`, `Spesifikasi`, `Kapal Terhubung`, `Riwayat Sinyal`, `Inspeksi dan Perawatan`), chart kekuatan sinyal 24 jam / 7 hari / 30 hari, modal `+ Jadwalkan Inspeksi`, serta tautan ke `/data-kapal/[id]`, `/sos-insiden/INS-0128`, `/radar-kapal`, dan `/live-maps`.

### 16. Laporan & Statistik (`/laporan-keuangan`)

- Menggantikan tampilan lama `Laporan Keuangan` dengan 4 tab sesuai pembaruan sidebar **`Laporan & Statistik`** (`?tab=tangkapan|keuangan|pelayaran|insiden`), tetap menggunakan rute `/laporan-keuangan` agar seluruh tautan eksisting valid. Dibungkus `<Suspense>` untuk `useSearchParams()`.
- Sumber data `analytics-data.ts` dan visualisasi SVG `analytics-charts.tsx` (`CatchDailyAreaChart`, `CumulativeFinanceChart`, `MonthlyBarChart`, `VoyageZoneMap`, `IncidentZoneMap`) dengan filter periode `7 Hari`, `1 Bulan`, `3 Bulan`, `1 Tahun`, `Refresh`, `Ekspor Excel` (CSV), dan `Ekspor PDF` (`window.print()`):
  - `Tangkapan`: 4 KPI, grafik area Tangkapan Harian, Komposisi Jenis Ikan, Tangkapan per Kapal, Per Zona Tangkap, Kualitas Data AI (`94,8%`), dan tabel Rincian Jenis Ikan (`Atur Harga Acuan` -> `/pengaturan?tab=aturan`).
  - `Keuangan`: 4 KPI, grafik kumulatif Pendapatan dan Biaya, Rincian Biaya (`BBM pelabuhan lain` -> `/isi-bbm`), dan tabel Perhitungan Hasil per Pelayaran (8 baris `JDW-* · LTK-*`, tautan ke `/laporan-tangkapan/[id]/perhitungan`).
  - `Pelayaran`: 4 KPI, Peta Zona Tangkap & Rute Terjadwal + 5 metrik ringkas, grafik Jumlah Pelayaran per Bulan 2026, tabel Jadwal & Rekap Pelayaran (`+ Tambah Jadwal` -> `/manage-pelayaran/buat`), Nahkoda Bertugas Hari Ini, Ringkasan Zona Tangkapan, dan Kelengkapan Laporan Pelayaran.
  - `Insiden`: 4 KPI, Peta Sebaran Insiden per Zona (pin klik `57`..`63`) + 5 metrik ringkas, Jenis Insiden & Penanganan (63 kasus 2026), tabel Log Insiden Desember 2026 (`+ Lapor Insiden` -> `/sos-insiden`), panel Detail `INS-00xx` + Kronologi Penanganan, Pihak Penyelamat Terlibat, Rincian Kerugian, dan grafik Insiden per Bulan.

### 19. Modal Operasional (`/modal-operasional`)

- Store MySQL (`capital-data.ts` -> `/api/modules/capital`, tabel `capital_expenses`, `useSyncExternalStore`) dengan pie chart SVG `capital-pie-chart.tsx` (`CapitalPieChart`). Dibungkus `<Suspense>` untuk `useSearchParams()` `?tab=`.
- 7 tab terpadu (`Ringkasan`, `Sewa / Beli Kapal`, `Gaji Karyawan`, `BBM`, `Perawatan`, `Biaya Pelayaran`, `Pajak & Lainnya`) dilengkapi modal `Catat Pengeluaran` / `+ Tambah`, `Ekspor Excel` (CSV per tab), dan `Ekspor PDF` (`window.print()`):
  - `Ringkasan`: 4 KPI (`Rp 1,13 M`, `Rp 47,1 jt`, `Rp 642 jt`, `6 tagihan`), Rincian per Kategori (`1`..`8` vs anggaran), pie chart Komposisi Modal, tabel `1. Sewa / Beli Kapal` (`+ Tambah Kapal` -> `/data-kapal/tambah`), `2. Gaji Karyawan`, `3. Bahan Bakar Minyak` (`Buka Isi BBM` -> `/isi-bbm`), `4. Kebutuhan Perusahaan`, `5. Biaya Perawatan Kapal`, `6. Biaya Pelayaran`, `7. Pajak Bangunan Tetap`, `8. Lain-lain`, dan `Tagihan Jatuh Tempo`.
  - 6 sub-tab rincian: `Sewa / Beli Kapal` (`?tab=kapal`), `Gaji Karyawan` (`?tab=gaji`), `BBM` (`?tab=bbm`), `Perawatan` (`?tab=perawatan`), `Biaya Pelayaran` (`?tab=pelayaran`), dan `Pajak & Lainnya` (`?tab=pajak`).

### 17. Pengaturan Sistem (`/pengaturan`)

- Store MySQL (`settings-data.ts` -> `/api/settings`, tabel `app_settings` + `admins`, `useSyncExternalStore`) dengan komponen UI bersama `settings-ui.tsx` (`SettingsToggle`, `SettingsSubpageBar`, `SettingsToast`). Halaman utama dibungkus `<Suspense>` karena membaca `?tab=` lewat `useSearchParams()`.
- Layout konsisten (`p-4 sm:p-5`, `gap-4`, `h-[38px]` input, `h-[36px]` tombol, `rounded-[14px]` kartu) dengan panel navigasi sub-tab sticky di kiri (`xl:w-[248px]`) dan kartu status kontekstual:
  - Tab `Akses & Aktivitas` (`?tab=akses`): Daftar Akun Admin & Operator (modal Tambah/Ubah Operator), matriks Role & Permission interaktif, dan Log Aktivitas Operator + Ekspor CSV.
  - Tab `Pelabuhan & Aplikasi` (`?tab=pelabuhan`): Informasi Pelabuhan/Pangkalan (dengan batal/simpan) dan Identitas Aplikasi (termasuk unggah logo sidebar/kop via `FileReader`).
  - Tab `Aturan & Standar` (`?tab=aturan`): Aturan Kelayakan Kru & Kapal (batas pengingat SIPI/dokumen & 3 toggle penguncian) serta Standar Estimasi Kebutuhan Pelayaran dengan pratinjau kalkulasi otomatis live dan tombol reset standar.
  - Tab `Notifikasi & Integrasi` (`?tab=notifikasi`): Kanal Pengiriman Notifikasi (Email & Pesan Instan + Uji Kirim Pesan), daftar 3 integrasi eksternal yang terhubung ke sub-halaman, dan Cadangan Data & Ekspor (catatan backup terbaru + unduh CSV/ZIP).
- 3 sub-halaman konfigurasi dengan bar switcher `SettingsSubpageBar`:
  - `/pengaturan/perangkat`: Gateway Mercusuar Apung (`Ping Semua Unit Mercusuar`) & kalibrasi model AI Fish Scanner per kapal (`Perlu Update` -> `Tersinkron`), tautan ke `/mercusuar-apung/MA-04`.
  - `/pengaturan/satelit`: Identitas & autentikasi Satelit Wilayah `ID-OS-01` (`Perbarui Token`, `Uji Koneksi Satelit Sekarang`), 5 kapal terdaftar, tautan ke `/data-kapal`.
  - `/pengaturan/cuaca`: Koneksi endpoint API Cuaca Maritim BMKG (`M.18 · Perairan Selatan Cilacap`), ambang batas peringatan cuaca & broadcast, `Uji Tarik Data Cuaca Sekarang`, dan riwayat sinkronisasi.

### 18. Isi BBM (`/isi-bbm`)

- Store MySQL (`fuel-data.ts` -> `/api/modules/fuel`, tabel `fuel_requests` & `fuel_reimburse_recap`, `useSyncExternalStore`) dengan peta skematik `fuel-spbn-map.tsx` (`FuelSpbnMap`) dan komponen UI bersama `fuel-ui.tsx` (`FuelStatusBadge`, `FuelProofCards`, `FuelReimburseStepper`, `FuelToast`). Dibungkus `<Suspense>` karena membaca `?tab=` lewat `useSearchParams()`.
- Menu sidebar aktif tetap **`Isi BBM`** (`/isi-bbm`), dan 5 tab teratas mengelola alur lengkap pengisian solar dan reimburse:
  - `Semua Pengajuan` (`/isi-bbm`): 4 KPI live, Peta Pelabuhan & SPBN Terdekat, daftar ketersediaan 3 SPBN (`SPBN PPS Cilacap`, `SPBN Logending`, `SPBN Pangandaran`), tabel Pengajuan Pengisian BBM dengan filter status, panel Verifikasi Bukti Reimburse (3 kartu bukti, checklist, catatan peninjau, Setujui / Minta Bukti Ulang / Tolak), serta panel kanan Alasan Pengisian, Kondisi Tangki Armada (8 kapal), dan Ketentuan Reimburse.
  - `Menunggu Verifikasi` (`?tab=menunggu`): filter lanjutan SPBN, pencarian, pill Bukti Lengkap / Kurang Lampiran, progress penyelesaian tugas, badge zona, chip bukti (`Nota`, `Meter`, `Foto!`), dan panel verifikasi.
  - `Disetujui` (`?tab=disetujui`): 3 KPI pencairan, tabel daftar pengajuan disetujui + baris rekap `Batch 01-12 Desember 2026`, Pelacakan Proses Reimburse stepper 4 tahap (`Tandai Sudah Ditransfer` / `Konfirmasi Pengambilan Tunai` & `Unduh Slip Persetujuan`), serta Jadwal Penerimaan Reimburse.
  - `Klarifikasi / Ditolak` (`?tab=klarifikasi`): 3 KPI berkas ditolak/klarifikasi, tabel daftar bermasalah, detail audit bukti yang ditolak (perbandingan Nota vs Flowmeter & EXIF foto kapal, `Minta Pengajuan Ulang`, `Unduh Berita Penolakan`), kartu Klarifikasi Terbuka, dan Alasan Penolakan Terbanyak (2026).
  - `Reimburse` (`?tab=reimburse`): 4 KPI rekap bulanan, tabel Rekap Reimburse BBM per Kapal (8 kapal) + total footer, kartu Pencairan Reimburse Diterima & Belum Diambil dengan stepper 4 tahap, serta panel kanan Alur Proses Reimburse & Rekonsiliasi Total Pengajuan.
- `/isi-bbm/[id]` (`src/app/isi-bbm/[id]/page.tsx`): detail tinjau dinamis dengan **4 tema status** (`Menunggu Verifikasi` biru/kuning, `Ditolak` merah/rose, `Disetujui` hijau/emerald, `Klarifikasi Ulang` biru/slate), tombol aksi bawah kontekstual tanpa duplikasi sesuai status, menampilkan identitas `Call Sign`, `Kapasitas Tangki / Sisa`, `Status OCR`, `Waktu EXIF`, 3 kartu detail bukti (termasuk `KOSONG` flowmeter & tautan `Tinjau INS-0128`), serta kartu radar koordinat berwarna sesuai status. Di seluruh 5 tab `/isi-bbm`, klik baris tabel memperbarui pratinjau panel bawah sedangkan tombol kolom `AKSI` (`Tinjau`, `Lihat`, `Lihat Bukti`, `Bukti`, `Lacak`) langsung menavigasi ke `/isi-bbm/[id]` (kecuali aksi langsung `Cairkan`).
- Dilengkapi modal `+ Catat BBM Manual` (peringatan otomatis bila harga > `Rp 12.000/L`), `Ekspor Excel` (CSV), dan `Ekspor PDF` (`window.print()`).
- `/isi-bbm/[id]` (`Isi BBM / Menunggu Verifikasi / Tinjau Detail Kapal`): header back + `Ekspor Bukti` (CSV metadata) + `Setujui Klaim`, 4 KPI (Penyelesaian Tugas, Zona Capaian, Volume Pengisian BBM, Nominal Biaya), panel Data Rinci Kapal & Titik Koordinat Pengisian (DMS & desimal), 3 kartu Lampiran Bukti Pengisian dengan teks `Keterangan:` tanpa terpotong dan modal pratinjau, Ringkasan Hasil Pemeriksaan Otomatis & Catatan (Setujui / Klarifikasi Ulang / Tolak), panel kanan Alasan Pengisian & kartu koordinat gelap beranimasi radar, serta Ketentuan Verifikasi.

## Peta Alur Navigasi

```text
Login (/, /login) ──sukses──> /dashboard

/dashboard
 ├── SOS ──> /sos-insiden/INS-0128, /radar-kapal
 ├── Mercusuar Apung ──> /mercusuar-apung, /mercusuar-apung/[id]
 ├── Buka Izin Berlayar ──> /izin-berlayar
 ├── Buka Laporan ──> /laporan-tangkapan
 ├── Buka Isi BBM ──> /isi-bbm
 ├── Detail Statistik ──> /laporan-keuangan?tab=tangkapan
 ├── Detail Keuangan ──> /laporan-keuangan?tab=keuangan
 ├── Log Aktivitas (Lihat Semua) ──> /sos-insiden
 └── Pengguna Aktif (Lihat Semua) ──> /manajemen-akun

/manajemen-akun ──> /tambah ──> /[id]/berhasil ──> /[id] <──> /[id]/edit

/radar-kapal <──> /live-maps <──> /sos-insiden/INS-0128
/radar-kapal & /live-maps ──Tangani Insiden──> /sos-insiden/INS-0128
/radar-kapal (Kelola/ID) ──> /mercusuar-apung, /mercusuar-apung/[id]
/live-maps (MA-04) ──Detail Unit MA-04──> /mercusuar-apung/MA-04
/live-maps (Di Pelabuhan) ──Jadwalkan Pelayaran──> /manage-pelayaran/buat
/live-maps ──Detail Kapal──> /data-kapal/[id]

/sos-insiden ──> /sos-insiden/[id] ──> /sos-insiden/[id]/kirim-bantuan

/manage-pelayaran ──> /manage-pelayaran/buat ──> /manage-pelayaran/[id]/kirim
                 └──> /manage-pelayaran/[id] ──(selesai)──> /laporan-tangkapan/[reportCode]
                                                                  └──> /laporan-tangkapan/[reportCode]/perhitungan

/izin-berlayar ──> /izin-berlayar/[id] ──setujui──> /izin-berlayar/[id]/disetujui
                                      └──tolak───> /izin-berlayar/[id]/ditolak ──tinjau ulang──> /izin-berlayar/[id]

/laporan-tangkapan ──> /laporan-tangkapan/[id] ──verifikasi──> /laporan-tangkapan/[id]/perhitungan
/laporan-tangkapan/[id]/perhitungan ──finalkan──> /laporan-keuangan
/laporan-tangkapan/[id]/perhitungan ──Pengaturan──> /pengaturan?tab=aturan

/data-kapal (Kartu/Tabel) ──> /data-kapal/tambah
                           └──> /data-kapal/[id] <──> /data-kapal/[id]/edit
/data-kapal/[id] ──> /manage-pelayaran/buat, /manage-pelayaran/[id],
                    /manajemen-akun, /live-maps, /radar-kapal

/mercusuar-apung ──> /mercusuar-apung/tambah
                └──> /mercusuar-apung/[id] <──> /mercusuar-apung/[id]/edit
/mercusuar-apung/[id] ──> /data-kapal/[id], /sos-insiden/INS-0128,
                         /radar-kapal, /live-maps

/pengaturan (?tab=akses|pelabuhan|aturan|notifikasi)
 ├──> /pengaturan/satelit ──> /data-kapal
 ├──> /pengaturan/cuaca
 └──> /pengaturan/perangkat ──> /mercusuar-apung/MA-04

/modal-operasional (?tab=kapal|gaji|bbm|perawatan|pelayaran|pajak)
 ├──> /data-kapal/tambah (+ Tambah Kapal)
 ├──> /isi-bbm (Buka Isi BBM / Modul Isi BBM)
 └──> /laporan-keuangan?tab=keuangan (Lihat Laporan Keuangan)

/isi-bbm (?tab=menunggu|disetujui|klarifikasi|reimburse)
 ├──> /isi-bbm/[id] (tombol Tinjau / Detail Lengkap)
 ├──> /data-kapal/[id] (klik kapal di peta SPBN / rekap)
 ├──> /manage-pelayaran/[id] (tautan JDW-*)
 └──> /sos-insiden/[id] (tautan INS-*)
```

## Aturan Penyesuaian Alur

Saat menambah halaman fitur baru (mis. Modal Operasional):

1. Perbarui `NAV_GROUPS` dan union type `activeHref` di `src/components/admin-shell.tsx` (ganti anchor `/dashboard#...` dengan rute baru dan samakan label).
2. Perbarui tombol/tautan di dashboard dan halaman lain yang sebelumnya merujuk anchor atau hanya menampilkan toast.
3. Jangan biarkan tombol navigasi tanpa `Link` atau handler aksi yang valid.
4. Pastikan ID entitas lintas modul (`JDW-*`, `IZN-*`, `LTK-*`, `INS-*`) sinkron antar file data dan tautan dinamis memakai field ID dari objek data.
5. Halaman dinamis baru yang memakai `useParams()` wajib dibungkus `<Suspense fallback={...}>`.
