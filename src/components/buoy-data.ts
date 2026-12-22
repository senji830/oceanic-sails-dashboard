export type BuoyOperationalStatus =
  | "Aktif"
  | "Tidak ada update"
  | "Dalam perawatan"
  | "Belum dipasang";

export interface BuoyConnectedShip {
  name: string;
  regId: string;
  status: "Berlayar" | "Berlayar · SOS";
  distanceKm: number;
  signalPct: number;
  lastContact: string;
}

export interface BuoyInspectionLog {
  id: string;
  title: string;
  note: string;
  date: string;
  tone: "primary" | "muted";
}

export interface BuoyRecord {
  id: string; // e.g. MA-02
  location: string;
  zone: string;
  distanceFromCoastKm: number;
  serialNumber: string;
  coords: string;
  lat: string;
  lng: string;
  waterDepthM: number;
  installedDate: string;
  supplier: string;
  status: BuoyOperationalStatus;
  signalBadge: string;
  rangeKm: number;
  signalPct: number | null;
  batteryPct: number;
  connectedShipsCount: number;
  uptime30d: string;
  lastUpdate: string;
  maintenanceNote?: string;
  mapPos: { x: number; y: number }; // 0..100 percentage on Cilacap sea map
  hasSosNearby?: boolean;
  communication: {
    deviceType: string;
    frequencyMhz: number;
    txPowerW: number;
    antenna: string;
    firmware: string;
    backhaul: string;
    queueLimit: string;
  };
  powerAndPhysical: {
    solarPanelW: number;
    solarCount: number;
    batteryAh: number;
    batteryVoltage: string;
    solarChargingW: number;
    unitTempC: number;
    navLamp: string;
    mastHeightM: number;
    buoyDiameterM: number;
    material: string;
    anchor: string;
    weightKg: number;
  };
  maintenance: {
    interval: string;
    lastInspection: string;
    nextInspection: string;
    technician: string;
    scheduleStatus: string;
    note: string;
  };
  connectedShips: BuoyConnectedShip[];
  signalHistory24h: number[];
  signalHistory7d: number[];
  signalHistory30d: number[];
  inspectionLogs: BuoyInspectionLog[];
  createdMeta: string;
  updatedMeta: string;
}

export const INITIAL_BUOYS: BuoyRecord[] = [
  {
    id: "MA-01",
    location: "Alur Keluar Cilacap",
    zone: "Zona A · Selatan",
    distanceFromCoastKm: 12,
    serialNumber: "FL-2024-0001",
    coords: "7°49'S 109°00'E",
    lat: "7°49'S",
    lng: "109°00'E",
    waterDepthM: 28,
    installedDate: "10 Mei 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Aktif",
    signalBadge: "Sinyal kuat",
    rangeKm: 30,
    signalPct: 96,
    batteryPct: 88,
    connectedShipsCount: 0,
    uptime30d: "99,6%",
    lastUpdate: "1 mnt lalu",
    mapPos: { x: 26, y: 38 },
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.1",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "12,8 V",
      solarChargingW: 52,
      unitTempC: 30,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "18 Nov 2026",
      nextInspection: "18 Feb 2027",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Sesuai jadwal",
      note: "Kondisi pelampung dan lampu navigasi normal.",
    },
    connectedShips: [],
    signalHistory24h: [92, 94, 93, 95, 97, 96, 95, 96],
    signalHistory7d: [93, 94, 95, 94, 96, 95, 96],
    signalHistory30d: [94, 95, 93, 96, 95, 96],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Inspeksi rutin",
        note: "Tim Teknis Pelabuhan · kondisi baik",
        date: "18 Nov 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Pemasangan unit",
        note: "Pemasok PT Mitra Bahari Teknik",
        date: "10 Mei 2024",
        tone: "muted",
      },
    ],
    createdMeta: "10 Mei 2024 · Admin Sari",
    updatedMeta: "08 Des 2026 · Admin Sari",
  },
  {
    id: "MA-02",
    location: "Alur Selatan",
    zone: "Zona A · Selatan",
    distanceFromCoastKm: 31,
    serialNumber: "FL-2024-0002",
    coords: "8°02'S 109°04'E",
    lat: "8°02'S",
    lng: "109°04'E",
    waterDepthM: 42,
    installedDate: "14 Mei 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Aktif",
    signalBadge: "Sinyal kuat",
    rangeKm: 30,
    signalPct: 91,
    batteryPct: 76,
    connectedShipsCount: 2,
    uptime30d: "99,2%",
    lastUpdate: "2 mnt lalu",
    mapPos: { x: 47, y: 41 },
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.1",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "12,6 V",
      solarChargingW: 48,
      unitTempC: 31,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "20 Nov 2026",
      nextInspection: "20 Feb 2027",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Sesuai jadwal",
      note: "Penggantian baterai terakhir 14 Agu 2026",
    },
    connectedShips: [
      {
        name: "KM Samudra Jaya",
        regId: "GT-25-0883",
        status: "Berlayar · SOS",
        distanceKm: 8,
        signalPct: 87,
        lastContact: "1 mnt lalu",
      },
      {
        name: "KM Bahari 07",
        regId: "GT-18-0421",
        status: "Berlayar",
        distanceKm: 14,
        signalPct: 92,
        lastContact: "2 mnt lalu",
      },
    ],
    signalHistory24h: [88, 91, 93, 90, 94, 92, 89, 91],
    signalHistory7d: [89, 92, 90, 91, 93, 90, 91],
    signalHistory30d: [90, 91, 89, 92, 91, 91],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Inspeksi rutin",
        note: "Tim Teknis Pelabuhan · kondisi baik",
        date: "20 Nov 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Penggantian baterai",
        note: "Baterai 12 V 100 Ah",
        date: "14 Agu 2026",
        tone: "muted",
      },
      {
        id: "insp-3",
        title: "Inspeksi rutin",
        note: "Pembersihan panel surya",
        date: "14 Mei 2026",
        tone: "muted",
      },
      {
        id: "insp-4",
        title: "Pemasangan unit",
        note: "Pemasok PT Mitra Bahari Teknik",
        date: "14 Mei 2024",
        tone: "muted",
      },
    ],
    createdMeta: "14 Mei 2024 · Admin Sari",
    updatedMeta: "08 Des 2026 · Admin Sari",
  },
  {
    id: "MA-03",
    location: "Perairan Timur",
    zone: "Zona C · Timur",
    distanceFromCoastKm: 38,
    serialNumber: "FL-2024-0003",
    coords: "7°58'S 109°22'E",
    lat: "7°58'S",
    lng: "109°22'E",
    waterDepthM: 46,
    installedDate: "22 Mei 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Aktif",
    signalBadge: "Sinyal kuat",
    rangeKm: 25,
    signalPct: 88,
    batteryPct: 81,
    connectedShipsCount: 1,
    uptime30d: "98,9%",
    lastUpdate: "3 mnt lalu",
    mapPos: { x: 74, y: 45 },
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.1",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "12,7 V",
      solarChargingW: 46,
      unitTempC: 30,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "24 Nov 2026",
      nextInspection: "24 Feb 2027",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Sesuai jadwal",
      note: "Penerimaan sinyal stabil di alur timur.",
    },
    connectedShips: [
      {
        name: "KM Mutiara",
        regId: "GT-22-0317",
        status: "Berlayar",
        distanceKm: 11,
        signalPct: 88,
        lastContact: "3 mnt lalu",
      },
    ],
    signalHistory24h: [85, 87, 89, 86, 88, 90, 87, 88],
    signalHistory7d: [86, 88, 87, 89, 88, 87, 88],
    signalHistory30d: [87, 88, 86, 89, 88, 88],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Inspeksi rutin",
        note: "Tim Teknis Pelabuhan · kondisi baik",
        date: "24 Nov 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Pemasangan unit",
        note: "Pemasok PT Mitra Bahari Teknik",
        date: "22 Mei 2024",
        tone: "muted",
      },
    ],
    createdMeta: "22 Mei 2024 · Admin Sari",
    updatedMeta: "08 Des 2026 · Admin Sari",
  },
  {
    id: "MA-04",
    location: "Perairan Barat",
    zone: "Zona B · Barat",
    distanceFromCoastKm: 34,
    serialNumber: "FL-2024-0004",
    coords: "7°57'S 108°42'E",
    lat: "7°57'S",
    lng: "108°42'E",
    waterDepthM: 39,
    installedDate: "02 Jun 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Tidak ada update",
    signalBadge: "Perlu inspeksi",
    rangeKm: 25,
    signalPct: null,
    batteryPct: 41,
    connectedShipsCount: 0,
    uptime30d: "91,4%",
    lastUpdate: "27 mnt lalu",
    maintenanceNote: "Kapal terakhir terhubung: KM Nusantara",
    mapPos: { x: 14, y: 58 },
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.0",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "11,8 V",
      solarChargingW: 12,
      unitTempC: 33,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "12 Okt 2026",
      nextInspection: "12 Jan 2027",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Perlu inspeksi",
      note: "Tegangan baterai menurun, perlu pengecekan panel surya.",
    },
    connectedShips: [],
    signalHistory24h: [79, 76, 72, 68, 64, 58, 42, 0],
    signalHistory7d: [82, 80, 78, 75, 70, 62, 41],
    signalHistory30d: [85, 84, 81, 78, 72, 58],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Peringatan sinyal terputus",
        note: "Kapal terakhir terhubung: KM Nusantara",
        date: "11 Des 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Inspeksi rutin",
        note: "Tim Teknis Pelabuhan · kondisi cukup",
        date: "12 Okt 2026",
        tone: "muted",
      },
    ],
    createdMeta: "02 Jun 2024 · Admin Sari",
    updatedMeta: "11 Des 2026 · Admin Sari",
  },
  {
    id: "MA-05",
    location: "Tanjung Selatan",
    zone: "Zona A · Selatan",
    distanceFromCoastKm: 47,
    serialNumber: "FL-2024-0005",
    coords: "8°11'S 109°01'E",
    lat: "8°11'S",
    lng: "109°01'E",
    waterDepthM: 54,
    installedDate: "15 Jun 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Aktif",
    signalBadge: "Zona SOS aktif",
    rangeKm: 30,
    signalPct: 84,
    batteryPct: 69,
    connectedShipsCount: 0,
    uptime30d: "98,4%",
    lastUpdate: "1 mnt lalu",
    mapPos: { x: 41, y: 69 },
    hasSosNearby: true,
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.1",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "12,5 V",
      solarChargingW: 44,
      unitTempC: 31,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "28 Nov 2026",
      nextInspection: "28 Feb 2027",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Sesuai jadwal",
      note: "Berada di sekitar zona peringatan gelombang tinggi.",
    },
    connectedShips: [],
    signalHistory24h: [82, 84, 83, 85, 86, 84, 83, 84],
    signalHistory7d: [84, 85, 83, 84, 86, 85, 84],
    signalHistory30d: [85, 84, 83, 85, 84, 84],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Inspeksi rutin",
        note: "Tim Teknis Pelabuhan · kondisi baik",
        date: "28 Nov 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Pemasangan unit",
        note: "Pemasok PT Mitra Bahari Teknik",
        date: "15 Jun 2024",
        tone: "muted",
      },
    ],
    createdMeta: "15 Jun 2024 · Admin Sari",
    updatedMeta: "08 Des 2026 · Admin Sari",
  },
  {
    id: "MA-06",
    location: "Pantai Barat",
    zone: "Zona B · Barat",
    distanceFromCoastKm: 18,
    serialNumber: "FL-2024-0006",
    coords: "7°50'S 108°48'E",
    lat: "7°50'S",
    lng: "108°48'E",
    waterDepthM: 24,
    installedDate: "05 Jul 2024",
    supplier: "PT Mitra Bahari Teknik",
    status: "Dalam perawatan",
    signalBadge: "Dijadwalkan 14 Des",
    rangeKm: 25,
    signalPct: null,
    batteryPct: 100,
    connectedShipsCount: 0,
    uptime30d: "94,0%",
    lastUpdate: "-",
    maintenanceNote: "Dijadwalkan aktif kembali 14 Des",
    mapPos: { x: 22, y: 44 },
    communication: {
      deviceType: "Transceiver radio",
      frequencyMhz: 433,
      txPowerW: 5,
      antenna: "Omni 6 dBi",
      firmware: "v2.4.1",
      backhaul: "Seluler 4G",
      queueLimit: "500 paket",
    },
    powerAndPhysical: {
      solarPanelW: 50,
      solarCount: 2,
      batteryAh: 100,
      batteryVoltage: "12,9 V",
      solarChargingW: 0,
      unitTempC: 28,
      navLamp: "LED 5 mil",
      mastHeightM: 3.2,
      buoyDiameterM: 1.8,
      material: "Baja dan fiberglass",
      anchor: "Rantai dan blok beton",
      weightKg: 420,
    },
    maintenance: {
      interval: "3 bulan",
      lastInspection: "07 Des 2026",
      nextInspection: "14 Des 2026",
      technician: "Tim Teknis Pelabuhan",
      scheduleStatus: "Dalam perawatan",
      note: "Kalibrasi sensor cuaca & penggantian konektor antena.",
    },
    connectedShips: [],
    signalHistory24h: [0, 0, 0, 0, 0, 0, 0, 0],
    signalHistory7d: [88, 86, 0, 0, 0, 0, 0],
    signalHistory30d: [91, 90, 88, 86, 0, 0],
    inspectionLogs: [
      {
        id: "insp-1",
        title: "Unit ditarik ke bengkel pelabuhan",
        note: "Kalibrasi antena dan pengisian baterai 100%",
        date: "07 Des 2026",
        tone: "primary",
      },
      {
        id: "insp-2",
        title: "Pemasangan unit",
        note: "Pemasok PT Mitra Bahari Teknik",
        date: "05 Jul 2024",
        tone: "muted",
      },
    ],
    createdMeta: "05 Jul 2024 · Admin Sari",
    updatedMeta: "07 Des 2026 · Admin Sari",
  },
];

let clientBuoysSnapshot: BuoyRecord[] = INITIAL_BUOYS;
const buoyListeners = new Set<() => void>();

let buoysHydrated = false;

export function subscribeBuoys(listener: () => void): () => void {
  buoyListeners.add(listener);
  if (!buoysHydrated && typeof window !== "undefined") {
    buoysHydrated = true;
    fetch("/api/modules/buoys", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { ok?: boolean; items?: BuoyRecord[] } | null) => {
        if (res?.ok && Array.isArray(res.items) && res.items.length > 0) {
          clientBuoysSnapshot = res.items;
          buoyListeners.forEach((fn) => fn());
        }
      })
      .catch(() => {});
  }
  return () => {
    buoyListeners.delete(listener);
  };
}

export function getBuoysSnapshot(): BuoyRecord[] {
  return clientBuoysSnapshot;
}

export function getBuoysServerSnapshot(): BuoyRecord[] {
  return INITIAL_BUOYS;
}

export function upsertBuoyRecord(buoy: BuoyRecord): void {
  const normalized = buoy.id.trim().toUpperCase();
  const exists = clientBuoysSnapshot.some(
    (b) => b.id.toUpperCase() === normalized
  );
  clientBuoysSnapshot = exists
    ? clientBuoysSnapshot.map((b) =>
        b.id.toUpperCase() === normalized ? buoy : b
      )
    : [...clientBuoysSnapshot, buoy];
  buoyListeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    fetch("/api/modules/buoys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: buoy }),
    }).catch(() => {});
  }
}

export function addBuoyInspection(
  buoyId: string,
  entry: BuoyInspectionLog,
  nextDate: string
): void {
  const normalized = buoyId.trim().toUpperCase();
  let updatedBuoy: BuoyRecord | undefined;
  clientBuoysSnapshot = clientBuoysSnapshot.map((b) => {
    if (b.id.toUpperCase() !== normalized) return b;
    updatedBuoy = {
      ...b,
      maintenance: {
        ...b.maintenance,
        nextInspection: nextDate || b.maintenance.nextInspection,
      },
      inspectionLogs: [entry, ...b.inspectionLogs],
      updatedMeta: "18 Des 2026 · Admin Sari",
    };
    return updatedBuoy;
  });
  buoyListeners.forEach((listener) => listener());
  if (updatedBuoy && typeof window !== "undefined") {
    fetch("/api/modules/buoys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: updatedBuoy }),
    }).catch(() => {});
  }
}

export function findBuoyById(
  id: string,
  buoys: BuoyRecord[] = clientBuoysSnapshot
): BuoyRecord {
  const normalized = decodeURIComponent(id).toUpperCase();
  return (
    buoys.find((b) => b.id.toUpperCase() === normalized) ??
    buoys[1] ??
    INITIAL_BUOYS[1]
  );
}

export function formatDecimalComma(val: number): string {
  return String(val).replace(".", ",");
}
