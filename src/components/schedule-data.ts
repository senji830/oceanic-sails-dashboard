export type ScheduleStatus =
  | "Draf"
  | "Menunggu konfirmasi"
  | "Terjadwal"
  | "Berlayar"
  | "Berlayar · SOS"
  | "Tanpa sinyal"
  | "Selesai";

export interface CrewConfirmation {
  id: string;
  initials: string;
  name: string;
  role: string;
  code: string;
  email: string;
  status: "Menerima" | "Menolak" | "Menunggu";
  timeNote: string;
  reason?: string;
}

export interface ScheduleItem {
  id: string;
  createdDate: string;
  shipName: string;
  gtNumber: string;
  pier: string;
  zone: string;
  zoneKey: "Zona A" | "Zona B" | "Zona C";
  routeSummary: string;
  departLabel: string;
  returnLabel: string;
  dateHeading: string;
  skipperInitials: string;
  skipperName: string;
  crewChips: string[];
  crewExtraCount: number;
  confirmedCount: number;
  totalCrew: number;
  confirmationText: string;
  status: ScheduleStatus;
  // Calendar Gantt placement (days 12..25 Dec -> index 0..13)
  calStartIdx: number;
  calSpan: number;
  calLabel: string;
  // Financial & result
  crewSupplyCost: number;
  shipSupplyCost: number;
  totalPlannedCost: number;
  breakEvenKg: number;
  completedResult?: {
    reportCode: string;
    netCatchKg: number;
    catchValue: number;
    taxAmount: number;
    actualCost: number;
    netProfit: number;
    varianceNote: string;
  };
  confirmations: CrewConfirmation[];
}

export interface VesselOption {
  id: string;
  name: string;
  gtNumber: string;
  pier: string;
  availability: "Tersedia" | "Terjadwal 16 Des" | "Sedang berlayar";
  available: boolean;
}

export interface SkipperOption {
  id: string;
  initials: string;
  name: string;
  code: string;
  availability: "Tersedia" | "Bentrok jadwal" | "Dokumen habis";
  available: boolean;
  voyages: string;
  experience: string;
  lastTrip: string;
  badges: string[];
  note?: string;
}

export interface CrewOption {
  id: string;
  initials: string;
  name: string;
  code: string;
  role: "Juru Mesin" | "Juru Mudi" | "ABK";
  availability: string;
  available: boolean;
  warning?: string;
}

export interface ZoneOption {
  key: "Zona A" | "Zona B" | "Zona C";
  title: string;
  subtitle: string;
  distanceKm: number;
  roundTripKm: number;
  etaText: string;
  buoyCoverage: string;
}

export const VESSEL_OPTIONS: VesselOption[] = [
  {
    id: "km-cahaya-timur",
    name: "KM Cahaya Timur",
    gtNumber: "GT-15-0288",
    pier: "Dermaga 3",
    availability: "Tersedia",
    available: true,
  },
  {
    id: "km-laut-biru",
    name: "KM Laut Biru",
    gtNumber: "GT-20-0642",
    pier: "Dermaga 2",
    availability: "Terjadwal 16 Des",
    available: false,
  },
  {
    id: "km-mutiara",
    name: "KM Mutiara",
    gtNumber: "GT-16-0289",
    pier: "Dermaga 1",
    availability: "Sedang berlayar",
    available: false,
  },
  {
    id: "km-bahari-07",
    name: "KM Bahari 07",
    gtNumber: "GT-14-0356",
    pier: "Dermaga 2",
    availability: "Sedang berlayar",
    available: false,
  },
];

export const ZONE_OPTIONS: ZoneOption[] = [
  {
    key: "Zona A",
    title: "Zona A · Selatan Cilacap",
    subtitle: "38 km dari dermaga · 1-2 hari",
    distanceKm: 38,
    roundTripKm: 76,
    etaText: "~3 j 30 mnt",
    buoyCoverage: "96%",
  },
  {
    key: "Zona B",
    title: "Zona B · Barat Cilacap",
    subtitle: "46 km dari dermaga · 1-2 hari",
    distanceKm: 46,
    roundTripKm: 92,
    etaText: "~4 j 15 mnt",
    buoyCoverage: "91%",
  },
  {
    key: "Zona C",
    title: "Zona C · Timur Cilacap",
    subtitle: "53 km dari dermaga · 2-3 hari",
    distanceKm: 53,
    roundTripKm: 106,
    etaText: "~4 j 50 mnt",
    buoyCoverage: "94%",
  },
];

export const SKIPPER_OPTIONS: SkipperOption[] = [
  {
    id: "joko-prasetyo",
    initials: "JP",
    name: "Joko Prasetyo",
    code: "Nahkoda · 555-006",
    availability: "Tersedia",
    available: true,
    voyages: "24 kali",
    experience: "12 tahun",
    lastTrip: "28 Nov",
    badges: ["Buku Pelaut", "Sertifikat", "STCW"],
  },
  {
    id: "dedi-kurniawan",
    initials: "DK",
    name: "Dedi Kurniawan",
    code: "Nahkoda · 555-005",
    availability: "Bentrok jadwal",
    available: false,
    voyages: "31 kali",
    experience: "15 tahun",
    lastTrip: "10 Des",
    badges: [],
    note: "Ditugaskan di KM Laut Biru (16 Des)",
  },
  {
    id: "fajar-nugroho",
    initials: "FN",
    name: "Fajar Nugroho",
    code: "Nahkoda · 555-007",
    availability: "Dokumen habis",
    available: false,
    voyages: "18 kali",
    experience: "9 tahun",
    lastTrip: "02 Des",
    badges: [],
    note: "Sertifikat Keahlian habis (05 Des)",
  },
];

export const CREW_OPTIONS: CrewOption[] = [
  {
    id: "agus-setiawan",
    initials: "AS",
    name: "Agus Setiawan",
    code: "333-011 · Juru Mesin",
    role: "Juru Mesin",
    availability: "Aktif",
    available: true,
  },
  {
    id: "bayu-saputra",
    initials: "BS",
    name: "Bayu Saputra",
    code: "333-012 · Juru Mudi",
    role: "Juru Mudi",
    availability: "Aktif",
    available: true,
  },
  {
    id: "candra-wijaya",
    initials: "CW",
    name: "Candra Wijaya",
    code: "333-013 · ABK",
    role: "ABK",
    availability: "Aktif",
    available: true,
  },
  {
    id: "dimas-pratama",
    initials: "DP",
    name: "Dimas Pratama",
    code: "333-014 · ABK",
    role: "ABK",
    availability: "Aktif",
    available: true,
    warning: "BPJS habis 24 Des",
  },
  {
    id: "eko-susanto",
    initials: "ES",
    name: "Eko Susanto",
    code: "333-015 · ABK",
    role: "ABK",
    availability: "Aktif",
    available: true,
  },
  {
    id: "fikri-ramadhan",
    initials: "FR",
    name: "Fikri Ramadhan",
    code: "333-016 · ABK",
    role: "ABK",
    availability: "Aktif",
    available: true,
  },
  {
    id: "gilang-mahendra",
    initials: "GM",
    name: "Gilang Mahendra",
    code: "333-017 · Juru Mesin",
    role: "Juru Mesin",
    availability: "Sedang berlayar · 14 Des",
    available: false,
  },
  {
    id: "hendra-gunawan",
    initials: "HG",
    name: "Hendra Gunawan",
    code: "333-018 · ABK",
    role: "ABK",
    availability: "Sertifikat habis 08 Des",
    available: false,
  },
];

const DEFAULT_PENDING_CONFIRMATIONS: CrewConfirmation[] = [
  {
    id: "dk",
    initials: "DK",
    name: "Dedi Kurniawan",
    role: "Nahkoda",
    code: "555-005",
    email: "dedi.kurniawan@email.com",
    status: "Menerima",
    timeNote: "16.55",
  },
  {
    id: "as",
    initials: "AS",
    name: "Agus Setiawan",
    role: "Kru",
    code: "333-011",
    email: "agus.setiawan@email.com",
    status: "Menerima",
    timeNote: "16.58",
  },
  {
    id: "bs",
    initials: "BS",
    name: "Bayu Saputra",
    role: "Kru",
    code: "333-012",
    email: "bayu.saputra@email.com",
    status: "Menerima",
    timeNote: "17.02",
  },
  {
    id: "cw",
    initials: "CW",
    name: "Candra Wijaya",
    role: "Kru",
    code: "333-013",
    email: "candra.wijaya@email.com",
    status: "Menerima",
    timeNote: "17.10",
  },
  {
    id: "dp",
    initials: "DP",
    name: "Dimas Pratama",
    role: "Kru",
    code: "333-014",
    email: "dimas.pratama@email.com",
    status: "Menerima",
    timeNote: "17.15",
  },
  {
    id: "es",
    initials: "ES",
    name: "Eko Susanto",
    role: "Kru",
    code: "333-015",
    email: "eko.susanto@email.com",
    status: "Menolak",
    timeNote: "17.20 · sakit",
    reason: "sakit",
  },
  {
    id: "fr",
    initials: "FR",
    name: "Fikri Ramadhan",
    role: "Kru",
    code: "333-016",
    email: "fikri.ramadhan@email.com",
    status: "Menunggu",
    timeNote: "Dikirim 16.42",
  },
];

const DEFAULT_COMPLETED_CONFIRMATIONS: CrewConfirmation[] =
  DEFAULT_PENDING_CONFIRMATIONS.map((c, idx) => ({
    ...c,
    status: "Menerima",
    timeNote: ["16.55", "16.58", "17.02", "17.10", "17.15", "17.20", "17.25"][
      idx
    ],
    reason: undefined,
  }));

export const EMAIL_RECIPIENTS_DRAFT = [
  {
    initials: "JP",
    name: "Joko Prasetyo",
    role: "Nahkoda",
    email: "joko.prasetyo@email.com",
  },
  {
    initials: "AS",
    name: "Agus Setiawan",
    role: "Juru Mesin",
    email: "agus.setiawan@email.com",
  },
  {
    initials: "BS",
    name: "Bayu Saputra",
    role: "Juru Mudi",
    email: "bayu.saputra@email.com",
  },
  {
    initials: "CW",
    name: "Candra Wijaya",
    role: "ABK",
    email: "candra.wijaya@email.com",
  },
  {
    initials: "DP",
    name: "Dimas Pratama",
    role: "ABK",
    email: "dimas.pratama@email.com",
  },
  {
    initials: "ES",
    name: "Eko Susanto",
    role: "ABK",
    email: "eko.susanto@email.com",
  },
  {
    initials: "FR",
    name: "Fikri Ramadhan",
    role: "ABK",
    email: "fikri.ramadhan@email.com",
  },
];

export const INITIAL_SCHEDULES: ScheduleItem[] = [
  {
    id: "JDW-0046",
    createdDate: "Dibuat 11 Des",
    shipName: "KM Cahaya Timur",
    gtNumber: "GT-15-0288",
    pier: "Dermaga 3",
    zone: "Zona A · Selatan",
    zoneKey: "Zona A",
    routeSummary: "4 titik · 78 km",
    departLabel: "16 Des · 05.00",
    returnLabel: "17 Des · 14.00",
    dateHeading: "Rab, 16 Des 2026",
    skipperInitials: "JP",
    skipperName: "Joko Prasetyo",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 0,
    totalCrew: 7,
    confirmationText: "Belum dikirim",
    status: "Draf",
    calStartIdx: 4,
    calSpan: 2,
    calLabel: "JDW-0046 · Draf",
    crewSupplyCost: 906000,
    shipSupplyCost: 1732000,
    totalPlannedCost: 2638000,
    breakEvenKg: 90,
    confirmations: DEFAULT_PENDING_CONFIRMATIONS,
  },
  {
    id: "JDW-0045",
    createdDate: "Dibuat 11 Des",
    shipName: "KM Laut Biru",
    gtNumber: "GT-20-0642",
    pier: "Dermaga 2",
    zone: "Zona A · Selatan",
    zoneKey: "Zona A",
    routeSummary: "4 titik · 74 km",
    departLabel: "16 Des · 05.00",
    returnLabel: "17 Des · 14.00",
    dateHeading: "Rab, 16 Des 2026",
    skipperInitials: "DK",
    skipperName: "Dedi Kurniawan",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 5,
    totalCrew: 7,
    confirmationText: "5 dari 7",
    status: "Menunggu konfirmasi",
    calStartIdx: 4,
    calSpan: 2,
    calLabel: "JDW-0045 · 5 dari 7",
    crewSupplyCost: 880000,
    shipSupplyCost: 1570000,
    totalPlannedCost: 2450000,
    breakEvenKg: 83,
    confirmations: DEFAULT_PENDING_CONFIRMATIONS,
  },
  {
    id: "JDW-0044",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Samudra Jaya",
    gtNumber: "GT-18-0421",
    pier: "Dermaga 1",
    zone: "Zona A · Selatan",
    zoneKey: "Zona A",
    routeSummary: "4 titik · 81 km",
    departLabel: "12 Des · 12.00",
    returnLabel: "13 Des · 18.00",
    dateHeading: "Sab, 12 Des 2026",
    skipperInitials: "BS",
    skipperName: "Budi Santoso",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 2,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Berlayar · SOS",
    calStartIdx: 0,
    calSpan: 2,
    calLabel: "Berlayar · SOS",
    crewSupplyCost: 860000,
    shipSupplyCost: 1620000,
    totalPlannedCost: 2480000,
    breakEvenKg: 84,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0043",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Bahari 07",
    gtNumber: "GT-14-0356",
    pier: "Dermaga 2",
    zone: "Zona B · Barat",
    zoneKey: "Zona B",
    routeSummary: "4 titik · 92 km",
    departLabel: "12 Des · 05.00",
    returnLabel: "13 Des · 20.00",
    dateHeading: "Sab, 12 Des 2026",
    skipperInitials: "HP",
    skipperName: "Hadi Prasetyo",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Berlayar",
    calStartIdx: 0,
    calSpan: 2,
    calLabel: "Berlayar",
    crewSupplyCost: 890000,
    shipSupplyCost: 1640000,
    totalPlannedCost: 2530000,
    breakEvenKg: 86,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0042",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Mutiara",
    gtNumber: "GT-16-0289",
    pier: "Dermaga 1",
    zone: "Zona C · Timur",
    zoneKey: "Zona C",
    routeSummary: "4 titik · 106 km",
    departLabel: "12 Des · 04.00",
    returnLabel: "14 Des · 06.00",
    dateHeading: "Sab, 12 Des 2026",
    skipperInitials: "RH",
    skipperName: "Rizal Hidayat",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Berlayar",
    calStartIdx: 0,
    calSpan: 3,
    calLabel: "Berlayar",
    crewSupplyCost: 940000,
    shipSupplyCost: 1790000,
    totalPlannedCost: 2730000,
    breakEvenKg: 93,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0041",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Nusantara",
    gtNumber: "GT-13-0244",
    pier: "Dermaga 3",
    zone: "Zona B · Barat",
    zoneKey: "Zona B",
    routeSummary: "4 titik · 68 km",
    departLabel: "12 Des · 06.00",
    returnLabel: "13 Des · 10.00",
    dateHeading: "Sab, 12 Des 2026",
    skipperInitials: "AS",
    skipperName: "Anwar Saputra",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Tanpa sinyal",
    calStartIdx: 0,
    calSpan: 2,
    calLabel: "Tanpa sinyal",
    crewSupplyCost: 850000,
    shipSupplyCost: 1520000,
    totalPlannedCost: 2370000,
    breakEvenKg: 80,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0047",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Bahari 07",
    gtNumber: "GT-14-0356",
    pier: "Dermaga 2",
    zone: "Zona A · Selatan",
    zoneKey: "Zona A",
    routeSummary: "4 titik · 79 km",
    departLabel: "18 Des · 05.00",
    returnLabel: "19 Des · 14.00",
    dateHeading: "Jum, 18 Des 2026",
    skipperInitials: "HP",
    skipperName: "Hadi Prasetyo",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Terjadwal",
    calStartIdx: 6,
    calSpan: 2,
    calLabel: "JDW-0047",
    crewSupplyCost: 880000,
    shipSupplyCost: 1570000,
    totalPlannedCost: 2450000,
    breakEvenKg: 83,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0040",
    createdDate: "Dibuat 10 Des",
    shipName: "KM Laut Biru",
    gtNumber: "GT-20-0642",
    pier: "Dermaga 2",
    zone: "Zona A · Selatan",
    zoneKey: "Zona A",
    routeSummary: "4 titik · 74 km",
    departLabel: "09 Des · 04.00",
    returnLabel: "10 Des · 16.30",
    dateHeading: "Rab, 16 Des 2026",
    skipperInitials: "DK",
    skipperName: "Dedi Kurniawan",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Selesai",
    calStartIdx: 0,
    calSpan: 0,
    calLabel: "Selesai",
    crewSupplyCost: 880000,
    shipSupplyCost: 1570000,
    totalPlannedCost: 2450000,
    breakEvenKg: 83,
    completedResult: {
      reportCode: "LTK-0031",
      netCatchKg: 221,
      catchValue: 6020000,
      taxAmount: 150500,
      actualCost: 2510000,
      netProfit: 3359500,
      varianceNote: "Modal realisasi +Rp 60.000 dari rencana",
    },
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
  {
    id: "JDW-0048",
    createdDate: "Dibuat 11 Des",
    shipName: "KM Mutiara",
    gtNumber: "GT-16-0289",
    pier: "Dermaga 1",
    zone: "Zona C · Timur",
    zoneKey: "Zona C",
    routeSummary: "4 titik · 104 km",
    departLabel: "19 Des · 04.00",
    returnLabel: "21 Des · 06.00",
    dateHeading: "Sab, 19 Des 2026",
    skipperInitials: "RH",
    skipperName: "Rizal Hidayat",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 3,
    confirmedCount: 3,
    totalCrew: 7,
    confirmationText: "3 dari 7",
    status: "Menunggu konfirmasi",
    calStartIdx: 7,
    calSpan: 2,
    calLabel: "JDW-0048 · 3 dari 7",
    crewSupplyCost: 920000,
    shipSupplyCost: 1710000,
    totalPlannedCost: 2630000,
    breakEvenKg: 89,
    confirmations: DEFAULT_PENDING_CONFIRMATIONS,
  },
  {
    id: "JDW-0049",
    createdDate: "Dibuat 11 Des",
    shipName: "KM Samudra Jaya",
    gtNumber: "GT-18-0421",
    pier: "Dermaga 1",
    zone: "Zona B · Barat",
    zoneKey: "Zona B",
    routeSummary: "4 titik · 88 km",
    departLabel: "20 Des · 05.00",
    returnLabel: "21 Des · 16.00",
    dateHeading: "Min, 20 Des 2026",
    skipperInitials: "BS",
    skipperName: "Budi Santoso",
    crewChips: ["AS", "RM", "YB"],
    crewExtraCount: 2,
    confirmedCount: 7,
    totalCrew: 7,
    confirmationText: "7 dari 7",
    status: "Terjadwal",
    calStartIdx: 8,
    calSpan: 2,
    calLabel: "JDW-0049",
    crewSupplyCost: 870000,
    shipSupplyCost: 1590000,
    totalPlannedCost: 2460000,
    breakEvenKg: 84,
    confirmations: DEFAULT_COMPLETED_CONFIRMATIONS,
  },
];

export const CALENDAR_DAYS = [
  { day: "Sab", num: 12, today: true },
  { day: "Min", num: 13 },
  { day: "Sen", num: 14 },
  { day: "Sel", num: 15 },
  { day: "Rab", num: 16 },
  { day: "Kam", num: 17 },
  { day: "Jum", num: 18 },
  { day: "Sab", num: 19 },
  { day: "Min", num: 20 },
  { day: "Sen", num: 21 },
  { day: "Sel", num: 22 },
  { day: "Rab", num: 23 },
  { day: "Kam", num: 24 },
  { day: "Jum", num: 25 },
];

export function formatRupiah(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}
