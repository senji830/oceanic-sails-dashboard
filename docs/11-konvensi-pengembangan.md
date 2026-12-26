# 11 - Konvensi Pengembangan

Aturan ini merangkum konvensi proyek dan pola kode aktual. Ikuti saat menambah atau mengubah fitur.

## Next.js 16 dan React 19

1. **`cacheComponents: true` aktif**:
   - Setiap Route Handler `GET` yang membaca database atau data dinamis **wajib** memanggil `await connection()` dari `next/server` di awal handler (contoh: `api/health`, `api/auth/me`, `api/dashboard`, `api/accounts`, `api/accounts/[id]`). Tanpa ini route dapat di-prerender saat build dan error.
   - Komponen klien yang memakai `useParams()` pada route dinamis **wajib** dibungkus `<Suspense fallback={...}>`.
2. **Tidak memakai `usePathname()` di `AdminShell`**: `AdminShell` juga dipakai di dalam fallback `Suspense`, jadi gunakan prop deterministik `activeHref` dan `title` (dipakai sebagai `key` animasi rute).
3. **Route Handler dinamis** memakai tipe `RouteContext<"/api/accounts/[id]">` dan `await ctx.params`.
4. **Hindari `setState` sinkron di dalam `useEffect`** (aturan React 19 `react-hooks/set-state-in-effect`). Gunakan pola `fetch(...).then(...)` dengan flag cleanup `let active = true; ... return () => { active = false; };` seperti di dashboard, radar, dan daftar akun. Untuk error di `.catch`, cukup `catch(() => {})`.
5. **Client Component** ditandai `"use client"` di baris pertama. Halaman yang hanya merender komponen klien bersama (mis. `/manajemen-akun/tambah`, `/data-kapal/tambah`, `/`) boleh berupa Server Component tipis.
6. **Metadata** hanya di `src/app/layout.tsx` (`title`, `description`); halaman belum mendefinisikan metadata sendiri.
6. **Route Handler GET yang membaca DB wajib `await connection()`** (sudah tercakup di atas). Untuk semua handler terproteksi, panggil guard sesi (`getAuthenticatedAdmin()` -> `unauthorizedResponse()`) dari `@/lib/api-auth`; daftar rute/endpoint publik dikelola di `PUBLIC_PATHS` pada `src/proxy.ts`.
7. **Jangan menambah dependency baru tanpa alasan kuat**; proyek sengaja tanpa library UI/peta/grafik/ORM.
8. **awas aturan lint Next 16**: `<img>` biasa memicu `@next/next/no-img-element`; jika disengaja tambahkan komentar eslint-disable pada baris sebelumnya (pola yang sudah dipakai di `login-screen.tsx` dan `brand-assets.tsx`).

## Database dan API

1. Gunakan `queryRows<T>` dan `execSql` dari `@/lib/db` dengan placeholder `?`; jangan pernah menyusun SQL dengan interpolasi string (`${...}`).
2. Validasi seluruh body/parameter di Route Handler menggunakan helper `@/lib/security` (`readJsonObject`, `requireText`, `requireSafeId`, `requireEnum`, `assertSafeImageUrl`, `assertSafeExternalUrl`) dan kembalikan error `500`/`503` generik tanpa membocorkan detail MySQL internal.
3. Untuk semua fitur ekspor CSV di klien, gunakan `buildSafeCsv` / `sanitizeCsvCell` dari `@/lib/csv` untuk mencegah CSV formula injection.
4. Tipe baris database dibuat sebagai `interface XxxRow extends RowDataPacket`.
3. Konversi `TINYINT(1)` ke boolean di response API.
4. Catat aksi tulis penting dengan `recordActivity(actor, activity, category)` (non-fatal, error diabaikan).
5. Untuk aksi akun, tambahkan juga entri ke `account_activity_logs` dengan `account_code` terkait.
6. Skema baru/changed: perbarui `database/oceanic_sails_admin.sql` **dan** bila perlu `CREW_EXTRA_COLUMNS`/`seedRichProfiles` di `scripts/init-db.mjs`. Belum ada framework migrasi; pertimbangkan menambah migrasi eksplisit untuk produksi.
7. Operasi multi-tabel belum memakai transaksi; bila menambah operasi yang harus atomik, ambil koneksi dari `db.getConnection()` dan gunakan `beginTransaction/commit/rollback`.
8. Kode error MySQL dicek lewat `(error as { code?: string }).code` (contoh `ER_DUP_ENTRY`, `ECONNREFUSED`).

## Aturan UI dan Desain

1. **Jangan mengubah atau menimpa gambar/logo asli** di `public/ui/`.
2. **Jangan menambah/menghapus elemen UI** di luar 3 desain acuan (Login, Dashboard, Manajemen Akun) kecuali diminta eksplisit.
3. **Rendering aset merek** ikuti aturan di [10-desain-ui-dan-motion.md](./10-desain-ui-dan-motion.md) (`feColorMatrix` untuk emblem putih, rotasi wordmark, batik opacity 10).
4. **Tidak boleh ada karakter em dash** pada teks UI di `src/`.
5. Utamakan kelas utilitas Tailwind yang konsisten dengan halaman sekitar (hex arbitrer, `rounded-[14px]`, border `#E5EAF2`).
6. Semua animasi baru harus menghormati `prefers-reduced-motion` dan memakai `animation-fill-mode: backwards` dengan akhir `transform: none`.
7. Jangan hinggalkan tombol navigasi tanpa `Link` atau handler valid.

## Aturan Penyesuaian Alur saat Menambah Fitur

Ikuti langkah berikut saat menambah atau mengubah fitur:

1. Perbarui `NAV_GROUPS` dan union type `activeHref` di `src/components/admin-shell.tsx` (ganti anchor `/dashboard#...` ke rute baru, samakan label sidebar dengan judul halaman).
2. Perbarui tombol/tautan terkait di `src/app/dashboard/page.tsx` dan halaman lain yang sebelumnya merujuk anchor `/dashboard#...` atau hanya menampilkan toast.
3. Pastikan ID entitas lintas modul (`JDW-*`, `IZN-*`, `LTK-*`, `INS-*`) selalu sinkron antar file data (`schedule-data.ts`, `permit-data.ts`, `catch-report-data.ts`, `sos-data.ts`) dan tautan dinamis memakai field ID dari objek data, bukan hardcode yang berbeda.
4. Perbarui dokumentasi terkait di `docs/` bila perilaku/skema/rute berubah.

## Pemeriksaan Sebelum Commit

Jalankan dari root proyek:

```bash
npm run lint
npm run build
```

Di Windows PowerShell bila `npm.ps1` diblokir execution policy:

```powershell
cmd /c "npm run lint && npm run build"
```

Build harus lolos dengan `cacheComponents: true`; error seperti "Route ... used `cookies` without `await connection()`" atau "`useParams()` should be wrapped in a Suspense boundary" menandakan konvensi di atas dilanggar.

## Gaya Penulisan Kode

- TypeScript strict, hindari `any`; gunakan tipe eksplisit untuk response API (pola `as { ok?: boolean; ... } | null` di halaman).
- Komentar kode umumnya berbahasa Inggris singkat (mis. `// Keep fallback data if DB is unreachable`), teks UI berbahasa Indonesia.
- Komponen fungsional + hooks; tidak ada class component.
- Ekspor bernama untuk komponen bersama; `export default` untuk page Next.js.
- Penamaan handler: `handleSubmit`, `handleLogin`, `loadDashboard`, `updateDashboardItem`, dsb.
- Format angka/rupiah memakai helper modul data (`formatRupiah`, `formatRp`) atau `toLocaleString("id-ID")`.
