export type SettingsTabKey = "akses" | "pelabuhan" | "aturan" | "notifikasi";

export type OperatorRole =
  | "Super Admin"
  | "Operator Dermaga"
  | "Petugas TPI & Keuangan";

export interface OperatorAccount {
  id: string;
  name: string;
  email: string;
  role: OperatorRole;
  lastLogin: string;
  status: "Aktif" | "Nonaktif";
}

export interface PermissionMatrixRow {
  id: string;
  label: string;
  superAdmin: boolean;
  operatorDermaga: boolean;
  petugasTpi: boolean;
}

export interface OperatorActivityLog {
  id: string;
  title: string;
  meta: string;
  time: string;
}

export interface PortInfoSettings {
  name: string;
  codeAndWpp: string;
  centerCoords: string;
  defaultRadius: string;
  address: string;
  vhfAndSar: string;
}

export interface AppIdentitySettings {
  appName: string;
  subtitle: string;
  certificateFormat: string;
  timezoneAndUnit: string;
  logoPreviewUrl: string;
  logoFileName: string;
}

export interface EligibilityRulesSettings {
  sipiReminderDays: number;
  crewDocsReminderDays: number;
  lockScheduleOnExpiringSipi: boolean;
  lockManifestOnExpiredDocs: boolean;
  showWeatherWarningOver2m: boolean;
}

export interface VoyageStandardsSettings {
  minFuelReservePct: number;
  iceRatioKg: number;
  freshWaterPerCrewL: number;
  dailyConsumptionRp: number;
}

export interface NotificationChannelRow {
  id: string;
  title: string;
  desc: string;
  email: boolean;
  instantMsg: boolean;
}

export interface GatewaySettings {
  protocolFreq: string;
  defaultRadiusKm: string;
  offlineTimeoutMin: string;
  lowBatteryPct: string;
  autoMarkOfflineRadius: boolean;
  modelVersion: string;
  minAiConfidencePct: string;
  autoSubtractWaterIce: boolean;
  protectedSpeciesAlert: boolean;
  allowManualFallback: boolean;
}

export interface ScannerDeviceRow {
  id: string;
  vesselName: string;
  label: string;
  detail: string;
  synced: boolean;
}

export interface SatelliteSettings {
  satelliteId: string;
  coverageArea: string;
  endpointUrl: string;
  accessToken: string;
  gpsInterval: string;
  sosPriority: string;
  autoFailoverBuoyOffline: boolean;
  syncOfflineQueue: boolean;
}

export interface WeatherSettings {
  endpointUrl: string;
  areaCode: string;
  fetchInterval: string;
  apiKey: string;
  cautionWaveM: string;
  dangerWaveM: string;
  maxWindKn: string;
  minVisibilityKm: string;
  syncWaveChartDashboard: boolean;
  suggestBroadcastOnCaution: boolean;
}

export interface WeatherSyncLogRow {
  id: string;
  timestamp: string;
  summary: string;
  statusCode: string;
}

export interface SettingsStoreState {
  operators: OperatorAccount[];
  permissions: PermissionMatrixRow[];
  operatorLogs: OperatorActivityLog[];
  portInfo: PortInfoSettings;
  appIdentity: AppIdentitySettings;
  eligibilityRules: EligibilityRulesSettings;
  voyageStandards: VoyageStandardsSettings;
  notificationChannels: NotificationChannelRow[];
  lastBackupText: string;
  gateway: GatewaySettings;
  scannerDevices: ScannerDeviceRow[];
  satellite: SatelliteSettings;
  weather: WeatherSettings;
  weatherSyncLogs: WeatherSyncLogRow[];
  lastSatPing: string;
  lastGatewayPing: string;
  lastWeatherSyncTime: string;
}

export const DEFAULT_VOYAGE_STANDARDS: VoyageStandardsSettings = {
  minFuelReservePct: 15,
  iceRatioKg: 0.75,
  freshWaterPerCrewL: 12,
  dailyConsumptionRp: 65000,
};

export const INITIAL_SETTINGS_STATE: SettingsStoreState = {
  operators: [
    {
      id: "ADM-01",
      name: "Admin Utama",
      email: "admin.cilacap@oceanicsails.id",
      role: "Super Admin",
      lastLogin: "Hari ini · 19.15 WIB",
      status: "Aktif",
    },
    {
      id: "OPR-02",
      name: "Raka Pratama",
      email: "raka.dermaga@oceanicsails.id",
      role: "Operator Dermaga",
      lastLogin: "Hari ini · 18.42 WIB",
      status: "Aktif",
    },
    {
      id: "OPR-03",
      name: "Nadia Kusuma",
      email: "nadia.tpi@oceanicsails.id",
      role: "Petugas TPI & Keuangan",
      lastLogin: "Kemarin · 16.20 WIB",
      status: "Aktif",
    },
  ],
  permissions: [
    {
      id: "perm-permit",
      label: "Konfirmasi Izin Berlayar & Terbitkan E-Sertifikat",
      superAdmin: true,
      operatorDermaga: true,
      petugasTpi: false,
    },
    {
      id: "perm-sos",
      label: "Koordinasi Bantuan & Tutup Kasus SOS",
      superAdmin: true,
      operatorDermaga: true,
      petugasTpi: false,
    },
    {
      id: "perm-finance",
      label: "Verifikasi Bongkar Muat, Modal & Laporan Keuangan",
      superAdmin: true,
      operatorDermaga: false,
      petugasTpi: true,
    },
    {
      id: "perm-master",
      label: "Ubah Data Master, Tarif & Pengaturan Sistem",
      superAdmin: true,
      operatorDermaga: false,
      petugasTpi: false,
    },
  ],
  operatorLogs: [
    {
      id: "log-1",
      title: "ADM-01 menerbitkan E-Sertifikat Laik Laut #OS-4418 untuk KM Bahari 07",
      meta: "Modul: Izin Berlayar · IP 192.168.1.14",
      time: "08 Des · 19.05 WIB",
    },
    {
      id: "log-2",
      title: "OPR-02 mengirim catatan revisi suar darurat untuk KM Sinar Samudra",
      meta: "Modul: Izin Berlayar · Notifikasi ke Nahkoda Hendra",
      time: "08 Des · 18.20 WIB",
    },
    {
      id: "log-3",
      title: "OPR-03 memverifikasi bongkar muat KM Bahari 07 (124,0 kg bersih)",
      meta: "Modul: Laporan Tangkapan · Surat Keterangan Asal Ikan",
      time: "08 Des · 17.50 WIB",
    },
  ],
  portInfo: {
    name: "Pelabuhan Perikanan Cilacap",
    codeAndWpp: "CLP-573 · WPPNRI 573 (Perairan Selatan)",
    centerCoords: "7°44'12\" LS, 109°00'32\" BT",
    defaultRadius: "50 km dari Pelabuhan Cilacap",
    address: "Jl. Lingkar Selatan, Cilacap, Jawa Tengah",
    vhfAndSar: "VHF Ch. 16 · Pos SAR Cilacap",
  },
  appIdentity: {
    appName: "Oceanic Sails",
    subtitle: "Sistem Manajemen Pelabuhan Perikanan",
    certificateFormat: "OS-EL-{TAHUN}-{NOMOR}",
    timezoneAndUnit: "WIB (UTC+07:00) · Mil Laut (NM) & Knot",
    logoPreviewUrl: "",
    logoFileName: "",
  },
  eligibilityRules: {
    sipiReminderDays: 14,
    crewDocsReminderDays: 30,
    lockScheduleOnExpiringSipi: true,
    lockManifestOnExpiredDocs: true,
    showWeatherWarningOver2m: true,
  },
  voyageStandards: { ...DEFAULT_VOYAGE_STANDARDS },
  notificationChannels: [
    {
      id: "notif-sos",
      title: "Sinyal Darurat SOS & Peringatan Zona Bahaya",
      desc: "Kirim prioritas ke Admin, Nahkoda kapal terkait, dan kontak SAR",
      email: true,
      instantMsg: true,
    },
    {
      id: "notif-cert",
      title: "Penerbitan E-Sertifikat & Catatan Revisi Izin Berlayar",
      desc: "Kirim otomatis salinan dokumen ke email & pesan Nahkoda/Kru",
      email: true,
      instantMsg: true,
    },
    {
      id: "notif-expiry",
      title: "Pengingat Masa Berlaku SIPI & Dokumen Awak (H-14 / H-30)",
      desc: "Rekap harian pengingat dokumen mendekati kedaluwarsa",
      email: true,
      instantMsg: false,
    },
  ],
  lastBackupText: "08 Des 2026 · 00.02 WIB (142 MB · Terenkripsi)",
  gateway: {
    protocolFreq: "Mesh Nirkabel · 920 MHz",
    defaultRadiusKm: "15 km",
    offlineTimeoutMin: "5 Menit",
    lowBatteryPct: "20 %",
    autoMarkOfflineRadius: true,
    modelVersion: "OceanicVision v2.4 · Aktif",
    minAiConfidencePct: "95 %",
    autoSubtractWaterIce: true,
    protectedSpeciesAlert: true,
    allowManualFallback: true,
  },
  scannerDevices: [
    {
      id: "scn-1",
      vesselName: "KM Bahari 07",
      label: "Perangkat Kru",
      detail: "Model v2.4 · Akurasi terakhir 98,5%",
      synced: true,
    },
    {
      id: "scn-2",
      vesselName: "KM Mutiara",
      label: "Perangkat Kru",
      detail: "Model v2.4 · Sinkron 08 Des 18.30",
      synced: true,
    },
    {
      id: "scn-3",
      vesselName: "KM Tirta Kencana",
      label: "Perangkat Kru",
      detail: "Model v2.4 · Siap berangkat 09 Des",
      synced: true,
    },
    {
      id: "scn-4",
      vesselName: "KM Sinar Samudra",
      label: "Perangkat Kru",
      detail: "Model v2.3 · Perlu pembaruan ke v2.4",
      synced: false,
    },
  ],
  satellite: {
    satelliteId: "ID-OS-01",
    coverageArea: "WPPNRI 573 · Perairan Selatan Cilacap",
    endpointUrl: "wss://sat-gateway.oceanicsails.id/v1/stream",
    accessToken: "sat_live_••••••••••••••••••••••••",
    gpsInterval: "Setiap 60 detik (Mode Hemat Kuota)",
    sosPriority: "Instan · Bypass Antrean Data",
    autoFailoverBuoyOffline: true,
    syncOfflineQueue: true,
  },
  weather: {
    endpointUrl: "https://api.bmkg.go.id/publik/maritim/perairan-cilacap",
    areaCode: "M.18 · Perairan Selatan Cilacap",
    fetchInterval: "Setiap 30 menit",
    apiKey: "",
    cautionWaveM: "2,0 m",
    dangerWaveM: "2,5 m",
    maxWindKn: "20 kn",
    minVisibilityKm: "5 km",
    syncWaveChartDashboard: true,
    suggestBroadcastOnCaution: true,
  },
  weatherSyncLogs: [
    {
      id: "ws-1",
      timestamp: "08 Des 2026 · 19.00 WIB",
      summary: "Gelombang 1,8 m · Puncak 2,4 m · 184 ms",
      statusCode: "200 OK",
    },
    {
      id: "ws-2",
      timestamp: "08 Des 2026 · 18.30 WIB",
      summary: "Gelombang 1,7 m · Puncak 2,4 m · 210 ms",
      statusCode: "200 OK",
    },
    {
      id: "ws-3",
      timestamp: "08 Des 2026 · 18.00 WIB",
      summary: "Gelombang 1,6 m · Angin 10 kn · 195 ms",
      statusCode: "200 OK",
    },
    {
      id: "ws-4",
      timestamp: "08 Des 2026 · 17.30 WIB",
      summary: "Gelombang 1,5 m · Angin 10 kn · 204 ms",
      statusCode: "200 OK",
    },
  ],
  lastSatPing: "Ping 19.15 WIB",
  lastGatewayPing: "19.18 WIB",
  lastWeatherSyncTime: "19.00 WIB",
};

let clientSettingsSnapshot: SettingsStoreState = INITIAL_SETTINGS_STATE;
const settingsListeners = new Set<() => void>();

function commitSettings(next: SettingsStoreState) {
  clientSettingsSnapshot = next;
  settingsListeners.forEach((listener) => listener());
}

export function subscribeSettings(listener: () => void): () => void {
  settingsListeners.add(listener);
  if (!settingsHydrated && typeof window !== "undefined") {
    settingsHydrated = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { ok?: boolean; state?: SettingsStoreState } | null) => {
        if (res?.ok && res.state) {
          commitSettings(res.state);
        }
      })
      .catch(() => {});
  }
  return () => {
    settingsListeners.delete(listener);
  };
}

export function getSettingsSnapshot(): SettingsStoreState {
  return clientSettingsSnapshot;
}

let settingsHydrated = false;

function persistSettingsPatch(payload: {
  action?: string;
  operator?: OperatorAccount;
  updates?: Partial<SettingsStoreState>;
  logTitle?: string;
}) {
  if (typeof window === "undefined") return;
  fetch("/api/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((res: { ok?: boolean; state?: SettingsStoreState } | null) => {
      if (res?.ok && res.state) {
        commitSettings(res.state);
      }
    })
    .catch(() => {
      // Optimistic fallback stays active
    });
}

export function getSettingsServerSnapshot(): SettingsStoreState {
  return INITIAL_SETTINGS_STATE;
}

function nowLogTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `Hari ini · ${hh}.${mm} WIB`;
}

function withNewLog(
  state: SettingsStoreState,
  title: string,
  meta: string
): OperatorActivityLog[] {
  return [
    {
      id: `log-${state.operatorLogs.length + 1}-${title.slice(0, 8)}`,
      title,
      meta,
      time: nowLogTime(),
    },
    ...state.operatorLogs,
  ];
}

export function upsertOperator(op: OperatorAccount) {
  const s = clientSettingsSnapshot;
  const exists = s.operators.some((item) => item.id === op.id);
  const operators = exists
    ? s.operators.map((item) => (item.id === op.id ? op : item))
    : [...s.operators, op];
  const operatorLogs = withNewLog(
    s,
    exists
      ? `ADM-01 memperbarui akun operator ${op.name} (${op.id})`
      : `ADM-01 menambahkan operator baru ${op.name} (${op.id})`,
    `Modul: Pengaturan · Peran ${op.role}`
  );
  commitSettings({ ...s, operators, operatorLogs });
  persistSettingsPatch({
    action: "upsert_operator",
    operator: op,
    updates: { operatorLogs },
  });
}

export function updatePermissions(permissions: PermissionMatrixRow[]) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 memperbarui matriks Role & Permission operator",
    "Modul: Pengaturan · Akses & Aktivitas"
  );
  commitSettings({ ...s, permissions, operatorLogs });
  persistSettingsPatch({
    updates: { permissions, operatorLogs },
    logTitle: "Memperbarui matriks Role & Permission",
  });
}

export function updatePortInfo(portInfo: PortInfoSettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    `ADM-01 memperbarui profil pangkalan ${portInfo.name}`,
    `Modul: Pengaturan · Koordinat ${portInfo.centerCoords}`
  );
  commitSettings({ ...s, portInfo, operatorLogs });
  persistSettingsPatch({
    updates: { portInfo, operatorLogs },
    logTitle: `Memperbarui profil pangkalan ${portInfo.name}`,
  });
}

export function updateAppIdentity(appIdentity: AppIdentitySettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    `ADM-01 memperbarui identitas aplikasi (${appIdentity.appName})`,
    `Modul: Pengaturan · Format ${appIdentity.certificateFormat}`
  );
  commitSettings({ ...s, appIdentity, operatorLogs });
  persistSettingsPatch({
    updates: { appIdentity, operatorLogs },
    logTitle: `Memperbarui identitas aplikasi (${appIdentity.appName})`,
  });
}

export function updateEligibilityRules(eligibilityRules: EligibilityRulesSettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 memperbarui aturan kelayakan kru & kapal",
    `Modul: Pengaturan · Pengingat SIPI H-${eligibilityRules.sipiReminderDays}`
  );
  commitSettings({ ...s, eligibilityRules, operatorLogs });
  persistSettingsPatch({
    updates: { eligibilityRules, operatorLogs },
    logTitle: "Memperbarui aturan kelayakan kru & kapal",
  });
}

export function updateVoyageStandards(voyageStandards: VoyageStandardsSettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 memperbarui standar estimasi kebutuhan pelayaran",
    `Modul: Pengaturan · Cadangan BBM +${voyageStandards.minFuelReservePct}%`
  );
  commitSettings({ ...s, voyageStandards, operatorLogs });
  persistSettingsPatch({
    updates: { voyageStandards, operatorLogs },
    logTitle: "Memperbarui standar estimasi pelayaran",
  });
}

export function updateNotificationChannels(
  notificationChannels: NotificationChannelRow[]
) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 memperbarui kanal pengiriman notifikasi sistem",
    "Modul: Pengaturan · Email & Pesan Instan"
  );
  commitSettings({ ...s, notificationChannels, operatorLogs });
  persistSettingsPatch({
    updates: { notificationChannels, operatorLogs },
    logTitle: "Memperbarui kanal notifikasi sistem",
  });
}

export function recordBackupNow() {
  const s = clientSettingsSnapshot;
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(now);
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const lastBackupText = `${datePart} · ${hh}.${mm} WIB (142 MB · Terenkripsi)`;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 menjalankan pencadangan manual database & arsip",
    "Modul: Pengaturan · Cadangan Data & Ekspor"
  );
  commitSettings({ ...s, lastBackupText, operatorLogs });
  persistSettingsPatch({
    updates: { lastBackupText, operatorLogs },
    logTitle: "Menjalankan pencadangan manual database",
  });
}

export function updateGatewayConfig(gateway: GatewaySettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 menyimpan konfigurasi gateway Mercusuar Apung & AI Fish Scanner",
    `Modul: Pengaturan · ${gateway.protocolFreq}`
  );
  commitSettings({ ...s, gateway, operatorLogs });
  persistSettingsPatch({
    updates: { gateway, operatorLogs },
    logTitle: "Menyimpan konfigurasi gateway & AI Scanner",
  });
}

export function pingAllBuoyGateways() {
  const s = clientSettingsSnapshot;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const lastGatewayPing = `${hh}.${mm} WIB`;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 menjalankan ping kesehatan ke 6 unit Mercusuar Apung",
    "Modul: Integrasi · 5 unit merespons, MA-04 dialihkan ke Satelit"
  );
  commitSettings({ ...s, lastGatewayPing, operatorLogs });
  persistSettingsPatch({
    updates: { lastGatewayPing, operatorLogs },
  });
}

export function syncScannerDevice(deviceId: string) {
  const s = clientSettingsSnapshot;
  const scannerDevices = s.scannerDevices.map((d) =>
    d.id === deviceId
      ? {
          ...d,
          synced: true,
          detail: "Model v2.4 · Sinkron baru saja",
        }
      : d
  );
  const target = s.scannerDevices.find((d) => d.id === deviceId);
  const operatorLogs = withNewLog(
    s,
    `ADM-01 memperbarui model AI Fish Scanner pada ${target?.vesselName ?? "kapal"}`,
    "Modul: Integrasi · OceanicVision v2.4"
  );
  commitSettings({ ...s, scannerDevices, operatorLogs });
  persistSettingsPatch({
    updates: { scannerDevices, operatorLogs },
  });
}

export function updateSatelliteConfig(satellite: SatelliteSettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    `ADM-01 menyimpan konfigurasi Satelit Wilayah (${satellite.satelliteId})`,
    `Modul: Integrasi · ${satellite.gpsInterval}`
  );
  commitSettings({ ...s, satellite, operatorLogs });
  persistSettingsPatch({
    updates: { satellite, operatorLogs },
    logTitle: `Menyimpan konfigurasi satelit ${satellite.satelliteId}`,
  });
}

export function recordSatellitePing() {
  const s = clientSettingsSnapshot;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const lastSatPing = `Ping ${hh}.${mm} WIB`;
  const operatorLogs = withNewLog(
    s,
    `ADM-01 menguji koneksi Satelit Wilayah ${s.satellite.satelliteId}`,
    "Modul: Integrasi · Status Terhubung · 420 ms"
  );
  commitSettings({ ...s, lastSatPing, operatorLogs });
  persistSettingsPatch({
    updates: { lastSatPing, operatorLogs },
  });
}

export function updateWeatherConfig(weather: WeatherSettings) {
  const s = clientSettingsSnapshot;
  const operatorLogs = withNewLog(
    s,
    "ADM-01 menyimpan konfigurasi API Cuaca Maritim (BMKG)",
    `Modul: Integrasi · Waspada ${weather.cautionWaveM} / Bahaya ${weather.dangerWaveM}`
  );
  commitSettings({ ...s, weather, operatorLogs });
  persistSettingsPatch({
    updates: { weather, operatorLogs },
    logTitle: "Menyimpan konfigurasi API Cuaca BMKG",
  });
}

export function recordWeatherTestSync() {
  const s = clientSettingsSnapshot;
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(now);
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const timeText = `${hh}.${mm} WIB`;
  const newRow: WeatherSyncLogRow = {
    id: `ws-${s.weatherSyncLogs.length + 1}`,
    timestamp: `${datePart} · ${timeText}`,
    summary: "Gelombang 1,8 m · Puncak 2,4 m · 176 ms",
    statusCode: "200 OK",
  };
  const weatherSyncLogs = [newRow, ...s.weatherSyncLogs.slice(0, 5)];
  const operatorLogs = withNewLog(
    s,
    "ADM-01 menguji tarik data API Cuaca Maritim (BMKG)",
    `Modul: Integrasi · HTTP 200 OK (${timeText})`
  );
  commitSettings({ ...s, lastWeatherSyncTime: timeText, weatherSyncLogs, operatorLogs });
  persistSettingsPatch({
    updates: { lastWeatherSyncTime: timeText, weatherSyncLogs, operatorLogs },
  });
}

export function formatRpId(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export function downloadCsvFile(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
