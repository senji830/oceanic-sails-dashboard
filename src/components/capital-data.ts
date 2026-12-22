export type CapitalTabKey =
  | "ringkasan"
  | "kapal"
  | "gaji"
  | "bbm"
  | "perawatan"
  | "pelayaran"
  | "pajak";

export type CapitalPeriodKey = "minggu" | "des-2026" | "kuartal" | "2026";

export interface CapitalCategoryRow {
  num: number;
  label: string;
  sub: string;
  amountJt: number;
  budgetJt: number;
  pct: number;
  overBudget?: boolean;
  targetTab: CapitalTabKey;
}

export interface PieSlice {
  label: string;
  pct: number;
  color: string;
}

export interface OverviewVesselLeaseRow {
  vesselName: string;
  scheduleId: string;
  status: "Beli · cicilan" | "Sewa";
  owner: string;
  scheme: string;
  monthlyRp: number;
  dueDate: string;
  remaining: string;
}

export interface LeaseDetailRow {
  code: string;
  name: string;
  spec: string;
  status: "Sewa Aktif" | "Beli / Milik";
  party: string;
  monthlyRp: number;
  endPeriod: string;
}

export interface SalaryDetailRow {
  division: string;
  countLabel: string;
  status: "Permanen & Kontrak" | "Kontrak Pelayaran" | "Permanen";
  area: string;
  avgRp: number;
  totalRp: number;
}

export interface FuelCapDetailRow {
  code: string;
  name: string;
  spec: string;
  status: "Terverifikasi" | "Cek Nota" | "Menunggu";
  station: string;
  volumeL: number;
  totalRp: number;
}

export interface MaintenanceDetailRow {
  item: string;
  group: string;
  category: "Perawatan Kapal" | "Bangunan" | "Perbaikan Lain";
  unit: string;
  costRp: number;
  schedule: string;
}

export interface VoyageCostDetailRow {
  code: string;
  route: string;
  progress: string;
  status: "Berjalan" | "Aktif" | "Cek Izin";
  vesselZone: string;
  costRp: number;
  date: string;
}

export interface TaxDetailRow {
  name: string;
  sub: string;
  status: "Lunas" | "Segera" | "Proses";
  basis: string;
  amountRp: number;
  dueDate: string;
}

export interface CustomExpenseEntry {
  id: string;
  category: CapitalTabKey;
  title: string;
  note: string;
  amountRp: number;
  dateLabel: string;
}

export const CAPITAL_PERIOD_OPTIONS: { key: CapitalPeriodKey; label: string }[] = [
  { key: "minggu", label: "Minggu ini" },
  { key: "des-2026", label: "Des 2026" },
  { key: "kuartal", label: "Kuartal" },
  { key: "2026", label: "2026" },
];

export const CAPITAL_CATEGORIES: CapitalCategoryRow[] = [
  { num: 1, label: "Sewa / beli kapal", sub: "5 kapal sewa, 3 kapal cicilan · anggaran Rp 240 jt", amountJt: 240.0, budgetJt: 240, pct: 100, targetTab: "kapal" },
  { num: 2, label: "Gaji karyawan", sub: "72 personel · anggaran Rp 320 jt", amountJt: 312.0, budgetJt: 320, pct: 97.5, targetTab: "gaji" },
  { num: 3, label: "Bahan bakar minyak", sub: "18.200 L solar · anggaran Rp 200 jt", amountJt: 218.4, budgetJt: 200, pct: 109.2, overBudget: true, targetTab: "bbm" },
  { num: 4, label: "Kebutuhan perusahaan", sub: "Kantor, sistem, administrasi · anggaran Rp 60 jt", amountJt: 58.0, budgetJt: 60, pct: 96.7, targetTab: "ringkasan" },
  { num: 5, label: "Perawatan kapal", sub: "Servis, dok, keselamatan · anggaran Rp 110 jt", amountJt: 96.0, budgetJt: 110, pct: 87.3, targetTab: "perawatan" },
  { num: 6, label: "Biaya pelayaran", sub: "Jaring, es, perbekalan, umpan · anggaran Rp 140 jt", amountJt: 124.0, budgetJt: 140, pct: 88.6, targetTab: "pelayaran" },
  { num: 7, label: "Pajak bangunan tetap", sub: "PBB, retribusi dermaga · anggaran Rp 28 jt", amountJt: 28.0, budgetJt: 28, pct: 100, targetTab: "pajak" },
  { num: 8, label: "Lain-lain", sub: "Asuransi, perizinan, darurat · anggaran Rp 62 jt", amountJt: 54.0, budgetJt: 62, pct: 87.1, targetTab: "pajak" },
];

export const CAPITAL_PIE_SLICES: PieSlice[] = [
  { label: "Sewa / beli kapal", pct: 21.2, color: "#1668E3" },
  { label: "Gaji karyawan", pct: 27.6, color: "#0B2D6B" },
  { label: "BBM", pct: 19.3, color: "#3B82F6" },
  { label: "Biaya pelayaran", pct: 11.0, color: "#60A5FA" },
  { label: "Perawatan kapal", pct: 8.5, color: "#2563EB" },
  { label: "Kebutuhan perusahaan", pct: 5.1, color: "#93C5FD" },
  { label: "Lain-lain & pajak tetap", pct: 7.3, color: "#CBD5E1" },
];

export const OVERVIEW_VESSEL_LEASES: OverviewVesselLeaseRow[] = [
  { vesselName: "KM Mutiara", scheduleId: "JDW-0051", status: "Beli · cicilan", owner: "Bank Mitra Bahari", scheme: "KMK 36 bulan", monthlyRp: 34000000, dueDate: "22 Des", remaining: "14 bulan" },
  { vesselName: "KM Samudra Jaya", scheduleId: "JDW-0052", status: "Beli · cicilan", owner: "Bank Mitra Bahari", scheme: "KMK 36 bulan", monthlyRp: 30000000, dueDate: "25 Des", remaining: "20 bulan" },
  { vesselName: "KM Bahari 07", scheduleId: "JDW-0053", status: "Beli · cicilan", owner: "Koperasi Nelayan Cilacap", scheme: "Cicilan 48 bulan", monthlyRp: 26000000, dueDate: "30 Des", remaining: "31 bulan" },
  { vesselName: "KM Nusantara", scheduleId: "JDW-0054", status: "Sewa", owner: "PT Bahari Sejahtera", scheme: "Sewa tahunan", monthlyRp: 32000000, dueDate: "23 Des", remaining: "Berakhir Mar 2027" },
  { vesselName: "KM Laut Biru", scheduleId: "JDW-0055", status: "Sewa", owner: "CV Samudra Mandiri", scheme: "Sewa tahunan", monthlyRp: 28000000, dueDate: "24 Des", remaining: "Berakhir Mei 2027" },
  { vesselName: "KM Cahaya Bahari", scheduleId: "JDW-0056", status: "Sewa", owner: "PT Bahari Sejahtera", scheme: "Sewa tahunan", monthlyRp: 30000000, dueDate: "26 Des", remaining: "Berakhir Agu 2027" },
  { vesselName: "KM Karya Mina", scheduleId: "JDW-0049", status: "Sewa", owner: "H. Suleiman", scheme: "Sewa per semester", monthlyRp: 30000000, dueDate: "1 Jan", remaining: "Berakhir Jun 2027" },
  { vesselName: "KM Mina Sejati", scheduleId: "JDW-0050", status: "Sewa", owner: "CV Samudra Mandiri", scheme: "Sewa per semester", monthlyRp: 30000000, dueDate: "3 Jan", remaining: "Berakhir Jul 2027" },
];

export const OVERVIEW_SALARY_ROLES = [
  { role: "Nahkoda", sub: "ANT-II s.d. ANT-IV", count: 8, perPerson: "Rp 10 jt", total: "Rp 80 jt" },
  { role: "Kepala Kamar Mesin (KKM)", sub: "ATT-III s.d. ATT-IV", count: 8, perPerson: "Rp 7 jt", total: "Rp 56 jt" },
  { role: "Anak Buah Kapal (ABK)", sub: "Juru mudi, jaring, masak", count: 48, perPerson: "Rp 3 jt", total: "Rp 144 jt" },
  { role: "Staf darat & administrasi", sub: "Operasional, keuangan, gudang", count: 8, perPerson: "Rp 4 jt", total: "Rp 32 jt" },
];

export const OVERVIEW_FUEL_BARS = [
  { label: "KM Bahari 07", value: "3.100 L · Rp 37,2 jt", pct: 74 },
  { label: "KM Karya Mina", value: "2.900 L · Rp 34,8 jt", pct: 69 },
  { label: "KM Mutiara", value: "2.600 L · Rp 31,2 jt", pct: 62 },
  { label: "KM Samudra Jaya", value: "2.400 L · Rp 28,8 jt", pct: 57 },
  { label: "KM Laut Biru & KM Mina Sejati", value: "4.200 L · Rp 50,4 jt", pct: 100 },
  { label: "KM Nusantara & Cahaya Bahari", value: "3.000 L · Rp 36,0 jt", pct: 71 },
];

export const COMPANY_NEEDS_ROWS = [
  { label: "Sewa kantor & gudang", sub: "Pangkalan Cilacap", value: "Rp 18 jt" },
  { label: "Sistem & perangkat pelacak", sub: "Oceanic Sails, GPS, satelit", value: "Rp 14 jt" },
  { label: "Legal & administrasi", sub: "Notaris, dokumen, perizinan", value: "Rp 10 jt" },
  { label: "Listrik, air, internet", sub: "Operasional kantor & dermaga", value: "Rp 6 jt" },
  { label: "Transport & akomodasi", sub: "Logistik kru & darat", value: "Rp 6 jt" },
  { label: "ATK & kebutuhan kantor", sub: "Harian administrasi", value: "Rp 4 jt" },
];

export const OVERVIEW_MAINTENANCE_ROWS = [
  { label: "Servis mesin & dok KM Nusantara", sub: "Jadwal dok: 4 Jan 2027", value: "Rp 38 jt" },
  { label: "Dok & pengecatan lambung", sub: "KM Mutiara, KM Bahari 07", value: "Rp 26 jt" },
  { label: "Perbaikan akibat insiden", sub: "INS-0057, INS-0060, INS-0063", value: "Rp 20 jt" },
  { label: "Alat keselamatan & navigasi", sub: "Life jacket, APAR, radio", value: "Rp 12 jt" },
];

export const OVERVIEW_VOYAGE_COST_ROWS = [
  { label: "Jaring & alat tangkap", sub: "Penggantian & perbaikan", value: "Rp 42 jt" },
  { label: "Es balok", sub: "Pengawet hasil tangkapan", value: "Rp 31 jt" },
  { label: "Perbekalan makanan ABK", sub: "Logistik kru selama trip", value: "Rp 26 jt" },
  { label: "Umpan", sub: "Persediaan zona tangkap", value: "Rp 14 jt" },
  { label: "Air tawar, oli & pelumas", sub: "Kebutuhan rutin kapal", value: "Rp 11 jt" },
];

export const OVERVIEW_TAX_FIXED_ROWS = [
  { label: "PBB pangkalan & gudang", sub: "Jatuh tempo 24 Des", value: "Rp 12 jt" },
  { label: "Pajak sewa tanah dermaga", sub: "Sewa area tambat", value: "Rp 6 jt" },
  { label: "PBB cold storage", sub: "Fasilitas pendingin ikan", value: "Rp 5 jt" },
  { label: "Retribusi tetap pelabuhan", sub: "Izin bulanan", value: "Rp 5 jt" },
];

export const OVERVIEW_OTHER_ROWS = [
  { label: "Premi asuransi armada & kru", sub: "Jatuh tempo 26 Des", value: "Rp 24 jt" },
  { label: "Dana darurat insiden", sub: "Cadangan penanganan SAR", value: "Rp 16 jt" },
  { label: "Perizinan & retribusi", sub: "SIB, SIPI, pas kapal", value: "Rp 14 jt" },
];

export const DUE_BILLS_ROWS = [
  { label: "Cicilan KM Mutiara", date: "22 Des", value: "Rp 34 jt" },
  { label: "Sewa KM Nusantara", date: "23 Des", value: "Rp 32 jt" },
  { label: "Sewa KM Laut Biru", date: "24 Des", value: "Rp 28 jt" },
  { label: "PBB pangkalan & gudang", date: "24 Des", value: "Rp 12 jt" },
  { label: "Cicilan KM Samudra Jaya", date: "25 Des", value: "Rp 30 jt" },
  { label: "Sewa KM Cahaya Bahari", date: "26 Des", value: "Rp 30 jt" },
];

export const INITIAL_LEASE_DETAILS: LeaseDetailRow[] = [
  { code: "KPL-101", name: "KM Samudra", spec: "GT 35 · Solar", status: "Sewa Aktif", party: "PT Maritim Jaya", monthlyRp: 48000000, endPeriod: "s.d. Nov 2027" },
  { code: "KPL-102", name: "KM Nusantara", spec: "GT 28 · Solar", status: "Beli / Milik", party: "Galangan Cilacap", monthlyRp: 35000000, endPeriod: "Aset Tetap" },
  { code: "KPL-103", name: "KM Bintang Laut", spec: "GT 42 · Solar", status: "Sewa Aktif", party: "CV Laut Sejahtera", monthlyRp: 54000000, endPeriod: "s.d. Agu 2027" },
  { code: "KPL-104", name: "KM Bahari 07", spec: "GT 24 · Solar", status: "Beli / Milik", party: "Pembelian Tunai", monthlyRp: 22000000, endPeriod: "Aset Tetap" },
  { code: "KPL-105", name: "KM Jaya Mandiri", spec: "GT 30 · Solar", status: "Sewa Aktif", party: "PT Samudra Biru", monthlyRp: 44000000, endPeriod: "s.d. Okt 2027" },
  { code: "KPL-106", name: "KM Karya Mina", spec: "GT 38 · Solar", status: "Beli / Milik", party: "Cicilan Aset #4", monthlyRp: 52000000, endPeriod: "s.d. Des 2028" },
  { code: "KPL-107", name: "KM Pelita Baru", spec: "GT 26 · Solar", status: "Sewa Aktif", party: "CV Pelayaran Timur", monthlyRp: 39000000, endPeriod: "s.d. Jun 2027" },
  { code: "KPL-108", name: "KM Cakrawala", spec: "GT 32 · Solar", status: "Beli / Milik", party: "Pembelian Resmi", monthlyRp: 46000000, endPeriod: "Aset Tetap" },
];

export const INITIAL_SALARY_DETAILS: SalaryDetailRow[] = [
  { division: "Nahkoda & Perwira Kapal", countLabel: "24 orang aktif", status: "Permanen & Kontrak", area: "Armada Laut", avgRp: 4200000, totalRp: 100800000 },
  { division: "ABK & Kru Mesin Kapal", countLabel: "48 orang aktif", status: "Kontrak Pelayaran", area: "Operasional Laut", avgRp: 1450000, totalRp: 69600000 },
  { division: "Logistik, Gudang & SPBN", countLabel: "26 orang aktif", status: "Permanen", area: "Pelabuhan & Darat", avgRp: 1500000, totalRp: 39000000 },
  { division: "Teknisi & Perawatan", countLabel: "18 orang aktif", status: "Permanen & Kontrak", area: "Bengkel & Galangan", avgRp: 1650000, totalRp: 29700000 },
  { division: "Administrasi & Keuangan", countLabel: "16 orang aktif", status: "Permanen", area: "Kantor Pusat", avgRp: 1550000, totalRp: 24800000 },
  { division: "Monitoring & Radar/SOS", countLabel: "14 orang aktif", status: "Permanen & Kontrak", area: "Command Center", avgRp: 1050000, totalRp: 14600000 },
];

export const INITIAL_FUEL_CAP_DETAILS: FuelCapDetailRow[] = [
  { code: "KPL-101", name: "KM Samudra", spec: "GT 35 · Solar", status: "Terverifikasi", station: "SPBN PPS Cilacap", volumeL: 3400, totalRp: 40800000 },
  { code: "KPL-102", name: "KM Nusantara", spec: "GT 28 · Solar", status: "Cek Nota", station: "SPBN Logending", volumeL: 2850, totalRp: 34200000 },
  { code: "KPL-103", name: "KM Bintang Laut", spec: "GT 42 · Solar", status: "Terverifikasi", station: "SPBN Pangandaran", volumeL: 3900, totalRp: 46800000 },
  { code: "KPL-104", name: "KM Bahari 07", spec: "GT 24 · Solar", status: "Menunggu", station: "SPBN Kebumen", volumeL: 2100, totalRp: 25200000 },
  { code: "KPL-105", name: "KM Jaya Mandiri", spec: "GT 30 · Solar", status: "Terverifikasi", station: "SPBN PPS Cilacap", volumeL: 3100, totalRp: 37200000 },
  { code: "KPL-106", name: "KM Karya Mina", spec: "GT 38 · Solar", status: "Terverifikasi", station: "SPBN Pelabuhan Ratu", volumeL: 4100, totalRp: 49200000 },
];

export const INITIAL_MAINTENANCE_DETAILS: MaintenanceDetailRow[] = [
  { item: "Servis Mesin Utama & Oli", group: "Docking", category: "Perawatan Kapal", unit: "KPL-102 · KM Nusantara", costRp: 28500000, schedule: "20 Des 2026" },
  { item: "Cat Anti-Fouling Lambung", group: "Docking", category: "Perawatan Kapal", unit: "KPL-106 · KM Karya Mina", costRp: 36000000, schedule: "18 Des 2026" },
  { item: "Perbaikan Atap Gudang Es", group: "Gedung", category: "Bangunan", unit: "Gudang Pendingin B", costRp: 18400000, schedule: "15 Des 2026" },
  { item: "Pengecatan & Sanitasi Kantor", group: "Gedung", category: "Bangunan", unit: "Kantor Operasional", costRp: 12800000, schedule: "12 Des 2026" },
  { item: "Perbaikan Radar & Pompa Air", group: "Fasilitas", category: "Perbaikan Lain", unit: "Dermaga & Pos Pantau", costRp: 22500000, schedule: "10 Des 2026" },
];

export const INITIAL_VOYAGE_COST_DETAILS: VoyageCostDetailRow[] = [
  { code: "TRP-208", route: "Cilacap - Zona B", progress: "Selesai", status: "Berjalan", vesselZone: "KPL-101 · Zona B", costRp: 18500000, date: "21 Des 2026" },
  { code: "TRP-209", route: "Logending - Zona C", progress: "Berjalan", status: "Aktif", vesselZone: "KPL-103 · Zona C", costRp: 22400000, date: "21 Des 2026" },
  { code: "TRP-210", route: "Pangandaran - Zona A", progress: "Selesai", status: "Berjalan", vesselZone: "KPL-104 · Zona A", costRp: 14200000, date: "20 Des 2026" },
  { code: "TRP-211", route: "Kebumen - Zona B", progress: "Berjalan", status: "Aktif", vesselZone: "KPL-105 · Zona B", costRp: 16900000, date: "20 Des 2026" },
  { code: "TRP-212", route: "Pel. Ratu - Zona C", progress: "Menunggu", status: "Cek Izin", vesselZone: "KPL-106 · Zona C", costRp: 24100000, date: "19 Des 2026" },
];

export const INITIAL_TAX_DETAILS: TaxDetailRow[] = [
  { name: "PPh Pasal 21 Karyawan", sub: "Terbayar", status: "Lunas", basis: "Gaji Tetap & Kontrak", amountRp: 28600000, dueDate: "10 Des 2026" },
  { name: "PPN Jasa & Pengadaan", sub: "Terbayar", status: "Lunas", basis: "Faktur Vendor & SPBN", amountRp: 23800000, dueDate: "15 Des 2026" },
  { name: "PBB Gudang & Kantor", sub: "Jatuh Tempo", status: "Segera", basis: "NJOP Bangunan Pelabuhan", amountRp: 14200000, dueDate: "28 Des 2026" },
  { name: "Pajak Kendaraan & Aset", sub: "Terbayar", status: "Lunas", basis: "STNK & Aset Operasional", amountRp: 7600000, dueDate: "05 Des 2026" },
  { name: "Retribusi & Administrasi", sub: "Terjadwal", status: "Proses", basis: "Izin & Biaya Bank/Admin", amountRp: 15400000, dueDate: "30 Des 2026" },
];

export interface CapitalStoreSnapshot {
  customExpenses: CustomExpenseEntry[];
}

const SERVER_SNAPSHOT: CapitalStoreSnapshot = {
  customExpenses: [],
};

let currentSnapshot: CapitalStoreSnapshot = SERVER_SNAPSHOT;
let capitalHydrated = false;
const listeners = new Set<() => void>();

export function subscribeCapitalStore(listener: () => void) {
  listeners.add(listener);
  if (!capitalHydrated && typeof window !== "undefined") {
    capitalHydrated = true;
    fetch("/api/modules/capital", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { ok?: boolean; items?: CustomExpenseEntry[] } | null) => {
        if (res?.ok && Array.isArray(res.items)) {
          currentSnapshot = { customExpenses: res.items };
          listeners.forEach((l) => l());
        }
      })
      .catch(() => {});
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getCapitalSnapshot(): CapitalStoreSnapshot {
  return currentSnapshot;
}

export function getCapitalServerSnapshot(): CapitalStoreSnapshot {
  return SERVER_SNAPSHOT;
}

export function addCapitalExpense(input: {
  category: CapitalTabKey;
  title: string;
  note: string;
  amountRp: number;
}) {
  const nextIdx = currentSnapshot.customExpenses.length + 1;
  const entry: CustomExpenseEntry = {
    id: `EXP-${String(nextIdx).padStart(3, "0")}`,
    category: input.category,
    title: input.title,
    note: input.note || "Dicatat manual oleh admin",
    amountRp: input.amountRp,
    dateLabel: "Hari ini",
  };
  currentSnapshot = {
    customExpenses: [entry, ...currentSnapshot.customExpenses],
  };
  listeners.forEach((l) => l());
  if (typeof window !== "undefined") {
    fetch("/api/modules/capital", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: entry }),
    }).catch(() => {});
  }
  return entry.id;
}

export function formatCapRp(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export function formatCapJt(value: number): string {
  const jt = value / 1_000_000;
  return `Rp ${jt.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} jt`;
}

export function downloadCapCsv(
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
