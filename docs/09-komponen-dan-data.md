# 09 - Komponen dan Modul Data

## Komponen Bersama

| Komponen | Berkas | Props / API | Peran |
| --- | --- | --- | --- |
| `AdminShell` | `admin-shell.tsx` | `title: string`, `dateTimeText?: string`, `headerBadge?: string`, `activeHref: "/dashboard" \| "/manajemen-akun" \| "/radar-kapal" \| "/live-maps" \| "/sos-insiden" \| "/manage-pelayaran" \| "/izin-berlayar" \| "/laporan-tangkapan" \| "/isi-bbm" \| "/data-kapal" \| "/mercusuar-apung" \| "/modal-operasional" \| "/laporan-keuangan" \| "/pengaturan"`, `children` | Layout admin: sidebar 208px (desktop), topbar 52px dengan jam/tanggal real-time lokal (`useSyncExternalStore`, format `id-ID`) atau badge periode opsional `headerBadge`, drawer mobile, navigasi dari `NAV_GROUPS`, tombol Keluar, profil admin dari `/api/auth/me` |
| `LoginScreen` | `login-screen.tsx` | - | Layar login desktop 1920x1200 proporsional + mobile; submit ke `/api/auth/login` |
| `OceanicEmblem` | `brand-assets.tsx` | `size: number \| string`, `white?: boolean`, `className?` | Emblem asli `/ui/logo Oceanic Sails.png`; mode putih memakai filter SVG `feColorMatrix` dengan ID unik `useId()` |
| `OceanicWordmark` | `brand-assets.tsx` | `width: number \| string`, `height: number \| string`, `white?: boolean`, `className?` | Wordmark asli `/ui/Oceanic Sails.png` diputar `-90deg` dengan kompensasi `translate(1.17%, 1.35%)` dan `overflow-visible` |
| `AccountForm` | `account-form.tsx` | `mode: "create" \| "edit"`, `initialAccount?`, `initialVessels?` | Form Tambah/Edit Akun lengkap dengan OCR KTP simulasi, generator sandi, dokumen, pratinjau, kelengkapan data, panggilan API |
| `VesselForm` | `vessel-form.tsx` | `mode: "create" \| "edit"`, `initialVessel?` | Form Tambah/Edit Kapal 7 bagian dengan unggah foto kapal (`FileReader` pratinjau langsung, ganti/hapus), pratinjau kartu & kelengkapan; menyimpan ke MySQL (`POST /api/modules/vessels`) lalu redirect |
| `BuoyForm` | `buoy-form.tsx` | `mode: "create" \| "edit"`, `initialBuoy?` | Form Tambah/Edit Mercusuar 5 bagian dengan pemilih titik lokasi peta interaktif, pratinjau kartu & kelengkapan; menyimpan ke MySQL (`POST /api/modules/buoys`) lalu redirect |
| `BuoyIllustration` | `buoy-illustration.tsx` | `active?: boolean`, `className?` | Ilustrasi mercusuar apung SVG |
| `LiveMapsCanvas` | `live-maps-canvas.tsx` | `LiveMapLayers` + props kanvas (mode overview/mini/dock/fullscreen, dsb.) | Renderer peta maritim SVG interaktif untuk `live-maps` dan dashboard |
| `SosDispatchMap` | `sos-dispatch-map.tsx` | `shipName`, penerima terpilih, dsb. | Peta bantuan SVG dengan animasi rute penyelamatan |
| `ScheduleRouteMap` | `schedule-route-map.tsx` | zona/rute, dsb. | Peta Rute Tangkap SVG |
| `TrawlerBoatSvg` | `schedule-route-map.tsx` | ukuran/warna | Ilustrasi kapal nelayan SVG (diekspor dari `schedule-route-map.tsx`) |
| `ShipIllustration` | `ship-illustration.tsx` | - | Ilustrasi kapal SVG tambahan |
| `SettingsToggle` | `settings-ui.tsx` | `checked: boolean`, `onChange`, `label: string` | Switch aksesibel (`role="switch"`) untuk pengaturan aturan, kanal notifikasi, dan integrasi |
| `SettingsSubpageBar` | `settings-ui.tsx` | `active: "satelit" \| "cuaca" \| "perangkat"` | Bar kembali ke `/pengaturan?tab=notifikasi` + pill switcher antar 3 sub-halaman integrasi |
| `SettingsToast` | `settings-ui.tsx` | `message: string \| null`, `onClose` | Notifikasi toast kanan-bawah untuk umpan balik aksi pengaturan |
| `FuelSpbnMap` | `fuel-spbn-map.tsx` | `selectedStation?`, `onSelectStation?`, `onSelectVessel?` | Peta skematik SVG Pelabuhan Cilacap, SPBN terdekat, jarak mil, dan posisi kapal |
| `FuelProofCards`, `FuelReimburseStepper`, `FuelStatusBadge`, `FuelToast` | `fuel-ui.tsx` | props record/stage/status | Kartu bukti Nota/Flowmeter/Foto (normal, peringatan, ditolak), stepper reimburse 4 tahap, badge status, dan toast |

## Modul Data Statis

Semua modul data berada di `src/components/`. Sebagian modul (`vessel-data.ts`, `buoy-data.ts`, `fuel-data.ts`, `capital-data.ts`, `settings-data.ts`) sudah berupa store `useSyncExternalStore` yang terhidrasi & menyimpan mutasi ke MySQL via `/api/modules/*` dan `/api/settings`; konstanta `INITIAL_*` di dalamnya sekaligus dipakai server sebagai data seed otomatis.

### `live-maps-data.ts`

- Tipe: `WaypointDot`, `PositionHistoryItem`, `SailingShipData`, `DockedShipData`, `MapBuoyData`, `WarningHistoryItem`.
- Ekspor: `PORT_POS`, `MAP_BUOYS`, `SAILING_SHIPS` (4 kapal berlayar: KM Samudra Jaya, KM Bahari 07, KM Mutiara, KM Nusantara), `DOCKED_SHIPS` (2 kapal bersandar), `WARNING_HISTORY`.
- Dipakai `app/live-maps/page.tsx`, `components/live-maps-canvas.tsx`, dan dashboard.

### `sos-data.ts`

- Tipe: `IncidentType`, `IncidentStatus` (`Aktif` | `Ditangani` | `Selesai`), `IncidentLogEntry`, `NearbyHelper`, `IncidentRecord`.
- Ekspor: `INITIAL_INCIDENTS` (9 insiden, termasuk `INS-0128` KM Samudra Jaya), `DISPATCH_RECIPIENTS`, `formatElapsed(totalSeconds)`.
- Dipakai halaman `/sos-insiden`, detail, kirim bantuan, dashboard, radar kapal, live maps.

### `schedule-data.ts`

- Tipe: `ScheduleStatus`, `CrewConfirmation`, `ScheduleItem`, `VesselOption`, `SkipperOption`, `CrewOption`, `ZoneOption`.
- Ekspor: `VESSEL_OPTIONS`, `ZONE_OPTIONS`, `SKIPPER_OPTIONS`, `CREW_OPTIONS`, `EMAIL_RECIPIENTS_DRAFT`, `INITIAL_SCHEDULES` (10 jadwal; termasuk `JDW-0046`), `CALENDAR_DAYS` (14 hari), `formatRupiah`.
- Dipakai semua halaman `/manage-pelayaran/**` dan `schedule-route-map.tsx`.

### `permit-data.ts`

- Tipe: `PermitStatus`, `PermitRequirement`, `PermitCrewMember`, `PermitRecord`.
- Ekspor: `INITIAL_PERMITS` (8 pengajuan izin), termasuk 6 syarat, susunan awak, rute, kode QR Laik Laut.
- Dipakai `/izin-berlayar`, `/[id]`, `/[id]/disetujui`.

### `catch-report-data.ts`

- Tipe: `CatchReportStatus`, `TankScanRow`, `SpeciesSummaryRow`, `CatchReportRecord`.
- Ekspor: `MONTHLY_COMPOSITION`, `INITIAL_CATCH_REPORTS` (8 laporan `LTK-0031`..`LTK-0024`), `formatRp(value)`.
- Dipakai `/laporan-tangkapan`, `/[id]`, `/[id]/perhitungan`.

### `capital-data.ts` & `capital-pie-chart.tsx`

- Tipe: `CapitalTabKey`, `CapitalPeriodKey`, `CapitalCategoryRow`, `PieSlice`, `OverviewVesselLeaseRow`, `LeaseDetailRow`, `SalaryDetailRow`, `FuelCapDetailRow`, `MaintenanceDetailRow`, `VoyageCostDetailRow`, `TaxDetailRow`, `CustomExpenseEntry`.
- Ekspor store (`useSyncExternalStore`): `subscribeCapitalStore`, `getCapitalSnapshot`, `getCapitalServerSnapshot`, `addCapitalExpense`.
- Komponen SVG: `CapitalPieChart` (pie chart komposisi modal + legenda).
- Dipakai `/modal-operasional`.

### `analytics-data.ts` & `analytics-charts.tsx`

- Tipe: `AnalyticsTabKey`, `AnalyticsPeriodKey`, `DailyCatchPoint`, `SpeciesStatRow`, `CumulativeFinancePoint`, `VoyageFinanceRow`, `VoyageStatRow`, `IncidentStatRow`.
- Ekspor data & helper: `PERIOD_OPTIONS`, `PERIOD_SCALE`, `DAILY_CATCH_POINTS`, `SPECIES_STATS`, `SHIP_CATCH_STATS`, `ZONE_CATCH_STATS`, `CUMULATIVE_FINANCE_POINTS`, `COST_BREAKDOWN`, `VOYAGE_FINANCE_ROWS`, `MONTHLY_VOYAGES_2026`, `VOYAGE_STAT_ROWS`, `SKIPPERS_ON_DUTY`, `ZONE_SUMMARY_ROWS`, `VOYAGE_REPORT_COMPLETENESS`, `INCIDENT_CATEGORIES_2026`, `INCIDENT_STAT_ROWS`, `RESCUERS_SUMMARY`, `LOSS_BREAKDOWN`, `MONTHLY_INCIDENTS_2026`, `formatRp`, `formatJt`, `downloadCsv`.
- Komponen SVG (`analytics-charts.tsx`): `CatchDailyAreaChart`, `CumulativeFinanceChart`, `MonthlyBarChart`, `VoyageZoneMap`, `IncidentZoneMap`.
- Dipakai `/laporan-keuangan` (`Laporan & Statistik`).

### `vessel-data.ts`

- Tipe: `VesselOperationalStatus`, `VesselDocStatus`, `VesselDocument`, `VesselVoyageRow`, `VesselRecord` (termasuk `photoUrl?: string` untuk foto unggahan).
- Ekspor: `INITIAL_VESSELS` (6 kapal: `GT-15-0298`, `GT-20-0642`, `GT-22-0317`, `GT-18-0421`, `GT-25-0883`, `GT-30-0556`), `subscribeVessels`, `getVesselsSnapshot`, `getVesselsServerSnapshot`, `upsertVesselRecord(vessel)`, `findVesselById(id, vessels?)` (fallback ke kapal pertama), `findVesselIdByName(name, vessels?)` (fallback ke kapal pertama), `formatDecimalId(val)`.
- Dipakai `/data-kapal/**`, `radar-kapal`, `live-maps`, `vessel-form`.

### `buoy-data.ts`

- Tipe: `BuoyOperationalStatus`, `BuoyConnectedShip`, `BuoyInspectionLog`, `BuoyRecord`.
- Ekspor: `INITIAL_BUOYS` (6 unit: `MA-01`..`MA-06`), `subscribeBuoys`, `getBuoysSnapshot`, `getBuoysServerSnapshot`, `upsertBuoyRecord(buoy)`, `addBuoyInspection(buoyId, entry, nextDate)`, `findBuoyById(id, buoys?)`, `formatDecimalComma(val)`.
- Dipakai `/mercusuar-apung/**` dan `buoy-form.tsx`.

### `permit-data.ts`

- Tipe: `PermitStatus`, `PermitRequirement`, `PermitCrewMember`, `PermitRecord` (termasuk metadata `approvedNote`, `rejectedReason`, `rejectedNote`, `rejectedAtText`, `rejectedBy`).
- Ekspor store (`useSyncExternalStore`, sinkron MySQL via `/api/modules/permits`): `INITIAL_PERMITS`, `subscribePermits`, `getPermitsSnapshot`, `getPermitsServerSnapshot`, `findPermitById(id, permits?)`, `approvePermitRecord(id, note?)`, `rejectPermitRecord(id, reason, note?)`, `reopenPermitRecord(id)`.
- Dipakai `/izin-berlayar`, `/izin-berlayar/[id]`, `/izin-berlayar/[id]/disetujui`, dan `/izin-berlayar/[id]/ditolak`.

### `settings-data.ts`

- Tipe: `SettingsTab`, `OperatorRole`, `OperatorStatus`, `OperatorRecord`, `PermissionRow`, `OperatorLogEntry`, `PortInfo`, `AppIdentity`, `EligibilityRules`, `VoyageStandards`, `NotificationChannelRow`, `BackupArchiveInfo`, `BuoyGatewayConfig`, `AiScannerDevice`, `SatelliteConfig`, `SatelliteVessel`, `WeatherConfig`, `WeatherSyncLog`, `SettingsState`.
- Ekspor store (`useSyncExternalStore`): `subscribeSettings`, `getSettingsSnapshot`, `getSettingsServerSnapshot`.
- Ekspor mutasi & helper: `upsertOperator`, `updatePermissions`, `updatePortInfo`, `updateAppIdentity`, `updateEligibilityRules`, `updateVoyageStandards`, `updateNotificationChannels`, `recordBackupNow`, `updateGatewayConfig`, `pingAllBuoyGateways`, `syncScannerDevice`, `updateSatelliteConfig`, `recordSatellitePing`, `updateWeatherConfig`, `recordWeatherTestSync`, `formatRpId`, `downloadCsvFile`.
- Dipakai `/pengaturan`, `/pengaturan/perangkat`, `/pengaturan/satelit`, dan `/pengaturan/cuaca`.

### `fuel-data.ts`

- Tipe: `FuelTabKey`, `FuelPeriodKey`, `FuelStatus`, `FuelReasonCategory`, `FuelChecklistItem`, `FuelRecord`, `SpbnStation`, `VesselTankRow`, `ReimburseRecapRow`, `FuelStoreSnapshot`.
- Ekspor dataset & konstanta: `FUEL_PRICE_LIMIT` (`12000`), `SPBN_STATIONS` (3 SPBN), `VESSEL_TANK_LEVELS` (8 kapal), `REASON_STATS_INITIAL`, `REJECTION_TOP_REASONS`, `HISTORICAL_APPROVED_BATCH`, `INITIAL_FUEL_RECORDS`, `INITIAL_REIMBURSE_RECAP`.
- Ekspor store (`useSyncExternalStore`): `subscribeFuelStore`, `getFuelSnapshot`, `getFuelServerSnapshot`.
- Ekspor mutasi & helper: `approveFuelRecord`, `requestFuelClarification`, `rejectFuelRecord`, `resubmitFuelRecord`, `markFuelDisbursed`, `addManualFuelRecord`, `findFuelRecordById`, `getFuelDetailMeta`, `formatFuelRp`, `formatFuelJt`, `formatFuelL`, `downloadFuelCsv`.
- Dipakai `/isi-bbm`, `/isi-bbm/[id]`, `fuel-ui.tsx`.

### Tipe dan Helper Akun (`src/lib/account-types.ts`)

- Tipe: `AccountDocumentItem`, `AccountVoyageItem`, `AccountActivityItem`, `AccountSummary`, `FullAccountProfile`.
- Ekspor:
  - `DEFAULT_DOCUMENTS`: 5 dokumen (3 Wajib: Buku Pelaut, Sertifikat Keahlian, BPJS Ketenagakerjaan; 2 Opsional: Kartu Keluarga, NPWP).
  - `JOB_TITLES_BY_ROLE`: daftar jabatan per peran.
  - `makeInitials(fullName)`: maksimal 2 huruf awal.
  - `generateInitialPassword()`: format `OsXX-XXXX-XXX` dari alfabet tanpa karakter mirip.
  - `computeAccountCompleteness(input)`: 7 item checklist kelengkapan data -> `{ completed, total, items }`.
- Dipakai Route Handler akun dan UI akun.

## Pola Form

### `AccountForm`

- Mode `create` dan `edit` berbagi satu komponen; `useRouter` untuk navigasi setelah simpan.
- Saat mount: `GET /api/accounts` untuk `vessels` dan `nextCodes`.
- Submit `create`: `POST /api/accounts` -> redirect `/manajemen-akun/[id]/berhasil`.
- Submit `edit`: `PATCH /api/accounts/[id]` dengan `action: "edit"` -> redirect `/manajemen-akun/[id]`.
- Aksi keamanan di form edit memakai `PATCH /api/accounts/[id]` (`reset_password`, `send_email`, `toggle_status`).
- Perhitungan pratinjau & kelengkapan memakai helper di `account-types.ts`.

### `VesselForm`

- Mode `create` dan `edit`; menerima `initialVessel` untuk mode edit.
- 7 bagian: foto & identitas kapal (input unggah foto JPG/PNG/WebP maks. 5 MB via klik atau drag-and-drop dengan `FileReader`, tombol ganti & hapus foto), klasifikasi & pangkalan, dimensi & kapasitas, permesinan & peralatan, kepemilikan, dokumen & izin, perangkat pelacak; panel pratinjau kartu dan kelengkapan.
- Submit memvalidasi nama & nomor registrasi, menyimpan ke MySQL melalui `upsertVesselRecord` (`POST /api/modules/vessels`), menampilkan toast, lalu `router.push("/data-kapal/<id>")`.

## Pola Halaman Dinamis

Halaman dengan `useParams()` dipisah menjadi dua komponen:

```tsx
"use client";
function DetailContent() {
  const params = useParams<{ id: string }>();
  // ...
}
export default function DetailPage() {
  return (
    <Suspense fallback={<AdminShell ...><div>Memuat...</div></AdminShell>}>
      <DetailContent />
    </Suspense>
  );
}
```

Fallback `Suspense` sebaiknya memakai `AdminShell` dengan `title`/`activeHref` yang sama agar layout tidak meloncat. `useParams` dibaca dengan `params?.id ?? "<default>"` lalu `decodeURIComponent`.

## Pola Ekspor CSV

Halaman daftar (Manajemen Akun, Manajemen Pelayaran, SOS, Izin Berlayar, Laporan Tangkapan, Data Kapal, Laporan Keuangan) membangun string CSV dari data yang sedang tampil, membuat `Blob` bertipe `text/csv;charset=utf-8;`, lalu memicu unduhan lewat anchor `<a download="...">`. Tidak ada endpoint ekspor di server. Halaman Laporan Keuangan memakai tombol berlabel Excel (`.xlsx`) namun mengunduh CSV kompatibel Excel (`laporan-keuangan-desember-2026.csv`, `slip-bagi-hasil-<TR>.csv`), dan tombol PDF memakai `window.print()`.

## Pola Timer dan Animasi

- Timer berjalan (SOS, radar, live maps trace playback) memakai `setInterval` di `useEffect` dengan cleanup.
- Fullscreen layar penuh memakai state `isFullscreen` + `document.documentElement.requestFullscreen()` dan listener `Escape`/`fullscreenchange`.
- Toast lokal memakai `setTimeout` pembersihan (mis. 3200 ms di radar) dengan cleanup state.
