export type CatchReportStatus =
  | "Perlu verifikasi"
  | "Perlu koreksi"
  | "Terverifikasi";

export interface TankScanRow {
  tank: string;
  species: string;
  color: string;
  refPrice: number;
  aiWeightKg: number;
  crewWeightKg: number;
  aiConfidence: number;
  iceKg: number;
  waterKg: number;
  statusLabel: string;
  hasDiff: boolean;
}

export interface SpeciesSummaryRow {
  species: string;
  color: string;
  grossKg: number;
  iceKg: number;
  waterKg: number;
  refPrice: number;
  defaultFinalPrice: number;
  sharePct: number;
}

export interface CatchReportRecord {
  id: string;
  scheduleId: string;
  shipName: string;
  skipperInitials: string;
  skipperShort: string;
  skipperFull: string;
  skipperCode: string;
  zoneLabel: string;
  voyageRange: string;
  returnedLabel: string;
  sentAtLabel: string;
  pinApprovedLabel: string;
  tanksCount: number;
  dominantSpecies: string;
  dominantColor: string;
  totalKg: number;
  aiAccuracy: number;
  estimatedValue: number;
  status: CatchReportStatus;
  verifiedNote?: string;
  verifiedAt?: string;
  tanks: TankScanRow[];
  speciesRecap: SpeciesSummaryRow[];
  fuelCilacap: number;
  fuelOtherPort: number;
  operationalModal: number;
}

export const MONTHLY_COMPOSITION = [
  { species: "Tongkol", kg: 392, pct: 31, color: "#1463FF" },
  { species: "Cakalang", kg: 280, pct: 22, color: "#3B82F6" },
  { species: "Tuna", kg: 154, pct: 12, color: "#0F2A66" },
  { species: "Layur", kg: 120, pct: 10, color: "#60A5FA" },
  { species: "Kembung", kg: 204, pct: 16, color: "#93C5FD" },
  { species: "Cumi-cumi", kg: 100, pct: 8, color: "#475569" },
];

const DEFAULT_TANKS: TankScanRow[] = [
  {
    tank: "T1",
    species: "Tongkol",
    color: "#1463FF",
    refPrice: 22000,
    aiWeightKg: 62,
    crewWeightKg: 62,
    aiConfidence: 97,
    iceKg: 5,
    waterKg: 2,
    statusLabel: "Sesuai",
    hasDiff: false,
  },
  {
    tank: "T2",
    species: "Tongkol",
    color: "#1463FF",
    refPrice: 22000,
    aiWeightKg: 48,
    crewWeightKg: 48,
    aiConfidence: 95,
    iceKg: 3,
    waterKg: 1,
    statusLabel: "Sesuai",
    hasDiff: false,
  },
  {
    tank: "T3",
    species: "Cakalang",
    color: "#3B82F6",
    refPrice: 28000,
    aiWeightKg: 44,
    crewWeightKg: 44,
    aiConfidence: 94,
    iceKg: 4,
    waterKg: 1,
    statusLabel: "Sesuai",
    hasDiff: false,
  },
  {
    tank: "T4",
    species: "Kembung",
    color: "#93C5FD",
    refPrice: 20000,
    aiWeightKg: 36,
    crewWeightKg: 38,
    aiConfidence: 92,
    iceKg: 3,
    waterKg: 1,
    statusLabel: "Selisih 2 kg",
    hasDiff: true,
  },
  {
    tank: "T5",
    species: "Cumi-cumi",
    color: "#475569",
    refPrice: 55000,
    aiWeightKg: 24,
    crewWeightKg: 24,
    aiConfidence: 96,
    iceKg: 2,
    waterKg: 1,
    statusLabel: "Sesuai",
    hasDiff: false,
  },
];

const DEFAULT_SPECIES_RECAP: SpeciesSummaryRow[] = [
  {
    species: "Tongkol",
    color: "#1463FF",
    grossKg: 110,
    iceKg: 8,
    waterKg: 3,
    refPrice: 22000,
    defaultFinalPrice: 23000,
    sharePct: 51,
  },
  {
    species: "Cakalang",
    color: "#3B82F6",
    grossKg: 44,
    iceKg: 4,
    waterKg: 1,
    refPrice: 28000,
    defaultFinalPrice: 28000,
    sharePct: 21,
  },
  {
    species: "Kembung",
    color: "#93C5FD",
    grossKg: 36,
    iceKg: 3,
    waterKg: 1,
    refPrice: 20000,
    defaultFinalPrice: 19000,
    sharePct: 17,
  },
  {
    species: "Cumi-cumi",
    color: "#475569",
    grossKg: 24,
    iceKg: 2,
    waterKg: 1,
    refPrice: 55000,
    defaultFinalPrice: 56000,
    sharePct: 11,
  },
];

export const INITIAL_CATCH_REPORTS: CatchReportRecord[] = [
  {
    id: "LTK-0031",
    scheduleId: "JDW-0040",
    shipName: "KM Mutiara",
    skipperInitials: "RH",
    skipperShort: "Rizal H.",
    skipperFull: "Rizal Hidayat",
    skipperCode: "555-003",
    zoneLabel: "Zona C Timur",
    voyageRange: "09 Des · 04.00 → 10 Des · 16.00",
    returnedLabel: "10 Des · 16.00",
    sentAtLabel: "10 Des · 16.40",
    pinApprovedLabel: "PIN · 10 Des · 16.42",
    tanksCount: 5,
    dominantSpecies: "Tongkol",
    dominantColor: "#1463FF",
    totalKg: 214,
    aiAccuracy: 96,
    estimatedValue: 5692000,
    status: "Perlu verifikasi",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 800000,
    fuelOtherPort: 150000,
    operationalModal: 1300000,
  },
  {
    id: "LTK-0030",
    scheduleId: "JDW-0039",
    shipName: "KM Samudra Jaya",
    skipperInitials: "BS",
    skipperShort: "Budi S.",
    skipperFull: "Budi Santoso",
    skipperCode: "555-001",
    zoneLabel: "Zona A Selatan",
    voyageRange: "05 Des · 05.00 → 06 Des · 15.00",
    returnedLabel: "06 Des · 15.00",
    sentAtLabel: "06 Des · 15.35",
    pinApprovedLabel: "PIN · 06 Des · 15.38",
    tanksCount: 4,
    dominantSpecies: "Cakalang",
    dominantColor: "#3B82F6",
    totalKg: 188,
    aiAccuracy: 94,
    estimatedValue: 5120000,
    status: "Perlu verifikasi",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 760000,
    fuelOtherPort: 120000,
    operationalModal: 1250000,
  },
  {
    id: "LTK-0029",
    scheduleId: "JDW-0038",
    shipName: "KM Bahari 07",
    skipperInitials: "HP",
    skipperShort: "Hadi P.",
    skipperFull: "Hadi Prasetyo",
    skipperCode: "555-002",
    zoneLabel: "Zona B Barat",
    voyageRange: "04 Des · 05.00 → 05 Des · 19.00",
    returnedLabel: "05 Des · 19.00",
    sentAtLabel: "05 Des · 19.30",
    pinApprovedLabel: "PIN · 05 Des · 19.34",
    tanksCount: 4,
    dominantSpecies: "Tuna",
    dominantColor: "#0F2A66",
    totalKg: 126,
    aiAccuracy: 81,
    estimatedValue: 4280000,
    status: "Perlu koreksi",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 720000,
    fuelOtherPort: 110000,
    operationalModal: 1180000,
  },
  {
    id: "LTK-0028",
    scheduleId: "JDW-0037",
    shipName: "KM Nusantara",
    skipperInitials: "AS",
    skipperShort: "Anwar S.",
    skipperFull: "Anwar Saputra",
    skipperCode: "555-004",
    zoneLabel: "Zona B Barat",
    voyageRange: "03 Des · 06.00 → 04 Des · 14.00",
    returnedLabel: "04 Des · 14.00",
    sentAtLabel: "04 Des · 14.25",
    pinApprovedLabel: "PIN · 04 Des · 14.28",
    tanksCount: 3,
    dominantSpecies: "Layur",
    dominantColor: "#60A5FA",
    totalKg: 102,
    aiAccuracy: 95,
    estimatedValue: 3160000,
    status: "Terverifikasi",
    verifiedAt: "04 Des 2026 · 15.10",
    verifiedNote: "Semua tangki sesuai hasil scan AI.",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 650000,
    fuelOtherPort: 0,
    operationalModal: 1100000,
  },
  {
    id: "LTK-0027",
    scheduleId: "JDW-0036",
    shipName: "KM Laut Biru",
    skipperInitials: "DK",
    skipperShort: "Dedi K.",
    skipperFull: "Dedi Kurniawan",
    skipperCode: "555-005",
    zoneLabel: "Zona A Selatan",
    voyageRange: "02 Des · 05.00 → 03 Des · 16.00",
    returnedLabel: "03 Des · 16.00",
    sentAtLabel: "03 Des · 16.20",
    pinApprovedLabel: "PIN · 03 Des · 16.25",
    tanksCount: 4,
    dominantSpecies: "Kembung",
    dominantColor: "#93C5FD",
    totalKg: 176,
    aiAccuracy: 97,
    estimatedValue: 4840000,
    status: "Terverifikasi",
    verifiedAt: "03 Des 2026 · 17.05",
    verifiedNote: "Data tangkapan telah dikunci.",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 740000,
    fuelOtherPort: 90000,
    operationalModal: 1200000,
  },
  {
    id: "LTK-0026",
    scheduleId: "JDW-0035",
    shipName: "KM Mutiara",
    skipperInitials: "RH",
    skipperShort: "Rizal H.",
    skipperFull: "Rizal Hidayat",
    skipperCode: "555-003",
    zoneLabel: "Zona C Timur",
    voyageRange: "01 Des · 04.00 → 02 Des · 17.00",
    returnedLabel: "02 Des · 17.00",
    sentAtLabel: "02 Des · 17.30",
    pinApprovedLabel: "PIN · 02 Des · 17.32",
    tanksCount: 5,
    dominantSpecies: "Tongkol",
    dominantColor: "#1463FF",
    totalKg: 232,
    aiAccuracy: 96,
    estimatedValue: 6150000,
    status: "Terverifikasi",
    verifiedAt: "02 Des 2026 · 18.12",
    verifiedNote: "Tangki lengkap, siap hitung pajak.",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 820000,
    fuelOtherPort: 140000,
    operationalModal: 1320000,
  },
  {
    id: "LTK-0025",
    scheduleId: "JDW-0034",
    shipName: "KM Bahari 07",
    skipperInitials: "HP",
    skipperShort: "Hadi P.",
    skipperFull: "Hadi Prasetyo",
    skipperCode: "555-002",
    zoneLabel: "Zona B Barat",
    voyageRange: "30 Nov · 05.00 → 01 Des · 18.00",
    returnedLabel: "01 Des · 18.00",
    sentAtLabel: "01 Des · 18.22",
    pinApprovedLabel: "PIN · 01 Des · 18.25",
    tanksCount: 4,
    dominantSpecies: "Cakalang",
    dominantColor: "#3B82F6",
    totalKg: 118,
    aiAccuracy: 93,
    estimatedValue: 3520000,
    status: "Terverifikasi",
    verifiedAt: "01 Des 2026 · 19.00",
    verifiedNote: "Verifikasi selesai.",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 680000,
    fuelOtherPort: 80000,
    operationalModal: 1150000,
  },
  {
    id: "LTK-0024",
    scheduleId: "JDW-0033",
    shipName: "KM Samudra Jaya",
    skipperInitials: "BS",
    skipperShort: "Budi S.",
    skipperFull: "Budi Santoso",
    skipperCode: "555-001",
    zoneLabel: "Zona A Selatan",
    voyageRange: "30 Nov · 04.00 → 01 Des · 12.00",
    returnedLabel: "01 Des · 12.00",
    sentAtLabel: "01 Des · 12.20",
    pinApprovedLabel: "PIN · 01 Des · 12.25",
    tanksCount: 3,
    dominantSpecies: "Cumi-cumi",
    dominantColor: "#475569",
    totalKg: 90,
    aiAccuracy: 95,
    estimatedValue: 4950000,
    status: "Terverifikasi",
    verifiedAt: "01 Des 2026 · 13.05",
    verifiedNote: "Verifikasi selesai.",
    tanks: DEFAULT_TANKS,
    speciesRecap: DEFAULT_SPECIES_RECAP,
    fuelCilacap: 640000,
    fuelOtherPort: 0,
    operationalModal: 1080000,
  },
];

export function formatRp(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}
