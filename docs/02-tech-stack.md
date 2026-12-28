# 02 - Tech Stack

## Dependensi Runtime (`package.json`)

| Paket | Versi | Fungsi |
| --- | --- | --- |
| `next` | `16.4.6` | Framework React full-stack (App Router, Route Handler, Turbopack) |
| `react` | `19.3.0` | Library UI |
| `react-dom` | `19.3.0` | Renderer DOM React |
| `mysql2` | `^3.26.6` | Driver MySQL, dipakai via `mysql2/promise` |

## Dependensi Pengembangan

| Paket | Versi | Fungsi |
| --- | --- | --- |
| `tailwindcss` | `4.3.3` | Utility CSS v4 |
| `@tailwindcss/turbopack` | `4.3.3` | Loader CSS Tailwind untuk Turbopack |
| `typescript` | `^5` | Bahasa dan type checker |
| `eslint` | `^9` | Linter |
| `eslint-config-next` | `16.4.6` | Aturan lint Next.js |
| `@types/node` | `^20` | Tipe Node.js |
| `@types/react`, `@types/react-dom` | `^19` | Tipe React |

## Infrastruktur dan Layanan

| Komponen | Teknologi | Catatan |
| --- | --- | --- |
| Runtime | Node.js 20+ | Disarankan versi LTS |
| Database | MySQL `8.4.3` (Laragon) | Host default `127.0.0.1:3306` |
| DB client | `mysql2/promise` connection pool | Pool singleton di `src/lib/db.ts` |
| Auth hash | `node:crypto` `scryptSync` | Salt acak 16 byte, key 64 byte |
| Sesi | Tabel `admin_sessions` + cookie | Cookie `os_session`, `httpOnly`, `sameSite: lax` |
| Styling | Tailwind CSS v4 + CSS kustom | Animasi di `src/app/globals.css` |
| Aset statis | Folder `public/ui/` | Logo, wordmark, batik, ilustrasi |

## Konfigurasi Next.js (`next.config.ts`)

```ts
const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["*.trycloudflare.com"],
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders }, // CSP, X-Frame-Options, nosniff, HSTS, dll.
      {
        source: "/api/(.*)",
        headers: [{ key: "Cache-Control", value: "no-store, no-cache, must-revalidate, private" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};
```

Implikasi utama:

- `poweredByHeader: false` dan `headers()`: menonaktifkan header `X-Powered-By`, memasang **Content Security Policy (CSP)**, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Strict-Transport-Security` (produksi), serta `Cache-Control: no-store` untuk `/api/*` (detail di [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md)).
- `cacheComponents: true` (Next.js 16): Route Handler `GET` yang membaca database wajib memanggil `await connection()` dari `next/server`. Route dinamis yang memakai `useParams()` di komponen klien dibungkus `<Suspense>`.
- `partialPrefetching: true`: prefetch parsial untuk navigasi.
- `allowedDevOrigins: ["*.trycloudflare.com"]`: mengizinkan aset dev dan WebSocket HMR (`/_next/hmr`) diakses lewat hostname Cloudflare Quick Tunnel. Tanpa ini dev server membalas `Unauthorized` pada upgrade WebSocket sehingga HMR gagal di balik tunnel. Wildcard `*` cocok untuk tepat satu label hostname (contoh `xxx-yyy.trycloudflare.com`).
- `turbopack.rules`: semua `*.css` diproses oleh loader `@tailwindcss/turbopack`.

## Konfigurasi TypeScript (`tsconfig.json`)

- `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`.
- Alias path `@/*` -> `./src/*`.
- `target: "ES2017"`, `lib: ["dom", "dom.iterable", "esnext"]`.

## Skrip npm

| Skrip | Perintah | Fungsi |
| --- | --- | --- |
| `dev` | `next dev` | Server pengembangan di `http://localhost:3000` |
| `build` | `next build` | Build produksi |
| `start` | `next start` | Menjalankan hasil build produksi |
| `lint` | `eslint` | Pemeriksaan lint |
| `db:setup` | `node scripts/init-db.mjs` | Inisialisasi database, kolom tambahan, dan seed |

Catatan Windows PowerShell: bila `npm.ps1` terblokir execution policy, jalankan lewat `cmd /c "npm run lint && npm run build"`.

## Variabel Environment

Contoh di `.env.example`, disalin ke `.env.local` (diabaikan Git):

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=oceanic_sails_admin

# Opsional untuk MySQL cloud/serverless (mis. Vercel + TiDB Cloud / Aiven)
DB_SSL=false
# DB_SSL_REJECT_UNAUTHORIZED=true
# DB_POOL_LIMIT=5
```

Dibaca oleh:

- `src/lib/db.ts` (koneksi pool singleton di `globalThis`, TLS kondisional via `DB_SSL`, dan batas koneksi default `5` saat berjalan di `VERCEL` atau `10` secara lokal).
- `scripts/init-db.mjs` (membaca `.env.local` manual tanpa library `dotenv`, mendukung `DB_SSL`).

## Aplikasi Mobile (`mobile_app/`)

| Paket / Komponen | Versi / Konfigurasi | Fungsi |
| --- | --- | --- |
| Flutter / Dart | `3.47.5` / `3.13.4` | Framework aplikasi mobile (`id.oceanicsails.oceanic_sails_mobile`) |
| `go_router` | `^18.2.1` | Routing deklaratif 38 layar dengan transisi `oceanicPage` |
| `qr_flutter` | `^4.1.0` | Pembangkit QR Laik Laut |
| `http` | `^1.7.0` | Klien HTTP HTTPS-only ke API Next.js |
| `AndroidKeyStore` | AES-256-GCM (`MainActivity.kt`) | Enkripsi token Bearer tanpa plugin eksternal tambahan |
| R8 & Dart obfuscate | `isMinifyEnabled`, `isShrinkResources`, `--obfuscate` | Pengecilan & obfuscation build release Android |

## Yang Tidak Ada dalam Stack

- Tidak ada ORM (Prisma/Drizzle), query builder, atau framework migrasi.
- Tidak ada state manager global (Redux/Zustand/TanStack Query); state memakai `useState`/`useMemo` lokal.
- Tidak ada library UI komponen (MUI/Shadcn/Radix); seluruh UI memakai Tailwind dan SVG kustom.
- Tidak ada library ikon; ikon ditulis sebagai SVG inline.
- Tidak ada library peta (Leaflet/Mapbox); peta/radar adalah SVG kustom.
- Tidak ada library grafik (Recharts/Chart.js); grafik/sparkline berupa SVG/CSS manual.
- Tidak ada library email/OCR/upload file; semuanya simulasi UI.
- Tidak ada framework test dan tidak ada folder test.
