# 04 - Struktur Proyek

## Pohon Direktori

```text
.
├── README.md                                  # Panduan instalasi tim (root)
├── dokumentasi.md                             # Dokumentasi ringkas lama (root)
├── docs/                                      # Dokumentasi modular ini
├── package.json                               # Dependensi & skrip npm
├── next.config.ts                             # cacheComponents, CSP & HTTP security headers, turbopack CSS loader
├── tsconfig.json                              # TypeScript strict + alias @/* -> src/*
├── eslint.config.mjs                          # Konfigurasi ESLint 9 + eslint-config-next
├── .env.example                               # Template variabel environment MySQL
├── .env.local                                 # Konfigurasi lokal (tidak di-commit)
├── database/
│   └── oceanic_sails_admin.sql                # Skema kanonik 24 tabel + seed awal
├── scripts/
│   └── init-db.mjs                            # Inisialisasi DB, migrasi kolom crew_accounts, seed profil
├── mobile_app/                                # Aplikasi Flutter Mobile Oceanic Sails (38 rute, ikon adaptif, motion ringan, AndroidKeyStore AES-256-GCM, R8 + obfuscate)
├── public/
│   └── ui/                                    # Aset merek & ilustrasi asli (jangan ditimpa)
└── src/
    ├── proxy.ts                               # Guard sesi rute/API + proteksi CSRF Origin untuk mutasi API
    ├── app/
    │   ├── favicon.ico                        # Favicon multi-ukuran (16/32/48px) logo Oceanic Sails
    │   ├── icon.png                           # Ikon tab browser 192x192 (latar bulat putih)
    │   ├── apple-icon.png                     # Ikon bookmark iOS 180x180
    │   ├── layout.tsx                         # Root layout + metadata
    │   ├── template.tsx                       # Wrapper animasi transisi rute
    │   ├── globals.css                        # Tailwind v4 + keyframes/utilitas animasi
    │   ├── page.tsx                           # "/" -> LoginScreen
    │   ├── login/page.tsx                     # "/login" -> LoginScreen
    │   ├── dashboard/page.tsx                 # Dashboard pemantauan
    │   ├── radar-kapal/page.tsx               # Monitoring radar kapal
    │   ├── live-maps/page.tsx                 # Monitoring live maps
    │   ├── sos-insiden/
    │   │   ├── page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       └── kirim-bantuan/page.tsx
    │   ├── manage-pelayaran/
    │   │   ├── page.tsx
    │   │   ├── buat/page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       └── kirim/page.tsx
    │   ├── izin-berlayar/
    │   │   ├── page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       ├── disetujui/page.tsx
    │   │       └── ditolak/page.tsx
    │   ├── laporan-tangkapan/
    │   │   ├── page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       └── perhitungan/page.tsx
    │   ├── isi-bbm/
    │   │   ├── page.tsx
    │   │   └── [id]/page.tsx
    │   ├── modal-operasional/
    │   │   └── page.tsx
    │   ├── laporan-keuangan/
    │   │   └── page.tsx
    │   ├── data-kapal/
    │   │   ├── page.tsx
    │   │   ├── tambah/page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       └── edit/page.tsx
    │   ├── mercusuar-apung/
    │   │   ├── page.tsx
    │   │   ├── tambah/page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       └── edit/page.tsx
    │   ├── manajemen-akun/
    │   │   ├── page.tsx
    │   │   ├── tambah/page.tsx
    │   │   └── [id]/
    │   │       ├── page.tsx
    │   │       ├── edit/page.tsx
    │   │       └── berhasil/page.tsx
    │   ├── pengaturan/
    │   │   ├── page.tsx
    │   │   ├── perangkat/page.tsx
    │   │   ├── satelit/page.tsx
    │   │   └── cuaca/page.tsx
    │   └── api/
    │       ├── health/route.ts
    │       ├── auth/login/route.ts
    │       ├── auth/logout/route.ts
    │       ├── auth/me/route.ts
    │       ├── dashboard/route.ts
    │       ├── settings/route.ts
    │       ├── modules/[module]/route.ts
    │       ├── mobile/
    │       │   ├── auth/login/route.ts
    │       │   ├── auth/logout/route.ts
    │       │   ├── auth/change-password/route.ts
    │       │   └── sync/route.ts
    │       └── accounts/
    │           ├── route.ts
    │           └── [id]/route.ts
    ├── components/
    │   ├── admin-shell.tsx                    # Layout admin (sidebar, topbar, drawer, logout)
    │   ├── brand-assets.tsx                   # OceanicEmblem, OceanicWordmark
    │   ├── login-screen.tsx                   # Layar login proporsional 1920x1200 + mobile
    │   ├── account-form.tsx                   # Form bersama Tambah/Edit Akun
    │   ├── vessel-form.tsx                    # Form bersama Tambah/Edit Kapal (7 bagian)
    │   ├── buoy-form.tsx                      # Form bersama Tambah/Edit Mercusuar (5 bagian)
    │   ├── buoy-illustration.tsx              # Ilustrasi mercusuar apung SVG
    │   ├── ship-illustration.tsx              # Ilustrasi kapal SVG
    │   ├── live-maps-canvas.tsx               # Renderer peta maritim SVG interaktif
    │   ├── live-maps-data.ts                  # Dataset kapal, rute, mercusuar, dermaga, peringatan
    │   ├── sos-data.ts                        # Dataset insiden SOS, log, penerima bantuan
    │   ├── sos-dispatch-map.tsx               # Peta bantuan SVG animasi rute
    │   ├── schedule-data.ts                   # Dataset jadwal pelayaran, opsi kapal/kru, kalender
    │   ├── schedule-route-map.tsx             # Peta rute tangkap & TrawlerBoatSvg
    │   ├── permit-data.ts                     # Store MySQL izin berlayar, syarat, awak, QR, status ditolak
    │   ├── catch-report-data.ts               # Dataset laporan tangkapan, scan tangki, pajak
    │   ├── fuel-data.ts                       # Store MySQL isi BBM, SPBN, rekap reimburse
    │   ├── fuel-spbn-map.tsx                  # Peta skematik Pelabuhan Cilacap & SPBN SVG
    │   ├── fuel-ui.tsx                        # Proof cards, stepper reimburse, badge, toast
    │   ├── capital-data.ts                    # Store MySQL Modal Operasional (7 tab)
    │   ├── capital-pie-chart.tsx              # Pie chart SVG komposisi modal
    │   ├── analytics-data.ts                  # Dataset 4 tab Laporan & Statistik
    │   ├── analytics-charts.tsx               # Grafik area/kumulatif/bar & peta zona SVG
    │   ├── vessel-data.ts                     # Store MySQL kapal, dokumen, pelacak, riwayat, awak
    │   ├── buoy-data.ts                       # Store MySQL mercusuar apung, sinyal, kapal terhubung, inspeksi
    │   ├── settings-data.ts                   # Store MySQL pengaturan sistem & integrasi
    │   └── settings-ui.tsx                    # SettingsToggle, SettingsSubpageBar, SettingsToast
    └── lib/
        ├── db.ts                              # Pool mysql2, queryRows, execSql, recordActivity
        ├── auth.ts                            # hashSecret, verifySecret, sesi admin, getSessionAdmin
        ├── mobile-auth.ts                     # crew_sessions SHA-256, rate limit, RBAC guard mobile
        ├── session-store.ts                   # SESSION_COOKIE_NAME, AdminUser, getAdminBySessionToken
        ├── api-auth.ts                        # getAuthenticatedAdmin, unauthorizedResponse (guard API)
        ├── security.ts                        # Validasi input server, anti-prototype-pollution, anti-XSS URL, anti-SSRF
        ├── csv.ts                             # Sanitasi sel & pembangun CSV aman (anti CSV Formula Injection)
        ├── module-client.ts                   # Helper fetch/post/delete untuk /api/modules/[module]
        └── account-types.ts                   # Tipe akun, DEFAULT_DOCUMENTS, helper kelengkapan
```

## Tanggung Jawab Berkas Kunci

| Berkas | Peran | Catatan perubahan |
| --- | --- | --- |
| `src/lib/db.ts` | Pool singleton MySQL + helper query | Pool disimpan di `globalThis.__oceanicMysqlPool` saat non-produksi |
| `src/lib/auth.ts` | Hash/verify scrypt, create/delete session, `getSessionAdmin` | Cookie dibaca via `cookies()` dari `next/headers`; validasi token didelegasikan ke `session-store.ts` |
| `src/lib/mobile-auth.ts` | Sesi mobile `crew_sessions` (`SHA-256` hash), rate limiter login, `getAuthenticatedCrew` | Auto-create tabel idempoten; terpisah dari sesi admin |
| `src/lib/session-store.ts` | `SESSION_COOKIE_NAME`, tipe `AdminUser`, `getAdminBySessionToken` | Dipakai bersama oleh `auth.ts` (Route Handler) dan `proxy.ts` (guard global) |
| `src/lib/api-auth.ts` | `getAuthenticatedAdmin()`, `unauthorizedResponse()` | Guard lapis kedua di Route Handler terproteksi (mengembalikan 401 JSON) |
| `src/lib/security.ts` | Validasi body JSON, panjang payload, enum, ID aman, email, URL gambar anti-XSS, URL eksternal anti-SSRF | Dipakai oleh seluruh Route Handler mutasi & parameter dinamis |
| `src/lib/csv.ts` | `sanitizeCsvCell`, `buildSafeCsv` | Menetralkan karakter awal formula (`=`, `+`, `-`, `@`) pada seluruh ekspor CSV |
| `src/proxy.ts` | Proxy Next.js 16: validasi sesi per request, proteksi CSRF Origin pada mutasi `/api/*`, redirect halaman ke `/login`, 401 untuk API, redirect pengguna login dari `/` & `/login` ke `/dashboard`, daftar `PUBLIC_PATHS` | Matcher mengecualikan `_next/`, `ui/`, ikon/gambar. Tambah rute publik baru ke `PUBLIC_PATHS` |
| `src/lib/account-types.ts` | Kontrak tipe `AccountSummary`, `FullAccountProfile`, dokumen default, kelengkapan | Dipakai API dan UI akun |
| `src/components/admin-shell.tsx` | Navigasi utama seluruh halaman admin | Tambah menu baru di `NAV_GROUPS` + union `activeHref` |
| `src/app/api/accounts/route.ts` | GET daftar + nextCodes, POST buat akun | Kode akun otomatis dihitung di sini |
| `src/app/api/accounts/[id]/route.ts` | GET detail, PATCH 4 aksi, DELETE | `RouteContext<"/api/accounts/[id]">` |
| `src/app/api/dashboard/route.ts` | GET agregat dashboard, PATCH verifikasi status | Status enum divalidasi manual |
| `src/components/login-screen.tsx` | UI + submit login, redirect ke `/dashboard` | Layout Figma 1920x1200 dengan skala `--s` |
| `database/oceanic_sails_admin.sql` | Sumber kebenaran skema & seed | Dipakai langsung oleh `npm run db:setup` |
| `scripts/init-db.mjs` | Eksekusi SQL, pastikan kolom `crew_accounts`, seed profil kaya | Tidak memakai `dotenv`, parser `.env.local` manual |

## Konvensi Penamaan

- Folder rute memakai kebab-case Bahasa Indonesia: `radar-kapal`, `sos-insiden`, `manage-pelayaran`, `izin-berlayar`, `laporan-tangkapan`, `isi-bbm`, `modal-operasional`, `laporan-keuangan`, `data-kapal`, `mercusuar-apung`, `manajemen-akun`, `pengaturan`.
- ID entitas UI: `JDW-*` (jadwal), `IZN-*` (izin), `LTK-*` (laporan tangkapan), `TR-*` (trip laporan keuangan), `INS-*` (insiden), `KPL-*` (kapal di DB), `GT-*` (kapal di dataset UI), `555-*` (Nahkoda), `333-*` (Kru), `MA-*` (mercusuar apung).
- Komponen React: PascalCase; data/helper: camelCase; file data statis: `*-data.ts`.
- Warna Tailwind sering ditulis arbitrer dengan hex langsung, mis. `text-[#1668E3]`, `bg-[#F5F7FB]`.

## Folder yang Tidak Boleh Diubah Tanpa Arahan

- `public/ui/` berisi aset gambar asli; jangan ditimpa/dihapus.
- Tiga desain acuan (Login, Dashboard, Manajemen Akun) tidak boleh diubah elemen UI-nya di luar permintaan eksplisit.
