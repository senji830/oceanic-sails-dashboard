export interface WaypointDot {
  x: number;
  y: number;
  time: string;
}

export interface PositionHistoryItem {
  time: string;
  detail: string;
}

export interface SailingShipData {
  id: string;
  name: string;
  skipper: string;
  crew: number;
  status: "SOS" | "Berlayar" | "Tanpa sinyal";
  statusBadgeLabel: string;
  sos: boolean;
  offline: boolean;
  position: string;
  receivedNote: string;
  speed: string;
  heading: string;
  distanceKm: number;
  etaReturn: string;
  buoyReceiver: string;
  buoyShort: string;
  zoneStatus: string;
  inDangerZone: boolean;
  updateTime: string;
  gtNumber: string;
  weather: {
    wave: string;
    wind: string;
    visibility: string;
  };
  // Coordinates on 1000x420 marine map canvas
  x: number;
  y: number;
  headingDeg: number;
  trailPath: [number, number][];
  plannedPath: [number, number][];
  waypoints: WaypointDot[];
  history: PositionHistoryItem[];
}

export interface DockedShipData {
  id: string;
  name: string;
  skipperText: string;
  statusLabel: "Siap berangkat" | "Menunggu penugasan";
  ready: boolean;
  pier: string;
  dockedSince: string;
  gtNumber: string;
  crewText: string;
  docStatus: string;
  lastVoyage: string;
  completedReqs: number;
  totalReqs: number;
  primaryActionLabel: string;
  checklist: { label: string; done: boolean }[];
}

export interface MapBuoyData {
  id: string;
  location: string;
  active: boolean;
  x: number;
  y: number;
  radius: number;
}

export interface WarningHistoryItem {
  time: string;
  text: string;
  active: boolean;
}

export const PORT_POS: [number, number] = [560, 72];

export const MAP_BUOYS: MapBuoyData[] = [
  { id: "MA-01", location: "Pantai Selatan 1", active: true, x: 300, y: 185, radius: 115 },
  { id: "MA-02", location: "Pantai Selatan 2", active: true, x: 562, y: 205, radius: 120 },
  { id: "MA-03", location: "Lepas Pantai Timur", active: true, x: 850, y: 225, radius: 115 },
  { id: "MA-04", location: "Lepas Pantai Barat", active: false, x: 118, y: 278, radius: 105 },
  { id: "MA-05", location: "Teluk Selatan", active: true, x: 472, y: 315, radius: 105 },
];

export const SAILING_SHIPS: SailingShipData[] = [
  {
    id: "KM Samudra Jaya",
    name: "KM Samudra Jaya",
    skipper: "Nahkoda Budi",
    crew: 6,
    status: "SOS",
    statusBadgeLabel: "SOS aktif",
    sos: true,
    offline: false,
    position: "7°41'S 109°02'E",
    receivedNote: "SOS diterima 19.15 via MA-02 · 3 menit lalu",
    speed: "2,1 knot",
    heading: "Selatan 190°",
    distanceKm: 38,
    etaReturn: "Menunggu konfirmasi",
    buoyReceiver: "MA-02 · Sedang",
    buoyShort: "19.18 · MA-02",
    zoneStatus: "Memasuki zona bahaya",
    inDangerZone: true,
    updateTime: "19.18",
    gtNumber: "GT-25-0883",
    weather: { wave: "2,4 m", wind: "18 knot", visibility: "6 km" },
    x: 532,
    y: 288,
    headingDeg: 196,
    trailPath: [
      [560, 72],
      [572, 132],
      [568, 192],
      [552, 240],
      [532, 288],
    ],
    plannedPath: [
      [532, 288],
      [496, 336],
      [455, 376],
    ],
    waypoints: [
      { x: 572, y: 132, time: "18.20" },
      { x: 568, y: 192, time: "18.45" },
      { x: 552, y: 240, time: "19.02" },
    ],
    history: [
      { time: "19.18", detail: "7°41'S 109°02'E · MA-02" },
      { time: "19.15", detail: "SOS dikirim oleh Nahkoda Budi" },
      { time: "19.02", detail: "7°39'S 109°00'E · MA-02" },
      { time: "18.40", detail: "7°35'S 108°58'E · MA-02" },
      { time: "17.50", detail: "Meninggalkan zona pelabuhan" },
    ],
  },
  {
    id: "KM Bahari 07",
    name: "KM Bahari 07",
    skipper: "Nahkoda Hadi",
    crew: 8,
    status: "Berlayar",
    statusBadgeLabel: "Berlayar",
    sos: false,
    offline: false,
    position: "7°35'S 108°48'E",
    receivedNote: "Posisi terakhir diterima 19.14 via MA-01 · 4 menit lalu",
    speed: "6,8 knot",
    heading: "Barat Daya 235°",
    distanceKm: 24,
    etaReturn: "Besok 14.30",
    buoyReceiver: "MA-01 · Kuat",
    buoyShort: "19.14 · MA-01",
    zoneStatus: "Dalam zona aman",
    inDangerZone: false,
    updateTime: "19.14",
    gtNumber: "GT-18-0421",
    weather: { wave: "1,6 m", wind: "12 knot", visibility: "9 km" },
    x: 300,
    y: 245,
    headingDeg: 235,
    trailPath: [
      [560, 72],
      [518, 146],
      [440, 180],
      [352, 212],
      [300, 245],
    ],
    plannedPath: [
      [300, 245],
      [235, 302],
      [182, 355],
    ],
    waypoints: [
      { x: 518, y: 146, time: "18.20" },
      { x: 440, y: 180, time: "18.45" },
      { x: 352, y: 212, time: "19.02" },
    ],
    history: [
      { time: "19.14", detail: "7°35'S 108°48'E · MA-01" },
      { time: "19.02", detail: "7°33'S 108°51'E · MA-01" },
      { time: "18.45", detail: "7°30'S 108°55'E · MA-01" },
      { time: "18.20", detail: "7°27'S 109°00'E · MA-02" },
      { time: "17.55", detail: "Meninggalkan zona pelabuhan" },
    ],
  },
  {
    id: "KM Mutiara",
    name: "KM Mutiara",
    skipper: "Nahkoda Rizal",
    crew: 5,
    status: "Berlayar",
    statusBadgeLabel: "Berlayar",
    sos: false,
    offline: false,
    position: "7°29'S 109°21'E",
    receivedNote: "Posisi terakhir diterima 19.10 via MA-03 · 8 menit lalu",
    speed: "7,3 knot",
    heading: "Tenggara 130°",
    distanceKm: 47,
    etaReturn: "Lusa 06.00",
    buoyReceiver: "MA-03 · Kuat",
    buoyShort: "19.10 · MA-03",
    zoneStatus: "Dalam zona aman",
    inDangerZone: false,
    updateTime: "19.10",
    gtNumber: "GT-22-0317",
    weather: { wave: "1,4 m", wind: "10 knot", visibility: "10 km" },
    x: 800,
    y: 256,
    headingDeg: 130,
    trailPath: [
      [560, 72],
      [630, 128],
      [710, 178],
      [765, 220],
      [800, 256],
    ],
    plannedPath: [
      [800, 256],
      [855, 315],
      [895, 368],
    ],
    waypoints: [
      { x: 630, y: 128, time: "18.20" },
      { x: 710, y: 178, time: "18.45" },
      { x: 765, y: 220, time: "19.02" },
    ],
    history: [
      { time: "19.10", detail: "7°29'S 109°21'E · MA-03" },
      { time: "18.52", detail: "7°31'S 109°16'E · MA-03" },
      { time: "18.20", detail: "7°33'S 109°10'E · MA-03" },
      { time: "17.40", detail: "7°36'S 109°03'E · MA-02" },
      { time: "17.00", detail: "Meninggalkan zona pelabuhan" },
    ],
  },
  {
    id: "KM Nusantara",
    name: "KM Nusantara",
    skipper: "Nahkoda Anwar",
    crew: 7,
    status: "Tanpa sinyal",
    statusBadgeLabel: "Tanpa sinyal",
    sos: false,
    offline: true,
    position: "7°52'S 108°41'E",
    receivedNote: "Posisi terakhir diketahui 18.52 via MA-04 · 27 menit lalu",
    speed: "-",
    heading: "Barat Daya 225°",
    distanceKm: 52,
    etaReturn: "-",
    buoyReceiver: "MA-04 · Offline",
    buoyShort: "18.52 · MA-04",
    zoneStatus: "Di luar jangkauan sinyal",
    inDangerZone: false,
    updateTime: "18.52",
    gtNumber: "GT-30-0556",
    weather: { wave: "1,9 m", wind: "15 knot", visibility: "7 km" },
    x: 205,
    y: 355,
    headingDeg: 225,
    trailPath: [
      [560, 72],
      [455, 175],
      [350, 250],
      [272, 305],
      [205, 355],
    ],
    plannedPath: [
      [205, 355],
      [155, 392],
    ],
    waypoints: [
      { x: 455, y: 175, time: "17.45" },
      { x: 350, y: 250, time: "18.20" },
      { x: 272, y: 305, time: "18.40" },
    ],
    history: [
      { time: "18.52", detail: "7°52'S 108°41'E · MA-04 (terakhir)" },
      { time: "18.40", detail: "7°49'S 108°44'E · MA-04" },
      { time: "18.20", detail: "7°45'S 108°48'E · MA-01" },
      { time: "17.45", detail: "7°38'S 108°55'E · MA-01" },
      { time: "17.10", detail: "Meninggalkan zona pelabuhan" },
    ],
  },
];

export const DOCKED_SHIPS: DockedShipData[] = [
  {
    id: "KM Laut Biru",
    name: "KM Laut Biru",
    skipperText: "Nahkoda Dedi · 6 kru",
    statusLabel: "Siap berangkat",
    ready: true,
    pier: "Dermaga 2",
    dockedSince: "Kemarin 18.40",
    gtNumber: "GT-20-0642",
    crewText: "6 dari 6",
    docStatus: "Valid",
    lastVoyage: "2 hari lalu",
    completedReqs: 5,
    totalReqs: 6,
    primaryActionLabel: "Jadwalkan Pelayaran",
    checklist: [
      { label: "Nahkoda ditugaskan", done: true },
      { label: "Kru lengkap", done: true },
      { label: "Dokumen laik laut valid", done: true },
      { label: "BBM terisi", done: true },
      { label: "Cuaca layak berlayar", done: true },
      { label: "Izin berlayar disetujui", done: false },
    ],
  },
  {
    id: "KM Cahaya Timur",
    name: "KM Cahaya Timur",
    skipperText: "Belum ada nahkoda · 4 kru",
    statusLabel: "Menunggu penugasan",
    ready: false,
    pier: "Dermaga 3",
    dockedSince: "3 hari lalu",
    gtNumber: "GT-15-0288",
    crewText: "4 dari 6",
    docStatus: "1 hampir habis",
    lastVoyage: "6 hari lalu",
    completedReqs: 2,
    totalReqs: 6,
    primaryActionLabel: "Tugaskan Nahkoda",
    checklist: [
      { label: "Nahkoda ditugaskan", done: false },
      { label: "Kru lengkap", done: false },
      { label: "Dokumen laik laut valid", done: true },
      { label: "BBM terisi", done: false },
      { label: "Cuaca layak berlayar", done: true },
      { label: "Izin berlayar disetujui", done: false },
    ],
  },
];

export const WARNING_HISTORY: WarningHistoryItem[] = [
  { time: "19.18", text: "SOS KM Samudra Jaya diterima via MA-02", active: true },
  { time: "19.15", text: "Gelombang 2,4 m terdeteksi di zona selatan", active: true },
  { time: "18.52", text: "MA-04 tidak mengirim data", active: true },
  { time: "17.30", text: "Peringatan cuaca dikirim ke 4 kapal berlayar", active: false },
];
