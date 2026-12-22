# 10 - Desain UI dan Motion

## Token Visual Utama

Warna ditulis langsung sebagai nilai hex Tailwind arbitrer; belum ada theme token terpusat di CSS.

| Peran | Warna |
| --- | --- |
| Background aplikasi | `#F5F7FB` |
| Teks utama | `#0F172A` |
| Teks sekunder | `#64748B`, `#475569`, `#94A3B8` |
| Border / garis | `#E8EDF5`, `#E5EAF2`, `#E2E8F0`, `#F1F5F9` |
| Biru primer (brand/aksi) | `#1668E3` |
| Biru muda highlight | `#EBF3FF`, `#38BDF8` |
| Merah darurat | `#DC2626`, `#EF4444`, `#FEF2F2`, `#FECACA` |
| Emas aksen login | `#E8C987` |
| Gradien panel login | `linear-gradient(149.04deg, #071B4D 0%, #0B3A9E 46.75%, #1B5BDB 85%)` |

Font: `"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (didefinisikan di `globals.css`; Inter tidak di-load via `next/font`, jadi bergantung pada font sistem bila Inter tidak tersedia).

## Layout Shell Admin

- **Desktop**: sidebar kiri fixed `w-[208px]`, putih, `border-r border-[#E8EDF5]`, tinggi `h-screen`, `sticky top-0`, dapat di-scroll.
- **Topbar**: `h-[52px]`, putih, `sticky top-0 z-30`, berisi tombol menu mobile, `title`, jam/tanggal real-time (`dateTimeText` hidden di layar kecil) atau badge periode opsional `headerBadge` (dipakai `/laporan-keuangan` dengan `DESEMBER 2026`), tombol notifikasi (dekoratif), avatar inisial admin biru (`w-8 h-8 rounded-full bg-[#1668E3]`).
- **Konten**: `<main className="page-stagger animate-page-enter flex-1 px-5 sm:px-6 py-4 sm:py-5 w-full">`, dengan `key` berbasis `activeHref` + `title` agar animasi masuk terulang saat rute berubah.
- **Mobile**: drawer kiri `w-[232px]` dengan overlay `bg-slate-900/40`, animasi `.animate-drawer-in`; tutup via klik overlay atau `Escape`.
- **Garis progres rute**: span absolut di atas topbar `.animate-route-bar` gradien biru.

## Login

- Layout desktop mengikuti koordinat Figma `1920x1200` diskalakan dengan `--s: min(calc(100vw / 1920), calc(100vh / 1200))`; posisi atas emblem kiri dan kartu login kanan diselaraskan di `top: 14.83%` (`178 * var(--s)`).
- Panel kiri biru gradien dengan latar batik `/ui/batik-login.png` opacity 10%, emblem putih, wordmark putih, judul emas.
- Versi mobile memakai layout terpisah (blok `<section>` mobile).
- Animasi masuk: `animate-fade-up` dengan `animationDelay` bertahap.

## Sistem Animasi (`src/app/globals.css`)

Mengikuti pola "antislop" MOTION 2 / Balanced. Semua animasi masuk memakai `animation-fill-mode: backwards` dan berakhir di `transform: none` agar tidak memecah stacking context elemen `fixed`/`sticky`.

| Utilitas | Keyframe | Penggunaan |
| --- | --- | --- |
| `.animate-page-enter` | `page-enter` (fade + translateY 16px, 420ms) | `<main>` setiap halaman |
| `.animate-route-bar` | `route-bar` (scaleX + fade, 560ms forwards) | Garis progres topbar |
| `.animate-nav-pill` | `nav-pill-in` | Pill menu sidebar aktif |
| `.animate-nav-indicator` | `nav-indicator-in` | Indikator vertikal kiri menu aktif |
| `.animate-drawer-in` | `drawer-in` (translateX -100% -> 0) | Drawer mobile |
| `.animate-backdrop-in` | `backdrop-in` | Overlay & wrapper `template.tsx` |
| `.animate-tab-switch` | `tab-switch` (translateY 12px) | Konten tab |
| `.animate-modal-in` | `modal-in` (scale 0.96 + translateY) | Overlay layar penuh/modal |
| `.animate-slide-in-right` | `slide-in-right` | Toast, log baru |
| `.animate-fade-up` | `fade-up` (translateY 18px) | Blok masuk bertahap |
| `.animate-radar-sweep` | `radar-sweep` (rotate 360deg, 12s linear infinite) | Sapuan radar |
| `.animate-sos-pulse` | `sos-pulse` (scale + opacity) | Indikator SOS |
| `.animate-route-flow` | `route-flow` (stroke-dashoffset) | Garis rute animasi pada peta |
| `.animate-beacon-ring` | `beacon-ring` | Ring mercusuar |
| `.page-stagger` | `fade-up` bertahap | Anak langsung blok halaman (delay 0-340ms) |
| `.stagger-grid` | `fade-up` bertahap | Grid kartu |
| `.card-interactive` | transisi transform/shadow/border | Hover kartu (naik 3px) |

Aksesibilitas gerak: `@media (prefers-reduced-motion: reduce)` mematikan animasi loop (`radar-sweep`, `sos-pulse`, `route-flow`, `beacon-ring`) dan mengganti animasi masuk menjadi `backdrop-in 150ms`, serta menonaktifkan transform hover `card-interactive`.

Scrollbar kustom: lebar 7px, thumb `#CBD5E1` (hover `#94A3B8`).

## Aset Merek (`public/ui/`)

Aset asli tidak boleh diubah/ditimpa:

- `logo Oceanic Sails.png` -> emblem kompas (dipakai `OceanicEmblem`).
- `Oceanic Sails.png` -> wordmark kaligrafi dua baris (dipakai `OceanicWordmark`).
- `batik-login.png`, `Batik coral.png` -> latar batik.
- `Peta.png`, `Radar.png`, `Rute.png`, `Rute dan peta.png`, `Mercusuar Apung.png` -> gambar referensi/ilustrasi.
- `Kapal berlayar.png`, `Kapal bersiap.png`, `Kapal bongkar muat.png`, `Tanda bahaya.png`, `Data master.png`, `Data tangkapan, pajak, dan keuangan.png`, `Manajemen karyawan.png`, `Manajemen pelayaran.png` -> ilustrasi kartu.

Aturan rendering merek:

- `OceanicEmblem` mode `white` **wajib** memakai filter SVG sRGB `<feColorMatrix>` dengan ID unik dari `useId()`; **jangan** memakai CSS `brightness-0 invert` karena logo memiliki lingkaran latar putih buram di bagian dalam.
- `OceanicWordmark` memasang gambar diputar `-90deg` dengan `translate(1.17%, 1.35%)`, `overflow-visible`, `maxWidth: none` agar huruf tidak terpotong.
- Background batik login memakai PNG biru asli pada `opacity-10` (tanpa invert putih).
- Gambar statis dirender dengan `<img>` biasa (bukan `next/image`) dan komentar `eslint-disable-next-line @next/next/no-img-element` bila perlu; ini disengaja untuk mempertahankan aset asli.

## Panduan Konsistensi UI

- Gunakan Bahasa Indonesia untuk seluruh teks UI; hindari karakter em dash.
- Pertahankan pola kartu: `rounded-[14px] bg-white border border-[#E5EAF2]` dan padding ringkas (`p-4`/`p-4 sm:p-5`).
- Dashboard memakai rasio `45fr / 55fr` (SOS vs Cuaca) dan `64fr / 36fr` (Log Aktivitas vs Pengguna Aktif).
- Tiga desain acuan (Login, Dashboard, Manajemen Akun) tidak boleh ditambah/dikurangi elemen UI-nya kecuali diminta eksplisit.
- Ikon ditulis sebagai SVG inline (mis. `NavIcon` di `admin-shell.tsx`).
- Tombol/tautan wajib memiliki aksi nyata (`Link`, `router.push`, atau handler).
