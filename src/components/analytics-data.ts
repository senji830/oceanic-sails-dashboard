export type AnalyticsTabKey = "tangkapan" | "keuangan" | "pelayaran" | "insiden";
export type AnalyticsPeriodKey = "7h" | "1b" | "3b" | "1t";

export const PERIOD_OPTIONS: { key: AnalyticsPeriodKey; label: string }[] = [
  { key: "7h", label: "7 Hari" },
  { key: "1b", label: "1 Bulan" },
  { key: "3b", label: "3 Bulan" },
  { key: "1t", label: "1 Tahun" },
];

export const PERIOD_SCALE: Record<
  AnalyticsPeriodKey,
  { mult: number; label: string }
> = {
  "7h": { mult: 0.42, label: "7 hari terakhir" },
  "1b": { mult: 1, label: "Desember 2026" },
  "3b": { mult: 2.85, label: "Okt - Des 2026" },
  "1t": { mult: 10.6, label: "Sepanjang 2026" },
};

/* ================= TAB 1: TANGKAPAN ================= */

export interface DailyCatchPoint {
  day: number;
  label: string;
  kg: number | null;
}

export const DAILY_CATCH_POINTS: DailyCatchPoint[] = [
  { day: 1, label: "01 Des", kg: 204 },
  { day: 2, label: "02 Des", kg: 232 },
  { day: 3, label: "03 Des", kg: 176 },
  { day: 4, label: "04 Des", kg: 102 },
  { day: 5, label: "05 Des", kg: 126 },
  { day: 6, label: "06 Des", kg: 192 },
  { day: 7, label: "07 Des", kg: 0 },
  { day: 8, label: "08 Des", kg: 0 },
  { day: 9, label: "09 Des", kg: 0 },
  { day: 10, label: "10 Des", kg: 214 },
  { day: 11, label: "11 Des", kg: 0 },
  { day: 12, label: "12 Des", kg: 0 },
];

export interface SpeciesStatRow {
  name: string;
  kg: number;
  pct: number;
  pricePerKg: number;
  deltaPct: number;
  color: string;
}

export const SPECIES_STATS: SpeciesStatRow[] = [
  { name: "Tongkol", kg: 392, pct: 31, pricePerKg: 22000, deltaPct: 18, color: "#1668E3" },
  { name: "Cakalang", kg: 268, pct: 22, pricePerKg: 28000, deltaPct: 9, color: "#3B82F6" },
  { name: "Kembung", kg: 204, pct: 16, pricePerKg: 20000, deltaPct: 14, color: "#93C5FD" },
  { name: "Tuna", kg: 154, pct: 12, pricePerKg: 48000, deltaPct: -4, color: "#0B2D6B" },
  { name: "Layur", kg: 128, pct: 10, pricePerKg: 36000, deltaPct: 6, color: "#60A5FA" },
  { name: "Cumi-cumi", kg: 100, pct: 8, pricePerKg: 55000, deltaPct: 22, color: "#475569" },
];

export const SHIP_CATCH_STATS = [
  { name: "KM Mutiara", skipper: "Rizal H.", kg: 446 },
  { name: "KM Samudra Jaya", skipper: "Budi S.", kg: 278 },
  { name: "KM Bahari 07", skipper: "Hadi P.", kg: 244 },
  { name: "KM Laut Biru", skipper: "Dedi K.", kg: 176 },
  { name: "KM Nusantara", skipper: "Anwar S.", kg: 102 },
];

export const ZONE_CATCH_STATS = [
  { zone: "Zona A · Selatan", kg: 454, pct: 36, color: "#1668E3" },
  { zone: "Zona C · Timur", kg: 446, pct: 36, color: "#0B2D6B" },
  { zone: "Zona B · Barat", kg: 346, pct: 28, color: "#3B82F6" },
];

/* ================= TAB 2: KEUANGAN ================= */

export interface CumulativeFinancePoint {
  day: number;
  revenueJt: number;
  costJt: number;
}

export const CUMULATIVE_FINANCE_POINTS: CumulativeFinancePoint[] = [
  { day: 1, revenueJt: 6.2, costJt: 3.1 },
  { day: 2, revenueJt: 12.8, costJt: 5.8 },
  { day: 3, revenueJt: 18.5, costJt: 8.2 },
  { day: 4, revenueJt: 22.1, costJt: 9.8 },
  { day: 5, revenueJt: 25.8, costJt: 11.4 },
  { day: 6, revenueJt: 31.4, costJt: 13.1 },
  { day: 7, revenueJt: 31.4, costJt: 13.1 },
  { day: 8, revenueJt: 31.4, costJt: 13.1 },
  { day: 9, revenueJt: 31.4, costJt: 13.1 },
  { day: 10, revenueJt: 37.7, costJt: 16.1 },
  { day: 11, revenueJt: 37.7, costJt: 16.1 },
  { day: 12, revenueJt: 37.7, costJt: 16.1 },
];

export const COST_BREAKDOWN = [
  { label: "Modal operasional", amountRp: 9200000, pct: 57, color: "#1668E3" },
  { label: "BBM di Cilacap", amountRp: 5400000, pct: 34, color: "#0B2D6B" },
  { label: "BBM di pelabuhan lain", amountRp: 1500000, pct: 9, color: "#93C5FD" },
];

export interface VoyageFinanceRow {
  vesselName: string;
  scheduleId: string;
  reportId: string;
  catchKg: number;
  revenueRp: number;
  taxRp: number;
  fuelRp: number;
  capitalRp: number;
  netRp: number;
  isEstimate: boolean;
  status: "Menunggu verifikasi" | "Perlu koreksi" | "Dihitung";
  actionLabel: "Lihat" | "Detail";
}

export const VOYAGE_FINANCE_ROWS: VoyageFinanceRow[] = [
  {
    vesselName: "KM Mutiara",
    scheduleId: "JDW-0040",
    reportId: "LTK-0031",
    catchKg: 214,
    revenueRp: 5692000,
    taxRp: 142300,
    fuelRp: 950000,
    capitalRp: 1300000,
    netRp: 3299700,
    isEstimate: true,
    status: "Menunggu verifikasi",
    actionLabel: "Lihat",
  },
  {
    vesselName: "KM Samudra Jaya",
    scheduleId: "JDW-0039",
    reportId: "LTK-0030",
    catchKg: 188,
    revenueRp: 5826000,
    taxRp: 145650,
    fuelRp: 880000,
    capitalRp: 1250000,
    netRp: 3550350,
    isEstimate: true,
    status: "Menunggu verifikasi",
    actionLabel: "Lihat",
  },
  {
    vesselName: "KM Bahari 07",
    scheduleId: "JDW-0038",
    reportId: "LTK-0029",
    catchKg: 126,
    revenueRp: 5170000,
    taxRp: 129250,
    fuelRp: 820000,
    capitalRp: 1150000,
    netRp: 3070750,
    isEstimate: true,
    status: "Perlu koreksi",
    actionLabel: "Lihat",
  },
  {
    vesselName: "KM Nusantara",
    scheduleId: "JDW-0037",
    reportId: "LTK-0028",
    catchKg: 102,
    revenueRp: 3480000,
    taxRp: 87000,
    fuelRp: 700000,
    capitalRp: 1000000,
    netRp: 1693000,
    isEstimate: false,
    status: "Dihitung",
    actionLabel: "Detail",
  },
  {
    vesselName: "KM Laut Biru",
    scheduleId: "JDW-0036",
    reportId: "LTK-0027",
    catchKg: 176,
    revenueRp: 3610000,
    taxRp: 90250,
    fuelRp: 840000,
    capitalRp: 1150000,
    netRp: 1529750,
    isEstimate: false,
    status: "Dihitung",
    actionLabel: "Detail",
  },
  {
    vesselName: "KM Mutiara",
    scheduleId: "JDW-0035",
    reportId: "LTK-0026",
    catchKg: 232,
    revenueRp: 5680000,
    taxRp: 142000,
    fuelRp: 1000000,
    capitalRp: 1400000,
    netRp: 3138000,
    isEstimate: false,
    status: "Dihitung",
    actionLabel: "Detail",
  },
  {
    vesselName: "KM Bahari 07",
    scheduleId: "JDW-0034",
    reportId: "LTK-0025",
    catchKg: 118,
    revenueRp: 3270000,
    taxRp: 81750,
    fuelRp: 800000,
    capitalRp: 1000000,
    netRp: 1388250,
    isEstimate: false,
    status: "Dihitung",
    actionLabel: "Detail",
  },
  {
    vesselName: "KM Samudra Jaya",
    scheduleId: "JDW-0033",
    reportId: "LTK-0024",
    catchKg: 90,
    revenueRp: 4980000,
    taxRp: 124500,
    fuelRp: 910000,
    capitalRp: 950000,
    netRp: 2995500,
    isEstimate: false,
    status: "Dihitung",
    actionLabel: "Detail",
  },
];

/* ================= TAB 3: PELAYARAN ================= */

export const MONTHLY_VOYAGES_2026 = [
  { month: "Jan", count: 31 },
  { month: "Feb", count: 29 },
  { month: "Mar", count: 34 },
  { month: "Apr", count: 27 },
  { month: "Mei", count: 36 },
  { month: "Jun", count: 39 },
  { month: "Jul", count: 35 },
  { month: "Agu", count: 41 },
  { month: "Sep", count: 38 },
  { month: "Okt", count: 44, peak: true },
  { month: "Nov", count: 38 },
  { month: "Des", count: 24, current: true },
];

export interface VoyageStatRow {
  vesselName: string;
  code: string;
  sibCode: string;
  skipper: string;
  skipperMeta: string;
  departTime: string;
  departDate: string;
  zoneCode: "A" | "B" | "C" | "D";
  zoneName: string;
  routeLabel: string;
  etaLabel: string;
  durationLabel: string;
  crewCount: number;
  fuelL: number;
  distanceLabel: string;
  status: "Berlayar" | "Menunggu Izin" | "Terjadwal" | "Selesai";
  actionLabel: "Lacak" | "Verifikasi" | "Detail" | "Laporan";
  actionHref: string;
}

export const VOYAGE_STAT_ROWS: VoyageStatRow[] = [
  {
    vesselName: "KM Mutiara",
    code: "JDW-0051",
    sibCode: "SIB-0051",
    skipper: "Slamet Riyadi",
    skipperMeta: "ANT-III · 6 trip/bln",
    departTime: "04.30 WIB",
    departDate: "Sab, 19 Des 2026",
    zoneCode: "A",
    zoneName: "Selatan Cilacap",
    routeLabel: "Cilacap -> A1 -> A2 -> Cilacap",
    etaLabel: "22 Des · 18.00",
    durationLabel: "3 hari",
    crewCount: 9,
    fuelL: 1200,
    distanceLabel: "214 mil",
    status: "Berlayar",
    actionLabel: "Lacak",
    actionHref: "/live-maps",
  },
  {
    vesselName: "KM Samudra Jaya",
    code: "JDW-0052",
    sibCode: "SIB-0052",
    skipper: "Agus Prasetyo",
    skipperMeta: "ANT-III · 5 trip/bln",
    departTime: "05.15 WIB",
    departDate: "Sab, 19 Des 2026",
    zoneCode: "B",
    zoneName: "Timur Nusakambangan",
    routeLabel: "Cilacap -> B1 -> B3 -> Cilacap",
    etaLabel: "23 Des · 12.00",
    durationLabel: "4 hari",
    crewCount: 8,
    fuelL: 1450,
    distanceLabel: "246 mil",
    status: "Berlayar",
    actionLabel: "Lacak",
    actionHref: "/live-maps",
  },
  {
    vesselName: "KM Bahari 07",
    code: "JDW-0053",
    sibCode: "SIB-0053",
    skipper: "Darmawan Hadi",
    skipperMeta: "ANT-II · 7 trip/bln",
    departTime: "06.00 WIB",
    departDate: "Sab, 19 Des 2026",
    zoneCode: "C",
    zoneName: "Samudra Hindia Selatan",
    routeLabel: "Cilacap -> C1 -> C2 -> C4 -> Cilacap",
    etaLabel: "24 Des · 17.00",
    durationLabel: "5 hari",
    crewCount: 10,
    fuelL: 1900,
    distanceLabel: "312 mil",
    status: "Berlayar",
    actionLabel: "Lacak",
    actionHref: "/live-maps",
  },
  {
    vesselName: "KM Nusantara",
    code: "JDW-0054",
    sibCode: "SIB-0054",
    skipper: "Hendra Wijaya",
    skipperMeta: "ANT-III · 4 trip/bln",
    departTime: "13.30 WIB",
    departDate: "Sab, 19 Des 2026",
    zoneCode: "A",
    zoneName: "Selatan Cilacap",
    routeLabel: "Cilacap -> A3 -> Cilacap",
    etaLabel: "21 Des · 10.00",
    durationLabel: "2 hari",
    crewCount: 7,
    fuelL: 900,
    distanceLabel: "150 mil",
    status: "Menunggu Izin",
    actionLabel: "Verifikasi",
    actionHref: "/izin-berlayar",
  },
  {
    vesselName: "KM Laut Biru",
    code: "JDW-0055",
    sibCode: "SIB-0055",
    skipper: "Joko Santoso",
    skipperMeta: "ANT-IV · 3 trip/bln",
    departTime: "05.00 WIB",
    departDate: "Min, 20 Des 2026",
    zoneCode: "D",
    zoneName: "Barat Cilacap",
    routeLabel: "Cilacap -> D1 -> D2 -> Cilacap",
    etaLabel: "25 Des · 08.00",
    durationLabel: "5 hari",
    crewCount: 9,
    fuelL: 1350,
    distanceLabel: "228 mil",
    status: "Terjadwal",
    actionLabel: "Detail",
    actionHref: "/manage-pelayaran",
  },
  {
    vesselName: "KM Cahaya Bahari",
    code: "JDW-0056",
    sibCode: "SIB-0056",
    skipper: "Rahmat Hidayat",
    skipperMeta: "ANT-III · 5 trip/bln",
    departTime: "16.00 WIB",
    departDate: "Min, 20 Des 2026",
    zoneCode: "B",
    zoneName: "Timur Nusakambangan",
    routeLabel: "Cilacap -> B2 -> Cilacap",
    etaLabel: "24 Des · 07.00",
    durationLabel: "4 hari",
    crewCount: 8,
    fuelL: 1100,
    distanceLabel: "198 mil",
    status: "Terjadwal",
    actionLabel: "Detail",
    actionHref: "/manage-pelayaran",
  },
  {
    vesselName: "KM Karya Mina",
    code: "JDW-0049",
    sibCode: "SIB-0049",
    skipper: "Budi Santoso",
    skipperMeta: "ANT-III · 6 trip/bln",
    departTime: "05.00 WIB",
    departDate: "12 Des (aktual 05.12)",
    zoneCode: "C",
    zoneName: "Samudra Hindia Selatan",
    routeLabel: "Cilacap -> C2 -> C3 -> Cilacap",
    etaLabel: "Tiba 18 Des · 17.40",
    durationLabel: "1.120 kg",
    crewCount: 8,
    fuelL: 1620,
    distanceLabel: "264 mil",
    status: "Selesai",
    actionLabel: "Laporan",
    actionHref: "/laporan-tangkapan",
  },
];

export const SKIPPERS_ON_DUTY = [
  { initials: "SR", name: "Slamet Riyadi", meta: "KM Mutiara · ANT-III · 04.30", trips: 6 },
  { initials: "AP", name: "Agus Prasetyo", meta: "KM Samudra Jaya · ANT-III · 05.15", trips: 5 },
  { initials: "DH", name: "Darmawan Hadi", meta: "KM Bahari 07 · ANT-II · 06.00", trips: 7 },
  { initials: "HW", name: "Hendra Wijaya", meta: "KM Nusantara · ANT-III · 13.30", trips: 4 },
];

export const ZONE_SUMMARY_ROWS = [
  { code: "A", name: "Selatan Cilacap", coords: "07°50'S · 109°05'E", ships: "2 kapal", wave: "Gelombang 1,2 m", warn: false },
  { code: "B", name: "Timur Nusakambangan", coords: "07°45'S · 109°35'E", ships: "2 kapal", wave: "Gelombang 1,5 m", warn: false },
  { code: "C", name: "Samudra Hindia Selatan", coords: "08°25'S · 109°20'E", ships: "1 kapal", wave: "Gelombang 2,1 m", warn: true },
  { code: "D", name: "Barat Cilacap", coords: "08°05'S · 108°40'E", ships: "1 kapal", wave: "Gelombang 1,0 m", warn: false },
];

export const VOYAGE_REPORT_COMPLETENESS = [
  { label: "Surat Izin Berlayar (SIB)", ratio: "6 / 7", pct: 86 },
  { label: "Manifest ABK", ratio: "7 / 7", pct: 100 },
  { label: "Log book & titik penangkapan", ratio: "5 / 7", pct: 71 },
  { label: "Isi BBM & perbekalan", ratio: "6 / 7", pct: 86 },
  { label: "Cek cuaca & peringatan BMKG", ratio: "7 / 7", pct: 100 },
  { label: "Hasil tangkapan & insiden", ratio: "1 / 1", pct: 100 },
];

/* ================= TAB 4: INSIDEN ================= */

export const INCIDENT_CATEGORIES_2026 = [
  { label: "Kerusakan mesin", sub: "Perbaikan darurat teknisi, ditarik kapal terdekat", count: 19, pct: 100, dark: true },
  { label: "Cuaca buruk & gelombang", sub: "Putar haluan, berlindung, koordinasi BMKG", count: 14, pct: 74, dark: false },
  { label: "Kebocoran lambung", sub: "Pompa darurat, penambalan, ditarik ke galangan", count: 8, pct: 42, dark: false },
  { label: "Jaring tersangkut baling", sub: "Penyelam ABK memotong jaring, cek poros", count: 7, pct: 37, dark: false },
  { label: "Kehabisan BBM", sub: "Suplai BBM di laut dari kapal terdekat", count: 5, pct: 26, dark: false },
  { label: "Tubrukan / senggolan", sub: "Pemeriksaan lambung, laporan syahbandar", count: 4, pct: 21, dark: false },
  { label: "Kebakaran ruang mesin", sub: "APAR, isolasi ruang mesin, pendinginan", count: 3, pct: 16, dark: false },
  { label: "Orang jatuh ke laut (MOB)", sub: "Prosedur MOB, pencarian kapal sekitar & SAR", count: 3, pct: 16, dark: false },
];

export interface IncidentStatRow {
  id: string;
  markerNum: number;
  dateTime: string;
  reportedAt: string;
  type: string;
  severity: "Berat" | "Sedang" | "Ringan";
  handled?: boolean;
  vesselName: string;
  skipper: string;
  scheduleRef: string;
  zoneCode: "A" | "B" | "C" | "D";
  pointLabel: string;
  coords: string;
  distanceLabel: string;
  crewAffected: string;
  crewNote: string;
  crewTotal: string;
  actionSummary: string;
  rescuer: string;
  seaCondition: string;
  cause: string;
  lossRp: number;
  lossNote: string;
  timeline: { time: string; text: string }[];
}

export const INCIDENT_STAT_ROWS: IncidentStatRow[] = [
  {
    id: "INS-0063",
    markerNum: 63,
    dateTime: "19 Des · 08.15",
    reportedAt: "08.15 WIB · nahkoda",
    type: "Kerusakan mesin",
    severity: "Sedang",
    handled: true,
    vesselName: "KM Bahari 07",
    skipper: "Darmawan Hadi",
    scheduleRef: "JDW-0053",
    zoneCode: "C",
    pointLabel: "Titik C1",
    coords: "08°21'S, 109°14'E",
    distanceLabel: "28 mil",
    crewAffected: "0 dari 10",
    crewNote: "semua aman",
    crewTotal: "10 org, 0 terdampak",
    actionSummary: "Ditarik ke pelabuhan",
    rescuer: "Polairud, KM Bahari 05",
    seaCondition: "Gelombang 2,1 m · Angin 18 knot",
    cause: "Pompa pendingin macet",
    lossRp: 38000000,
    lossNote: "estimasi",
    timeline: [
      { time: "08.15", text: "Nahkoda melapor mesin utama mati" },
      { time: "08.19", text: "SOS & koordinat terkirim ke pusat" },
      { time: "08.27", text: "Polairud & KM Bahari 05 dihubungi" },
      { time: "08.41", text: "KM Bahari 05 tiba, tali tunda dipasang" },
      { time: "09.00", text: "Kapal ditarik menuju Pel. Cilacap" },
      { time: "~11.30", text: "Estimasi tiba & inspeksi mesin" },
    ],
  },
  {
    id: "INS-0062",
    markerNum: 62,
    dateTime: "16 Des · 21.40",
    reportedAt: "21.40 WIB · nahkoda",
    type: "Cuaca buruk",
    severity: "Berat",
    vesselName: "KM Karya Mina",
    skipper: "Budi Santoso",
    scheduleRef: "JDW-0049",
    zoneCode: "C",
    pointLabel: "Titik C3",
    coords: "08°34'S, 109°22'E",
    distanceLabel: "71 mil",
    crewAffected: "2 dari 8",
    crewNote: "luka ringan",
    crewTotal: "8 org, 2 luka ringan",
    actionSummary: "Putar haluan, evakuasi",
    rescuer: "Basarnas, Lanal",
    seaCondition: "Gelombang 3,2 m · Angin 26 knot",
    cause: "Badai lokal & gelombang tinggi",
    lossRp: 64000000,
    lossNote: "jaring & muatan",
    timeline: [
      { time: "21.40", text: "Peringatan gelombang 3,2 m diterima kapal" },
      { time: "21.52", text: "Basarnas & Lanal Cilacap siaga" },
      { time: "22.30", text: "Kapal berlindung di sisi timur pulau" },
      { time: "02.15", text: "2 kru luka ringan dirawat di dermaga" },
    ],
  },
  {
    id: "INS-0061",
    markerNum: 61,
    dateTime: "14 Des · 02.10",
    reportedAt: "02.10 WIB · nahkoda",
    type: "Baling-baling terjerat",
    severity: "Ringan",
    vesselName: "KM Laut Biru",
    skipper: "Joko Santoso",
    scheduleRef: "JDW-0036",
    zoneCode: "D",
    pointLabel: "Titik D1",
    coords: "08°04'S, 108°42'E",
    distanceLabel: "45 mil",
    crewAffected: "0 dari 9",
    crewNote: "semua aman",
    crewTotal: "9 org, 0 terdampak",
    actionSummary: "Jaring dipotong ABK",
    rescuer: "Mandiri",
    seaCondition: "Gelombang 1,1 m · Angin 9 knot",
    cause: "Jaring hanyut tidak bertanda",
    lossRp: 7000000,
    lossNote: "jaring rusak",
    timeline: [
      { time: "02.10", text: "Getaran poros dilaporkan kamar mesin" },
      { time: "02.35", text: "ABK memotong jaring di permukaan" },
      { time: "03.05", text: "Kapal kembali melaju normal" },
    ],
  },
  {
    id: "INS-0060",
    markerNum: 60,
    dateTime: "11 Des · 13.25",
    reportedAt: "13.25 WIB · nahkoda",
    type: "Kebocoran lambung",
    severity: "Berat",
    vesselName: "KM Nusantara",
    skipper: "Hendra Wijaya",
    scheduleRef: "JDW-0037",
    zoneCode: "A",
    pointLabel: "Titik A2",
    coords: "07°54'S, 109°03'E",
    distanceLabel: "38 mil",
    crewAffected: "1 dari 7",
    crewNote: "luka ringan",
    crewTotal: "7 org, 1 luka ringan",
    actionSummary: "Pompa darurat, tarik",
    rescuer: "Basarnas, KPLP",
    seaCondition: "Gelombang 1,8 m · Angin 15 knot",
    cause: "Retak sambungan lambung depan",
    lossRp: 52000000,
    lossNote: "perbaikan galangan",
    timeline: [
      { time: "13.25", text: "Sensor palka mendeteksi rembesan air" },
      { time: "13.38", text: "Pompa darurat diaktifkan penuh" },
      { time: "14.20", text: "KPLP tiba dan mengawal ke galangan" },
    ],
  },
  {
    id: "INS-0059",
    markerNum: 59,
    dateTime: "08 Des · 19.05",
    reportedAt: "19.05 WIB · nahkoda",
    type: "Kehabisan BBM",
    severity: "Ringan",
    vesselName: "KM Cahaya Bahari",
    skipper: "Rahmat Hidayat",
    scheduleRef: "JDW-0035",
    zoneCode: "B",
    pointLabel: "Titik B1",
    coords: "07°49'S, 109°30'E",
    distanceLabel: "62 mil",
    crewAffected: "0 dari 8",
    crewNote: "semua aman",
    crewTotal: "8 org, 0 terdampak",
    actionSummary: "Suplai BBM di laut",
    rescuer: "Kapal nelayan",
    seaCondition: "Gelombang 1,4 m · Angin 12 knot",
    cause: "Arus kuat menambah konsumsi solar",
    lossRp: 4000000,
    lossNote: "BBM & waktu",
    timeline: [
      { time: "19.05", text: "Tangki cadangan di bawah 10%" },
      { time: "19.45", text: "Transfer 270 L solar dari kapal sekitar" },
      { time: "20.20", text: "Kapal kembali menuju Pel. Cilacap" },
    ],
  },
  {
    id: "INS-0058",
    markerNum: 58,
    dateTime: "05 Des · 06.50",
    reportedAt: "06.50 WIB · nahkoda",
    type: "Orang jatuh ke laut",
    severity: "Berat",
    vesselName: "KM Samudra Jaya",
    skipper: "Agus Prasetyo",
    scheduleRef: "JDW-0033",
    zoneCode: "B",
    pointLabel: "Titik B3",
    coords: "07°52'S, 109°41'E",
    distanceLabel: "66 mil",
    crewAffected: "1 dari 8",
    crewNote: "temu 19 mnt",
    crewTotal: "8 org, 1 berhasil ditemukan",
    actionSummary: "Prosedur MOB, cari",
    rescuer: "Basarnas, kapal",
    seaCondition: "Gelombang 1,9 m · Angin 14 knot",
    cause: "Terpeleset saat menarik tali",
    lossRp: 2000000,
    lossNote: "biaya medis",
    timeline: [
      { time: "06.50", text: "Alarm MOB ditekan dari anjungan" },
      { time: "07.09", text: "ABK ditemukan selamat 400 m di buritan" },
      { time: "07.30", text: "Observasi medis lanjutan di kapal" },
    ],
  },
  {
    id: "INS-0057",
    markerNum: 57,
    dateTime: "02 Des · 23.30",
    reportedAt: "23.30 WIB · nahkoda",
    type: "Kebakaran ruang mesin",
    severity: "Berat",
    vesselName: "KM Mutiara",
    skipper: "Slamet Riyadi",
    scheduleRef: "JDW-0034",
    zoneCode: "A",
    pointLabel: "Titik A1",
    coords: "07°48'S, 109°00'E",
    distanceLabel: "32 mil",
    crewAffected: "1 dari 9",
    crewNote: "luka bakar rgn",
    crewTotal: "9 org, 1 luka bakar ringan",
    actionSummary: "APAR, isolasi mesin",
    rescuer: "Lanal, tim medis",
    seaCondition: "Gelombang 1,3 m · Angin 10 knot",
    cause: "Korsleting panel distribusi kanan",
    lossRp: 19000000,
    lossNote: "panel & kabel",
    timeline: [
      { time: "23.30", text: "Asap terdeteksi di panel mesin" },
      { time: "23.34", text: "Api dipadamkan dengan 2 APAR CO2" },
      { time: "00.15", text: "Lanal mengawal kapal kembali ke dermaga" },
    ],
  },
];

export const RESCUERS_SUMMARY = [
  { name: "Basarnas Cilacap", sub: "Respons rata-rata 24 menit", count: 3, pct: 86, color: "#0B2D6B" },
  { name: "Lanal Cilacap (TNI AL)", sub: "Respons rata-rata 29 menit", count: 2, pct: 58, color: "#1668E3" },
  { name: "Polairud & KPLP", sub: "Respons rata-rata 25 menit", count: 2, pct: 58, color: "#3B82F6" },
];

export const LOSS_BREAKDOWN = [
  { label: "Kerusakan kapal & mesin", amountRp: 121000000, pct: 65, color: "#0B2D6B" },
  { label: "Hasil tangkapan & jaring", amountRp: 38000000, pct: 20, color: "#1668E3" },
  { label: "Biaya evakuasi & SAR", amountRp: 16000000, pct: 9, color: "#3B82F6" },
  { label: "BBM & perbekalan", amountRp: 11000000, pct: 6, color: "#93C5FD" },
];

export const MONTHLY_INCIDENTS_2026 = [
  { month: "Jan", count: 4 },
  { month: "Feb", count: 5 },
  { month: "Mar", count: 6 },
  { month: "Apr", count: 4 },
  { month: "Mei", count: 5 },
  { month: "Jun", count: 5 },
  { month: "Jul", count: 6 },
  { month: "Agu", count: 6 },
  { month: "Sep", count: 4 },
  { month: "Okt", count: 8, peak: true },
  { month: "Nov", count: 3 },
  { month: "Des", count: 7, current: true },
];

export function formatRp(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export function formatJt(value: number, decimals = 1): string {
  const jt = value / 1_000_000;
  return `Rp ${jt.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} jt`;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escape = (cell: string | number) => {
    const s = String(cell);
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
