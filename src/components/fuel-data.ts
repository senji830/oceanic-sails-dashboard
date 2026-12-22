export type FuelTabKey =
  | "semua"
  | "menunggu"
  | "disetujui"
  | "klarifikasi"
  | "reimburse";

export type FuelPeriodKey = "hari-ini" | "7-hari" | "des-2026" | "2026";

export type FuelStatus =
  | "Menunggu verifikasi"
  | "Disetujui"
  | "Antre cair"
  | "Siap diambil"
  | "Sudah cair"
  | "Perlu klarifikasi"
  | "Ditolak";

export type FuelReasonCategory =
  | "Persiapan pelayaran"
  | "Kembali dari pelayaran"
  | "Pelabuhan luar"
  | "Darurat / di laut";

export interface FuelChecklistItem {
  label: string;
  sub: string;
  ok: boolean;
}

export interface FuelRecord {
  id: string;
  vesselCode: string;
  vesselName: string;
  skipperName: string;
  dateTime: string;
  station: string;
  stationType: string;
  reason: string;
  reasonSub: string;
  reasonCategory: FuelReasonCategory;
  volumeL: number;
  pricePerL: number;
  proofSummary: string;
  hasNota: boolean;
  hasMeter: boolean;
  hasPhoto: boolean;
  photoStatusNote?: string;
  status: FuelStatus;
  statusDateNote?: string;
  accountLabel: string;
  methodLabel: string;
  scheduleRef?: string;
  incidentRef?: string;
  taskPct: number;
  taskLabel: string;
  zoneLabel: string;
  reimburseStage: 1 | 2 | 3 | 4;
  reimburseStageLabel: string;
  disburseEstimate: string;
  disburseDate?: string;
  batchCode?: string;
  flowmeterL?: number;
  exifNote?: string;
  rejectionReason?: string;
  rejectionDetail?: string;
  rejectedBy?: string;
  recommendedAction?: string;
  checklist: FuelChecklistItem[];
  reviewerNote?: string;
  showInOverview: boolean;
}

export interface SpbnStation {
  id: string;
  name: string;
  pricePerL: number;
  priceLabel: string;
  stockLabel: string;
  queueLabel: string;
  hoursLabel: string;
  nearestInfo: string;
  overLimit: boolean;
}

export interface VesselTankRow {
  vesselName: string;
  pct: number;
  low?: boolean;
}

export interface ReimburseRecapRow {
  vesselName: string;
  skipperName: string;
  approvedCount: number;
  approvedRp: number;
  rejectedCount: number;
  rejectedRp: number;
  paidRp: number;
  pendingRp: number;
  pendingSub: string;
  statusLabel: string;
  statusTone: "amber" | "blue" | "green" | "red";
  actionLabel: "Cairkan" | "Lacak" | "Detail" | "Tinjau" | "Bukti";
  targetTab: FuelTabKey;
  targetRecordId?: string;
}

export const FUEL_PRICE_LIMIT = 12000;

export const SPBN_STATIONS: SpbnStation[] = [
  {
    id: "spbn-cilacap",
    name: "SPBN PPS Cilacap",
    pricePerL: 12000,
    priceLabel: "Rp 12.000/L",
    stockLabel: "18.000 L",
    queueLabel: "2 kapal · ±35 mnt",
    hoursLabel: "Buka 24 jam",
    nearestInfo: "KM Bahari 07, 28 mil",
    overLimit: false,
  },
  {
    id: "spbn-logending",
    name: "SPBN Logending",
    pricePerL: 12300,
    priceLabel: "Rp 12.300/L",
    stockLabel: "6.500 L",
    queueLabel: "Tidak ada",
    hoursLabel: "06.00-20.00",
    nearestInfo: "KM Samudra Jaya, 41 mil",
    overLimit: true,
  },
  {
    id: "spbn-pangandaran",
    name: "SPBN Pangandaran",
    pricePerL: 12500,
    priceLabel: "Rp 12.500/L",
    stockLabel: "9.000 L",
    queueLabel: "1 kapal",
    hoursLabel: "06.00-18.00",
    nearestInfo: "Jarak 78 mil",
    overLimit: true,
  },
];

export const VESSEL_TANK_LEVELS: VesselTankRow[] = [
  { vesselName: "KM Bahari 07", pct: 22, low: true },
  { vesselName: "KM Mutiara", pct: 38 },
  { vesselName: "KM Samudra Jaya", pct: 45 },
  { vesselName: "KM Mina Sejati", pct: 70 },
  { vesselName: "KM Karya Mina", pct: 88 },
  { vesselName: "KM Laut Biru", pct: 92 },
  { vesselName: "KM Nusantara", pct: 96 },
  { vesselName: "KM Cahaya Bahari", pct: 100 },
];

export const REASON_STATS_INITIAL: {
  label: FuelReasonCategory;
  count: number;
  max: number;
}[] = [
  { label: "Persiapan pelayaran", count: 14, max: 14 },
  { label: "Kembali dari pelayaran", count: 11, max: 14 },
  { label: "Pelabuhan luar", count: 3, max: 14 },
  { label: "Darurat / di laut", count: 3, max: 14 },
];

export const REJECTION_TOP_REASONS = [
  { label: "Selisih nota vs flowmeter (> 2%)", count: 5, pct: 85 },
  { label: "Foto kapal / flowmeter tidak lengkap", count: 4, pct: 68 },
  { label: "Harga beli melebihi batas tanpa izin", count: 3, pct: 50 },
  { label: "Pengajuan lewat batas 3 hari", count: 1, pct: 20 },
];

export const HISTORICAL_APPROVED_BATCH = {
  count: 20,
  volumeL: 5400,
  amountRp: 64800000,
  label: "Batch 01-12 Desember 2026 (20 berkas sebelumnya · Sudah Cair)",
};

export const INITIAL_FUEL_RECORDS: FuelRecord[] = [
  {
    id: "BBM-0148",
    vesselCode: "KPL-0148",
    vesselName: "KM Cahaya Bahari",
    skipperName: "Rahmat Hidayat",
    dateTime: "19 Des · 06.30",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Persiapan pelayaran",
    reasonSub: "Berangkat 20 Des 16.00",
    reasonCategory: "Persiapan pelayaran",
    volumeL: 1100,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Menunggu verifikasi",
    accountLabel: "Rekening BRI ···· 6420",
    methodLabel: "Transfer Bank",
    scheduleRef: "JDW-0045",
    taskPct: 72,
    taskLabel: "Siap berlayar",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 1,
    reimburseStageLabel: "Menunggu Verifikasi",
    disburseEstimate: "Est. 23 Des · 14.00 WIB",
    flowmeterL: 1100,
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Nota terbaca jelas, cap SPBN PPS Cilacap terlihat", ok: true },
      { label: "Volume nota sama dengan foto flowmeter", sub: "1.100 L pada nota, 1.100,0 L pada layar flowmeter", ok: true },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L tidak melebihi batas Rp 12.000/L", ok: true },
      { label: "Volume sesuai estimasi jadwal pelayaran", sub: "Sesuai kebutuhan tangki utama KM Cahaya Bahari", ok: true },
      { label: "Foto kapal bersandar di dermaga lengkap", sub: "Terverifikasi stempel waktu 19 Des 06.28 WIB", ok: true },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0147",
    vesselCode: "KPL-0218",
    vesselName: "KM Karya Mina",
    skipperName: "Budi Santoso",
    dateTime: "18 Des · 19.20",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Kembali berlayar",
    reasonSub: "Isi ulang, tiba 17.40",
    reasonCategory: "Kembali dari pelayaran",
    volumeL: 1620,
    pricePerL: 12000,
    proofSummary: "Nota · Foto (Meter kurang)",
    hasNota: true,
    hasMeter: false,
    hasPhoto: true,
    status: "Menunggu verifikasi",
    accountLabel: "Rekening Mandiri ···· 8812",
    methodLabel: "Transfer Bank",
    taskPct: 85,
    taskLabel: "Titik Balik (TP-RET)",
    zoneLabel: "Zona ZT-03",
    reimburseStage: 1,
    reimburseStageLabel: "Menunggu Verifikasi",
    disburseEstimate: "Est. 23 Des · 14.00 WIB",
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Nota terbaca jelas, cap SPBN PPS Cilacap terlihat", ok: true },
      { label: "Foto layar flowmeter belum dilampirkan", sub: "Diperlukan untuk verifikasi selisih maks. 2%", ok: false },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L tidak melebihi batas Rp 12.000/L", ok: true },
      { label: "Volume sesuai kapasitas tangki kapal", sub: "Total tangki KM Karya Mina 1.800 L", ok: true },
      { label: "Foto kapal bersandar di dermaga lengkap", sub: "Tampak samping kapal di dermaga SPBN", ok: true },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0149",
    vesselCode: "KPL-0149",
    vesselName: "KM Nusantara",
    skipperName: "Hendra Wijaya",
    dateTime: "19 Des · 07.50",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Persiapan pelayaran",
    reasonSub: "Berangkat 19 Des 13.30",
    reasonCategory: "Persiapan pelayaran",
    volumeL: 900,
    pricePerL: 12000,
    proofSummary: "Nota · Meter (Foto kurang)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: false,
    photoStatusNote: "Foto kapal belum diunggah",
    status: "Menunggu verifikasi",
    accountLabel: "Rekening nahkoda ···· 4821",
    methodLabel: "Transfer Bank",
    scheduleRef: "JDW-0046",
    taskPct: 65,
    taskLabel: "Menuju ZT-03",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 1,
    reimburseStageLabel: "Menunggu Verifikasi",
    disburseEstimate: "Est. 24 Des · 10.00 WIB",
    flowmeterL: 900,
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Nota terbaca jelas, cap SPBN PPS Cilacap terlihat", ok: true },
      { label: "Volume nota sama dengan foto flowmeter", sub: "900 L pada nota, 900,0 L pada layar flowmeter", ok: true },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L tidak melebihi batas Rp 12.000/L", ok: true },
      { label: "Volume sesuai estimasi jadwal pelayaran", sub: "JDW-0046 memperkirakan kebutuhan 900 L", ok: true },
      { label: "Foto kapal bersandar di dermaga belum diunggah", sub: "Diperlukan sebagai bukti lokasi pengisian BBM", ok: false },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0145",
    vesselCode: "KPL-0145",
    vesselName: "KM Laut Biru",
    skipperName: "Joko Santoso",
    dateTime: "17 Des · 15.10",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Kembali berlayar",
    reasonSub: "Isi ulang tangki",
    reasonCategory: "Kembali dari pelayaran",
    volumeL: 1350,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Sudah cair",
    statusDateNote: "Disetujui (18 Des)",
    accountLabel: "Rek. ···· 7104",
    methodLabel: "Transfer Bank",
    taskPct: 100,
    taskLabel: "Selesai trip",
    zoneLabel: "Zona ZT-01",
    reimburseStage: 4,
    reimburseStageLabel: "Tahap 4/4 · Sudah Cair",
    disburseEstimate: "Cair 18 Des · 11.20",
    disburseDate: "18 Des · 11.20 WIB",
    batchCode: "#TRF-2612-06",
    flowmeterL: 1350,
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Terverifikasi otomatis", ok: true },
      { label: "Volume nota sama dengan foto flowmeter", sub: "1.350 L sesuai", ok: true },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L", ok: true },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0141",
    vesselCode: "KPL-0304",
    vesselName: "KM Samudra Jaya",
    skipperName: "Agus Prasetyo",
    dateTime: "15 Des · 16.30",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Kembali berlayar",
    reasonSub: "Isi ulang tangki",
    reasonCategory: "Kembali dari pelayaran",
    volumeL: 1450,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Antre cair",
    statusDateNote: "Antre cair 22 Des",
    accountLabel: "Rekening BRI Nahkoda Agus Prasetyo (···· 3910)",
    methodLabel: "Transfer BRI ···· 3910 (Antre kliring)",
    taskPct: 35,
    taskLabel: "Operasi Awal",
    zoneLabel: "Zona ZT-01",
    reimburseStage: 3,
    reimburseStageLabel: "Tahap 3/4 · Antre Transfer",
    disburseEstimate: "22 Des · 14.00 WIB",
    batchCode: "#TRF-2612-08",
    flowmeterL: 1450,
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Nota SPBN PPS Cilacap lengkap", ok: true },
      { label: "Volume nota sama dengan foto flowmeter", sub: "1.450 L sesuai", ok: true },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L", ok: true },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0139",
    vesselCode: "KPL-0139",
    vesselName: "KM Mutiara",
    skipperName: "Slamet Riyadi",
    dateTime: "14 Des · 18.10",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Kembali berlayar",
    reasonSub: "Isi ulang tangki",
    reasonCategory: "Kembali dari pelayaran",
    volumeL: 1030,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Siap diambil",
    statusDateNote: "Disetujui 16 Des",
    accountLabel: "Kasir Pelabuhan Cilacap",
    methodLabel: "Tunai di Kasir Pelabuhan (Belum diambil)",
    taskPct: 100,
    taskLabel: "Selesai trip",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 3,
    reimburseStageLabel: "Tahap 3/4 · Siap Diambil",
    disburseEstimate: "20 Des · 09.00 WIB",
    batchCode: "#KSR-2612-04",
    flowmeterL: 1030,
    checklist: [
      { label: "Tanggal & nama SPBN pada nota sesuai", sub: "Terverifikasi", ok: true },
      { label: "Volume nota sama dengan foto flowmeter", sub: "1.030 L sesuai", ok: true },
      { label: "Harga sesuai batas maksimum perusahaan", sub: "Rp 12.000/L", ok: true },
    ],
    showInOverview: false,
  },
  {
    id: "BBM-0144",
    vesselCode: "KPL-0144",
    vesselName: "KM Bahari 07",
    skipperName: "Darmawan Hadi",
    dateTime: "14 Des · 14.40",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Kembali berlayar",
    reasonSub: "Isi ulang tangki",
    reasonCategory: "Kembali dari pelayaran",
    volumeL: 1200,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Sudah cair",
    accountLabel: "Rek. ···· 5528",
    methodLabel: "Transfer Bank",
    taskPct: 100,
    taskLabel: "Selesai",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 4,
    reimburseStageLabel: "Tahap 4/4 · Sudah Cair",
    disburseEstimate: "Cair 16 Des · 10.05",
    disburseDate: "16 Des · 10.05 WIB",
    flowmeterL: 1200,
    checklist: [],
    showInOverview: false,
  },
  {
    id: "BBM-0143",
    vesselCode: "KPL-0143",
    vesselName: "KM Karya Mina",
    skipperName: "Budi Santoso",
    dateTime: "13 Des · 10.20",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Persiapan pelayaran",
    reasonSub: "Stok awal",
    reasonCategory: "Persiapan pelayaran",
    volumeL: 1100,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Sudah cair",
    accountLabel: "Rek. ···· 8812",
    methodLabel: "Transfer Bank",
    taskPct: 100,
    taskLabel: "Selesai",
    zoneLabel: "Zona ZT-03",
    reimburseStage: 4,
    reimburseStageLabel: "Tahap 4/4 · Sudah Cair",
    disburseEstimate: "Cair 14 Des · 15.40",
    disburseDate: "14 Des · 15.40 WIB",
    flowmeterL: 1100,
    checklist: [],
    showInOverview: false,
  },
  {
    id: "BBM-0142",
    vesselCode: "KPL-0142",
    vesselName: "KM Cahaya Bahari",
    skipperName: "Rahmat Hidayat",
    dateTime: "12 Des · 17.05",
    station: "SPBN PPS Cilacap",
    stationType: "Pelabuhan induk",
    reason: "Persiapan pelayaran",
    reasonSub: "Stok awal",
    reasonCategory: "Persiapan pelayaran",
    volumeL: 980,
    pricePerL: 12000,
    proofSummary: "Nota · Meter · Foto (3/3)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Sudah cair",
    accountLabel: "Rek. ···· 6420",
    methodLabel: "Transfer Bank",
    taskPct: 100,
    taskLabel: "Selesai",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 4,
    reimburseStageLabel: "Tahap 4/4 · Sudah Cair",
    disburseEstimate: "Cair 13 Des · 13.15",
    disburseDate: "13 Des · 13.15 WIB",
    flowmeterL: 980,
    checklist: [],
    showInOverview: false,
  },
  {
    id: "BBM-0138",
    vesselCode: "KPL-0138",
    vesselName: "KM Mina Sejati",
    skipperName: "Eko Wahyudi",
    dateTime: "12 Des · 14.05",
    station: "SPBN Logending",
    stationType: "Pelabuhan luar",
    reason: "Pelayaran Zona D",
    reasonSub: "Isi pelabuhan terdekat",
    reasonCategory: "Pelabuhan luar",
    volumeL: 1800,
    pricePerL: 12000,
    proofSummary: "Selisih meter 180 L (10%)",
    hasNota: true,
    hasMeter: true,
    hasPhoto: true,
    status: "Ditolak",
    accountLabel: "Rekening Mandiri ···· 2190",
    methodLabel: "Transfer Bank",
    taskPct: 58,
    taskLabel: "Operasi Tengah",
    zoneLabel: "Zona ZT-02",
    reimburseStage: 1,
    reimburseStageLabel: "Ditolak",
    disburseEstimate: "Tidak dicairkan",
    flowmeterL: 1620,
    exifNote: "EXIF: 10 Des 08.12 WIB",
    rejectionReason: "Ketidaksesuaian Volume Nota vs Flowmeter (-180 L / 10%)",
    rejectionDetail:
      "Nota SPBN Logending mencatat 1.800 L (Rp 21.600.000), sedangkan foto layar flowmeter menunjukkan 1.620,0 L. Selisih 10% melewati batas toleransi maks. 2% dan stempel waktu foto kapal bersandar tidak sesuai jadwal pengisian.",
    rejectedBy: "Ditolak 13 Des 2026 pukul 10.15 WIB oleh Admin Keuangan",
    recommendedAction: "Ajukan ulang nota revisi 1.620 L + foto terbaru",
    checklist: [
      { label: "Selisih nota (1.800 L) vs flowmeter (1.620,0 L) = 180 L (10%)", sub: "Melebihi batas toleransi maks. 2%", ok: false },
      { label: "Foto kapal berbeda waktu pengisian", sub: "EXIF: 10 Des 08.12 WIB (tidak sesuai tgl nota 12 Des)", ok: false },
    ],
    showInOverview: true,
  },
  {
    id: "BBM-0134",
    vesselCode: "KPL-0134",
    vesselName: "KM Cahaya Bahari",
    skipperName: "Rahmat Hidayat",
    dateTime: "08 Des · 19.05",
    station: "Di laut (nelayan)",
    stationType: "Zona B · B1",
    reason: "Darurat kehabisan",
    reasonSub: "Terkait INS-0128",
    reasonCategory: "Darurat / di laut",
    volumeL: 270,
    pricePerL: 15000,
    proofSummary: "Nota manual · Tanpa meter",
    hasNota: true,
    hasMeter: false,
    hasPhoto: false,
    status: "Perlu klarifikasi",
    accountLabel: "Rekening BRI ···· 6420",
    methodLabel: "Transfer Bank",
    incidentRef: "INS-0128",
    taskPct: 42,
    taskLabel: "Darurat / evakuasi",
    zoneLabel: "Zona B · B1",
    reimburseStage: 1,
    reimburseStageLabel: "Perlu Klarifikasi",
    disburseEstimate: "Menunggu konfirmasi nahkoda",
    rejectionReason: "Harga Rp 15.000/L di atas batas & nota manual tanpa flowmeter",
    rejectionDetail:
      "Terkait insiden INS-0128 · Menunggu berita acara darurat nahkoda dan persetujuan tambahan selisih tarif +Rp 3.000/L.",
    checklist: [
      { label: "Harga Rp 15.000/L melebihi batas Rp 12.000/L", sub: "Selisih tarif +Rp 3.000/L (Rp 810 rb)", ok: false },
      { label: "Nota tulis tangan tanpa foto flowmeter", sub: "Memerlukan berita acara darurat nahkoda", ok: false },
    ],
    showInOverview: true,
  },
];

export const INITIAL_REIMBURSE_RECAP: ReimburseRecapRow[] = [
  {
    vesselName: "KM Mutiara",
    skipperName: "Slamet Riyadi",
    approvedCount: 4,
    approvedRp: 28800000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 16440000,
    pendingRp: 12360000,
    pendingSub: "Tunai di kasir",
    statusLabel: "Belum Diambil",
    statusTone: "amber",
    actionLabel: "Cairkan",
    targetTab: "reimburse",
    targetRecordId: "BBM-0139",
  },
  {
    vesselName: "KM Samudra Jaya",
    skipperName: "Agus Prasetyo",
    approvedCount: 4,
    approvedRp: 28800000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 11400000,
    pendingRp: 17400000,
    pendingSub: "BRI ···· 3910",
    statusLabel: "Proses Transfer",
    statusTone: "blue",
    actionLabel: "Lacak",
    targetTab: "disetujui",
    targetRecordId: "BBM-0141",
  },
  {
    vesselName: "KM Bahari 07",
    skipperName: "Darmawan Hadi",
    approvedCount: 5,
    approvedRp: 30000000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 30000000,
    pendingRp: 0,
    pendingSub: "Selesai cair",
    statusLabel: "Sudah Cair",
    statusTone: "green",
    actionLabel: "Detail",
    targetTab: "disetujui",
    targetRecordId: "BBM-0144",
  },
  {
    vesselName: "KM Karya Mina",
    skipperName: "Budi Santoso",
    approvedCount: 3,
    approvedRp: 20760000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 20760000,
    pendingRp: 0,
    pendingSub: "1 menunggu cek",
    statusLabel: "Sudah Cair",
    statusTone: "green",
    actionLabel: "Detail",
    targetTab: "menunggu",
    targetRecordId: "BBM-0147",
  },
  {
    vesselName: "KM Laut Biru",
    skipperName: "Joko Santoso",
    approvedCount: 4,
    approvedRp: 21000000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 21000000,
    pendingRp: 0,
    pendingSub: "Cair 18 Des",
    statusLabel: "Sudah Cair",
    statusTone: "green",
    actionLabel: "Detail",
    targetTab: "disetujui",
    targetRecordId: "BBM-0145",
  },
  {
    vesselName: "KM Cahaya Bahari",
    skipperName: "Rahmat Hidayat",
    approvedCount: 3,
    approvedRp: 12360000,
    rejectedCount: 1,
    rejectedRp: 4050000,
    paidRp: 12360000,
    pendingRp: 0,
    pendingSub: "BBM-0134 klarif.",
    statusLabel: "1 Klarifikasi",
    statusTone: "red",
    actionLabel: "Tinjau",
    targetTab: "klarifikasi",
    targetRecordId: "BBM-0134",
  },
  {
    vesselName: "KM Nusantara",
    skipperName: "Hendra Wijaya",
    approvedCount: 3,
    approvedRp: 8400000,
    rejectedCount: 0,
    rejectedRp: 0,
    paidRp: 8400000,
    pendingRp: 0,
    pendingSub: "1 menunggu cek",
    statusLabel: "Sudah Cair",
    statusTone: "green",
    actionLabel: "Detail",
    targetTab: "menunggu",
    targetRecordId: "BBM-0149",
  },
  {
    vesselName: "KM Mina Sejati",
    skipperName: "Eko Wahyudi",
    approvedCount: 0,
    approvedRp: 0,
    rejectedCount: 1,
    rejectedRp: 21600000,
    paidRp: 0,
    pendingRp: 0,
    pendingSub: "BBM-0138 ditolak",
    statusLabel: "1 Ditolak",
    statusTone: "red",
    actionLabel: "Bukti",
    targetTab: "klarifikasi",
    targetRecordId: "BBM-0138",
  },
];

let fuelRecordsState: FuelRecord[] = INITIAL_FUEL_RECORDS;
let fuelRecapState: ReimburseRecapRow[] = INITIAL_REIMBURSE_RECAP;
const fuelListeners = new Set<() => void>();

export interface FuelStoreSnapshot {
  records: FuelRecord[];
  recap: ReimburseRecapRow[];
}

const SERVER_SNAPSHOT: FuelStoreSnapshot = {
  records: INITIAL_FUEL_RECORDS,
  recap: INITIAL_REIMBURSE_RECAP,
};

let currentSnapshot: FuelStoreSnapshot = SERVER_SNAPSHOT;

function emitChange() {
  currentSnapshot = { records: fuelRecordsState, recap: fuelRecapState };
  fuelListeners.forEach((listener) => listener());
}

let fuelHydrated = false;

function persistFuel(record?: FuelRecord, recap?: ReimburseRecapRow) {
  if (typeof window === "undefined") return;
  fetch("/api/modules/fuel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ record, recap }),
  }).catch(() => {});
}

export function subscribeFuelStore(listener: () => void) {
  fuelListeners.add(listener);
  if (!fuelHydrated && typeof window !== "undefined") {
    fuelHydrated = true;
    fetch("/api/modules/fuel", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          res: {
            ok?: boolean;
            records?: FuelRecord[];
            recap?: ReimburseRecapRow[];
          } | null
        ) => {
          if (res?.ok && Array.isArray(res.records) && res.records.length > 0) {
            fuelRecordsState = res.records;
            if (Array.isArray(res.recap) && res.recap.length > 0) {
              fuelRecapState = res.recap;
            }
            emitChange();
          }
        }
      )
      .catch(() => {});
  }
  return () => {
    fuelListeners.delete(listener);
  };
}

export function getFuelSnapshot(): FuelStoreSnapshot {
  return currentSnapshot;
}

export function getFuelServerSnapshot(): FuelStoreSnapshot {
  return SERVER_SNAPSHOT;
}

export function approveFuelRecord(id: string, note: string) {
  const target = fuelRecordsState.find((item) => item.id === id);
  if (!target) return;
  const total = target.volumeL * target.pricePerL;

  fuelRecordsState = fuelRecordsState.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Antre cair",
          statusDateNote: "Disetujui hari ini",
          reimburseStage: 3,
          reimburseStageLabel: "Tahap 3/4 · Antre Transfer",
          disburseEstimate: "Est. 24 Des · 14.00 WIB",
          reviewerNote: note || item.reviewerNote,
        }
      : item
  );

  fuelRecapState = fuelRecapState.map((row) =>
    row.vesselName === target.vesselName
      ? {
          ...row,
          approvedCount: row.approvedCount + 1,
          approvedRp: row.approvedRp + total,
          pendingRp: row.pendingRp + total,
          pendingSub: `${id} antre cair`,
          statusLabel: "Proses Transfer",
          statusTone: "blue",
          actionLabel: "Lacak",
          targetTab: "disetujui",
          targetRecordId: id,
        }
      : row
  );
  emitChange();
  persistFuel(
    fuelRecordsState.find((i) => i.id === id),
    fuelRecapState.find((r) => r.vesselName === target.vesselName)
  );
}

export function requestFuelClarification(id: string, note: string) {
  fuelRecordsState = fuelRecordsState.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Perlu klarifikasi",
          statusDateNote: "Menunggu bukti ulang",
          rejectionReason:
            note.trim() || "Bukti foto / flowmeter perlu dilengkapi ulang",
          reviewerNote: note.trim() || item.reviewerNote,
        }
      : item
  );
  emitChange();
  persistFuel(fuelRecordsState.find((i) => i.id === id));
}

export function rejectFuelRecord(id: string, note: string) {
  const target = fuelRecordsState.find((item) => item.id === id);
  if (!target) return;
  const total = target.volumeL * target.pricePerL;

  fuelRecordsState = fuelRecordsState.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Ditolak",
          statusDateNote: "Ditolak admin",
          reimburseStage: 1,
          reimburseStageLabel: "Ditolak",
          disburseEstimate: "Tidak dicairkan",
          rejectionReason:
            note.trim() || "Tidak memenuhi ketentuan verifikasi reimburse BBM",
          rejectionDetail:
            note.trim() ||
            "Pengajuan ditolak saat peninjauan manual. Silakan periksa kembali kelengkapan nota, flowmeter, dan foto kapal.",
          rejectedBy: "Ditolak oleh Admin Pelabuhan",
          recommendedAction: "Ajukan ulang dengan nota revisi & bukti lengkap",
          reviewerNote: note.trim() || item.reviewerNote,
        }
      : item
  );

  fuelRecapState = fuelRecapState.map((row) =>
    row.vesselName === target.vesselName
      ? {
          ...row,
          rejectedCount: row.rejectedCount + 1,
          rejectedRp: row.rejectedRp + total,
          pendingSub: `${id} ditolak`,
          statusLabel: "1 Ditolak",
          statusTone: "red",
          actionLabel: "Bukti",
          targetTab: "klarifikasi",
          targetRecordId: id,
        }
      : row
  );
  emitChange();
  persistFuel(
    fuelRecordsState.find((i) => i.id === id),
    fuelRecapState.find((r) => r.vesselName === target.vesselName)
  );
}

export function resubmitFuelRecord(id: string) {
  fuelRecordsState = fuelRecordsState.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Menunggu verifikasi",
          statusDateNote: "Diajukan ulang",
          reimburseStage: 1,
          reimburseStageLabel: "Menunggu Verifikasi",
          disburseEstimate: "Est. 26 Des · 14.00 WIB",
        }
      : item
  );
  emitChange();
  persistFuel(fuelRecordsState.find((i) => i.id === id));
}

export function markFuelDisbursed(id: string) {
  const target = fuelRecordsState.find((item) => item.id === id);
  if (!target) return;
  const total = target.volumeL * target.pricePerL;

  fuelRecordsState = fuelRecordsState.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Sudah cair",
          statusDateNote: "Cair hari ini",
          reimburseStage: 4,
          reimburseStageLabel: "Tahap 4/4 · Sudah Cair",
          disburseEstimate: "Cair hari ini",
          disburseDate: "Hari ini · Selesai",
        }
      : item
  );

  fuelRecapState = fuelRecapState.map((row) => {
    if (row.vesselName !== target.vesselName) return row;
    const nextPending = Math.max(0, row.pendingRp - total);
    return {
      ...row,
      paidRp: row.paidRp + total,
      pendingRp: nextPending,
      pendingSub: nextPending === 0 ? "Selesai cair" : row.pendingSub,
      statusLabel: nextPending === 0 ? "Sudah Cair" : row.statusLabel,
      statusTone: nextPending === 0 ? "green" : row.statusTone,
      actionLabel: nextPending === 0 ? "Detail" : row.actionLabel,
    };
  });
  emitChange();
  persistFuel(
    fuelRecordsState.find((i) => i.id === id),
    fuelRecapState.find((r) => r.vesselName === target.vesselName)
  );
}

export function addManualFuelRecord(input: {
  vesselName: string;
  skipperName: string;
  station: string;
  reasonCategory: FuelReasonCategory;
  reasonSub: string;
  volumeL: number;
  pricePerL: number;
  accountLabel: string;
}) {
  const nextNumber = 150 + Math.max(0, fuelRecordsState.length - INITIAL_FUEL_RECORDS.length);
  const id = `BBM-0${nextNumber}`;
  const isOver = input.pricePerL > FUEL_PRICE_LIMIT;
  const newRecord: FuelRecord = {
    id,
    vesselCode: `KPL-0${nextNumber}`,
    vesselName: input.vesselName,
    skipperName: input.skipperName,
    dateTime: "Hari ini · Baru saja",
    station: input.station,
    stationType:
      input.station === "SPBN PPS Cilacap"
        ? "Pelabuhan induk"
        : "Pelabuhan luar",
    reason: input.reasonCategory,
    reasonSub: input.reasonSub || "Pencatatan manual admin",
    reasonCategory: input.reasonCategory,
    volumeL: input.volumeL,
    pricePerL: input.pricePerL,
    proofSummary: "Input manual · Menunggu foto",
    hasNota: true,
    hasMeter: true,
    hasPhoto: false,
    photoStatusNote: "Foto kapal belum diunggah",
    status: "Menunggu verifikasi",
    accountLabel: input.accountLabel || "Rekening nahkoda · terdaftar",
    methodLabel: "Transfer Bank",
    taskPct: 50,
    taskLabel: "Dicatat manual",
    zoneLabel: "Zona ZT-01",
    reimburseStage: 1,
    reimburseStageLabel: "Menunggu Verifikasi",
    disburseEstimate: "Est. 3 hari kerja",
    flowmeterL: input.volumeL,
    checklist: [
      {
        label: "Data dicatat manual oleh Admin Pelabuhan",
        sub: `${input.station} · ${formatFuelL(input.volumeL)}`,
        ok: true,
      },
      {
        label: isOver
          ? "Harga melebihi batas maksimum perusahaan"
          : "Harga sesuai batas maksimum perusahaan",
        sub: `${formatFuelRp(input.pricePerL)}/L vs batas ${formatFuelRp(FUEL_PRICE_LIMIT)}/L`,
        ok: !isOver,
      },
      {
        label: "Foto kapal bersandar belum dilampirkan",
        sub: "Unggah bukti sebelum pencairan dana",
        ok: false,
      },
    ],
    showInOverview: true,
  };

  fuelRecordsState = [newRecord, ...fuelRecordsState];
  emitChange();
  persistFuel(newRecord);
  return id;
}

export function formatFuelRp(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export function formatFuelJt(value: number): string {
  const jt = value / 1_000_000;
  const formatted = jt >= 100
    ? jt.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 2 })
    : jt.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `Rp ${formatted.replace(/,00$/, "")} jt`;
}

export function formatFuelL(value: number): string {
  return `${Math.round(value).toLocaleString("id-ID")} L`;
}

export interface FuelDetailMeta {
  skipperId: string;
  callSign: string;
  vesselSpec: string;
  tankSummary: string;
  tripCode: string;
  dockLabel: string;
  coordsDms: string;
  coordsDecimal: string;
  zoneArea: string;
  zoneDistance: string;
  zoneDistanceTone: "ok" | "warn" | "bad";
  gpsAccuracy: string;
  fuelTypeLabel: string;
  notaInvCode: string;
  notaFileMeta: string;
  ocrStatus: string;
  meterFileMeta: string;
  exifTime: string;
  photoFileMeta: string;
  photoExifCoords: string;
  photoHullNote: string;
  photoRecommendation: string;
  notaDesc: string;
  meterDesc: string;
  photoDesc: string;
  routeValidation: string;
  disburseBatch: string;
}

export function findFuelRecordById(
  id: string,
  list: FuelRecord[]
): FuelRecord | undefined {
  const normalized = id.trim().toLowerCase();
  return list.find(
    (item) =>
      item.id.toLowerCase() === normalized ||
      item.vesselCode.toLowerCase() === normalized
  );
}

export function getFuelDetailMeta(record: FuelRecord): FuelDetailMeta {
  const isLogending = record.station.includes("Logending");
  const isPangandaran = record.station.includes("Pangandaran");
  const isSea = record.station.includes("laut");

  const defaultCoordsDms = isLogending
    ? "7°44'02\" LS 109°23'40\" BT"
    : isPangandaran
    ? "7°41'09\" LS 108°39'42\" BT"
    : isSea
    ? "6°51'48\" LS 109°08'12\" BT"
    : "7°44'18\" LS 109°00'52\" BT";

  const defaultCoordsDec = isLogending
    ? "-7.733889, 109.394444"
    : isPangandaran
    ? "-7.685833, 108.661667"
    : isSea
    ? "-6.863333, 109.136667"
    : "-7.738333, 109.014444";

  const dockLabel = isLogending
    ? "SPBN Logending (Dermaga 1)"
    : isPangandaran
    ? "SPBN Pangandaran (Dermaga 1)"
    : isSea
    ? "SPBN Tegal (Dermaga B11)"
    : "SPBN PPS Cilacap (Dermaga 3)";

  const invSuffix = record.id.replace(/[^0-9]/g, "") || "0149";
  const meterVal = (record.flowmeterL ?? record.volumeL).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  if (record.id === "BBM-0149") {
    return {
      skipperId: "NKH-0084",
      callSign: "YDB4412",
      vesselSpec: "KM Nusantara (GT 35)",
      tankSummary: "1.600 L · Sisa 22% sebelum isi",
      tripCode: "Trip TRP-208",
      dockLabel,
      coordsDms: "7°44'18\" LS 109°00'52\" BT",
      coordsDecimal: "-7.738333, 109.014444",
      zoneArea: `${record.zoneLabel} · Perairan Selatan`,
      zoneDistance: "18,4 km (Sesuai rute)",
      zoneDistanceTone: "ok",
      gpsAccuracy: "Akurasi GPS: 4 m",
      fuelTypeLabel: "Solar Subsidi · Flowmeter cocok",
      notaInvCode: "No. inv: SPBN-CLP-261221-09",
      notaFileMeta: "Struk Cetak + Foto (1,8 MB)",
      ocrStatus: "Terbaca 99,2%",
      meterFileMeta: "Foto Kamera + EXIF (2,4 MB)",
      exifTime: "21 Des · 14:19 WIB",
      photoFileMeta: "Foto Jarak Jauh (1,1 MB)",
      photoExifCoords: "7°44'19\" LS 109°00'50\" BT",
      photoHullNote: "Sebagian tertutup terpal",
      photoRecommendation: "Perlu kejelasan foto",
      notaDesc: `Stempel ${record.station}, rincian liter, dan harga satuan terbaca jelas.`,
      meterDesc: `Layar totalizer pengisian menunjukkan ${meterVal} L dengan timestamp selaras nota.`,
      photoDesc: `Posisi kapal berada di area ${record.station}, namun tulisan lambung ${record.vesselCode} sebagian tertutup terpal.`,
      routeValidation: "Cocok (Dalam Radius)",
      disburseBatch: "#TRF-2612-09",
    };
  }

  if (record.id === "BBM-0138") {
    return {
      skipperId: "NKH-0062",
      callSign: "YDB4480",
      vesselSpec: "KM Mina Sejati (GT 40 · 260 PK)",
      tankSummary: "2.200 L · Sisa 15% sebelum isi",
      tripCode: "Trip TRP-198",
      dockLabel: "SPBN Logending (Dermaga 1)",
      coordsDms: "7°44'02\" LS 109°23'40\" BT",
      coordsDecimal: "-7.733889, 109.394444",
      zoneArea: "Zona ZT-04 · Perairan Tenggara",
      zoneDistance: "24,8 km (Luar rute normal)",
      zoneDistanceTone: "bad",
      gpsAccuracy: "Akurasi GPS: 4 m",
      fuelTypeLabel: "Selisih -180 L (-10% melebihi batas)",
      notaInvCode: "No: INV-LGD-261220-12",
      notaFileMeta: "Struk Cetak (1,9 MB)",
      ocrStatus: "Terbaca 98,1%",
      meterFileMeta: "Foto Kamera (2,6 MB)",
      exifTime: "20 Des · 09:17 WIB",
      photoFileMeta: "Foto Dermaga (1,5 MB)",
      photoExifCoords: "7°44'02\" LS 109°23'40\" BT",
      photoHullNote: "KPL-0138 terbaca",
      photoRecommendation: "Tidak ada masalah",
      notaDesc: "Tertera 1.800 L, namun tidak cocok dengan angka flowmeter.",
      meterDesc: "Selisih -180 L (-10%) melebihi batas toleransi maks. 2%.",
      photoDesc: "Kapal terkonfirmasi sandar di SPBN Logending saat pengisian.",
      routeValidation: "Di Luar Rute Utama",
      disburseBatch: "#TRF-DITOLAK-01",
    };
  }

  if (record.id === "BBM-0141") {
    return {
      skipperId: "NKH-0045",
      callSign: "YDB4501",
      vesselSpec: "KM Samudra Jaya (GT 32 · 220 PK)",
      tankSummary: "2.000 L · Sisa 20% sebelum isi",
      tripCode: "Trip TRP-202",
      dockLabel: "SPBN Pel. Semarang (Dermaga 4)",
      coordsDms: "6°54'12\" LS 110°24'30\" BT",
      coordsDecimal: "-6.903333, 110.408333",
      zoneArea: "Zona ZT-02 · Laut Jawa Utara",
      zoneDistance: "8,6 km (Sesuai rute)",
      zoneDistanceTone: "ok",
      gpsAccuracy: "Akurasi GPS: 4 m",
      fuelTypeLabel: "Flowmeter cocok (0,0% selisih)",
      notaInvCode: "No: INV-SMG-261217-08",
      notaFileMeta: "Dokumen PDF (1,2 MB)",
      ocrStatus: "Valid (99,8%)",
      meterFileMeta: "Foto Kamera (2,3 MB)",
      exifTime: "17 Des · 11:14 WIB",
      photoFileMeta: "Foto Dermaga (1,7 MB)",
      photoExifCoords: "6°54'12\" LS 110°24'30\" BT",
      photoHullNote: "KPL-0141 terverifikasi",
      photoRecommendation: "Lengkap & valid",
      notaDesc: "Seluruh data nota telah diverifikasi & disetujui Keuangan.",
      meterDesc: "Angka flowmeter identik dengan nota resmi SPBN Semarang.",
      photoDesc: "Kapal sandar di dermaga 4, semua persyaratan telah terpenuhi.",
      routeValidation: "Cocok (Dalam Radius)",
      disburseBatch: "#TRF-2612-04",
    };
  }

  if (record.id === "BBM-0134") {
    return {
      skipperId: "NKH-0073",
      callSign: "YDB4471",
      vesselSpec: "KM Cahaya Bahari (GT 18 · 120 PK)",
      tankSummary: "1.000 L · Sisa 24% sebelum isi",
      tripCode: "Trip TRP-204",
      dockLabel: "SPBN Tegal (Dermaga B11)",
      coordsDms: "6°51'48\" LS 109°08'12\" BT",
      coordsDecimal: "-6.863333, 109.136667",
      zoneArea: "Zona ZT-03 · Perairan Utara",
      zoneDistance: "14,2 km (Sesuai rute)",
      zoneDistanceTone: "ok",
      gpsAccuracy: "Akurasi GPS: 4 m",
      fuelTypeLabel: "Tanpa foto flowmeter · Cek ulang",
      notaInvCode: "Tanpa nomor seri cetak",
      notaFileMeta: "Foto Nota (0,9 MB)",
      ocrStatus: "Terbaca 72,0%",
      meterFileMeta: "Tidak diunggah",
      exifTime: "-",
      photoFileMeta: "Foto Dermaga (1,1 MB)",
      photoExifCoords: "6°51'48\" LS 109°08'12\" BT",
      photoHullNote: "KPL-0134 terlihat",
      photoRecommendation: "Perlu klarifikasi",
      notaDesc: "Nota tulis tangan; harga Rp 15.000/L di atas batas subsidi.",
      meterDesc: "Wajib melampirkan bukti foto meteran atau surat keterangan.",
      photoDesc: "Kapal berlindung akibat cuaca buruk, menunggu berita acara.",
      routeValidation: "Cocok (Area Dermaga)",
      disburseBatch: "#KLARIF-2612-02",
    };
  }

  return {
    skipperId: `NKH-00${invSuffix.slice(-2)}`,
    callSign: `YDB4${invSuffix.slice(-3)}`,
    vesselSpec: `${record.vesselName} (GT 30)`,
    tankSummary: "1.800 L · Sisa 28% sebelum isi",
    tripCode: record.scheduleRef ?? `Trip TRP-${invSuffix}`,
    dockLabel,
    coordsDms: defaultCoordsDms,
    coordsDecimal: defaultCoordsDec,
    zoneArea: `${record.zoneLabel} · Perairan Selatan`,
    zoneDistance: isLogending ? "41,2 km" : isPangandaran ? "78,0 km" : "18,4 km",
    zoneDistanceTone: record.status === "Ditolak" ? "bad" : "ok",
    gpsAccuracy: "Akurasi GPS: 5 m",
    fuelTypeLabel:
      record.pricePerL > FUEL_PRICE_LIMIT
        ? "Non-subsidi · Perlu persetujuan"
        : "Solar Subsidi · Terpantau",
    notaInvCode: `No. inv: SPBN-CLP-2612-${invSuffix}`,
    notaFileMeta: "Struk Cetak + Foto (1,6 MB)",
    ocrStatus: record.hasNota ? "Valid (99,1%)" : "Tidak terbaca",
    meterFileMeta: record.hasMeter
      ? "Foto Kamera + EXIF (2,1 MB)"
      : "Belum dilampirkan",
    exifTime: record.hasMeter ? record.dateTime : "-",
    photoFileMeta: record.hasPhoto
      ? "Foto Jarak Dekat (1,9 MB)"
      : "Foto belum lengkap / kurang jelas",
    photoExifCoords: record.exifNote ?? defaultCoordsDms,
    photoHullNote: record.hasPhoto
      ? "Nama lambung terbaca jelas"
      : "Perlu foto ulang papan nama",
    photoRecommendation: record.hasPhoto ? "Lengkap & valid" : "Perlu klarifikasi",
    notaDesc: record.hasNota
      ? `Stempel ${record.station}, rincian liter, dan nominal terbaca jelas.`
      : "Nota pengisian belum dilampirkan oleh nahkoda.",
    meterDesc: record.hasMeter
      ? `Layar totalizer menunjukkan ${meterVal} L saat pengisian berlangsung.`
      : "Foto layar flowmeter belum diunggah sehingga perlu klarifikasi ulang.",
    photoDesc: record.hasPhoto
      ? `Posisi kapal bersandar terverifikasi di area ${record.station}.`
      : `Foto kapal bersandar di area ${record.station} belum lengkap atau kurang jelas.`,
    routeValidation:
      record.status === "Ditolak" ? "Di Luar Rute Utama" : "Cocok (Dalam Radius)",
    disburseBatch: `#TRF-2612-${invSuffix.slice(-2)}`,
  };
}

export function downloadFuelCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (cell: string | number) => {
    const s = String(cell);
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((row) => row.map(escape).join(",")),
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
