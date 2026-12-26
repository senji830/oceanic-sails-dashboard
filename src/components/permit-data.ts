import { fetchModule, postModule } from "@/lib/module-client";

export type PermitStatus = "Menunggu" | "Disetujui" | "Ditolak";

export interface PermitRequirement {
  title: string;
  detail: string;
  source: "Otomatis" | "Nahkoda" | "Kru";
  passed: boolean;
}

export interface PermitCrewMember {
  initials: string;
  name: string;
  role: string;
  badge?: string;
}

export interface PermitRecord {
  id: string;
  scheduleId: string;
  shipName: string;
  gtNumber: string;
  pier: string;
  skipperInitials: string;
  skipperName: string;
  skipperCode: string;
  submittedLabel: string;
  submittedTimeOnly: string;
  countdownNote: string;
  departLabel: string;
  departTimeOnly: string;
  returnLabel: string;
  zoneLabel: string;
  zoneKey: "Zona A" | "Zona B" | "Zona C";
  routeSummary: string;
  decisionLabel: string;
  status: PermitStatus;
  passedReqs: number;
  totalReqs: number;
  summaryNote: string;
  qrCode: string;
  approvedAtText: string;
  approvedNote?: string;
  rejectedReason?: string;
  rejectedNote?: string;
  rejectedAtText?: string;
  rejectedBy?: string;
  requirements: PermitRequirement[];
  crew: PermitCrewMember[];
}

const DEFAULT_CREW: PermitCrewMember[] = [
  { initials: "JP", name: "Joko Prasetyo", role: "Nahkoda" },
  { initials: "AS", name: "Agus Setiawan", role: "Juru Mesin" },
  { initials: "BS", name: "Bayu Saputra", role: "Juru Mudi" },
  { initials: "CW", name: "Candra Wijaya", role: "ABK" },
  { initials: "RH", name: "Rahmat Hidayat", role: "ABK", badge: "BPJS 5 hr" },
  { initials: "YM", name: "Yusuf Maulana", role: "ABK" },
  { initials: "EP", name: "Eko Prasetyo", role: "Juru Masak" },
];

const DEFAULT_REQUIREMENTS: PermitRequirement[] = [
  {
    title: "Penugasan terkonfirmasi",
    detail: "7 dari 7 menerima · Nahkoda dan 6 Kru",
    source: "Otomatis",
    passed: true,
  },
  {
    title: "Dokumen laik laut kapal",
    detail: "Berlaku sampai 30 Mar 2027 · GT-15-0298",
    source: "Otomatis",
    passed: true,
  },
  {
    title: "Sertifikat Nahkoda dan Kru",
    detail: "7 dari 7 valid · BPJS Rahmat Hidayat berakhir 5 hari lagi",
    source: "Otomatis",
    passed: false,
  },
  {
    title: "Ceklis kesiapan kapal",
    detail: "12 dari 12 item selesai · dikonfirmasi Nahkoda 04.10",
    source: "Nahkoda",
    passed: true,
  },
  {
    title: "BBM mencukupi",
    detail: "480 L terisi · cukup untuk 76 km pulang-pergi dan cadangan",
    source: "Kru",
    passed: true,
  },
  {
    title: "Cuaca dan zona rute",
    detail: "Gelombang 1,2 m · rute di dalam Zona A, tidak melewati zona bahaya",
    source: "Otomatis",
    passed: true,
  },
];

export const INITIAL_PERMITS: PermitRecord[] = [
  {
    id: "IZN-0112",
    scheduleId: "JDW-0046",
    shipName: "KM Cahaya Timur",
    gtNumber: "GT-15-0298",
    pier: "Dermaga 2",
    skipperInitials: "JP",
    skipperName: "Joko Prasetyo",
    skipperCode: "555-006",
    submittedLabel: "16 Des · 04.12",
    submittedTimeOnly: "04.12",
    countdownNote: "Mengajukan 04.12 · berangkat 48 mnt lagi",
    departLabel: "16 Des · 05.00",
    departTimeOnly: "05.00",
    returnLabel: "17 Des · 14.00",
    zoneLabel: "Zona A Selatan · 76 km",
    zoneKey: "Zona A",
    routeSummary: "Zona A Selatan · 4 titik · 76 km",
    decisionLabel: "Belum diputuskan",
    status: "Menunggu",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Siap disetujui · semua syarat terpenuhi",
    qrCode: "OS-046-9C2E",
    approvedAtText: "16 Des 2026 · 04.19",
    requirements: DEFAULT_REQUIREMENTS,
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0111",
    scheduleId: "JDW-0045",
    shipName: "KM Laut Biru",
    gtNumber: "GT-12-0177",
    pier: "Dermaga 3",
    skipperInitials: "DK",
    skipperName: "Dedi Kurniawan",
    skipperCode: "555-005",
    submittedLabel: "16 Des · 04.20",
    submittedTimeOnly: "04.20",
    countdownNote: "Mengajukan 04.20 · berangkat 40 mnt lagi",
    departLabel: "16 Des · 05.00",
    departTimeOnly: "05.00",
    returnLabel: "17 Des · 14.00",
    zoneLabel: "Zona A Selatan · 74 km",
    zoneKey: "Zona A",
    routeSummary: "Zona A Selatan · 4 titik · 74 km",
    decisionLabel: "Belum diputuskan",
    status: "Menunggu",
    passedReqs: 5,
    totalReqs: 6,
    summaryNote: "BPJS 1 kru kedaluwarsa · perlu keputusan",
    qrCode: "OS-045-8B1D",
    approvedAtText: "16 Des 2026 · 04.26",
    requirements: DEFAULT_REQUIREMENTS,
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0110",
    scheduleId: "JDW-0044",
    shipName: "KM Samudra Jaya",
    gtNumber: "GT-18-0421",
    pier: "Dermaga 2",
    skipperInitials: "BS",
    skipperName: "Budi Santoso",
    skipperCode: "555-003",
    submittedLabel: "12 Des · 11.20",
    submittedTimeOnly: "11.20",
    countdownNote: "Disetujui 11.26",
    departLabel: "12 Des · 12.00",
    departTimeOnly: "12.00",
    returnLabel: "13 Des · 18.00",
    zoneLabel: "Zona A Selatan · 81 km",
    zoneKey: "Zona A",
    routeSummary: "Zona A Selatan · 4 titik · 81 km",
    decisionLabel: "Admin Sari · 11.26",
    status: "Disetujui",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Semua syarat terpenuhi",
    qrCode: "OS-044-4A7C",
    approvedAtText: "12 Des 2026 · 11.26",
    requirements: DEFAULT_REQUIREMENTS.map((r) => ({ ...r, passed: true })),
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0109",
    scheduleId: "JDW-0043",
    shipName: "KM Bahari 07",
    gtNumber: "GT-14-0356",
    pier: "Dermaga 3",
    skipperInitials: "HP",
    skipperName: "Hadi Prasetyo",
    skipperCode: "555-002",
    submittedLabel: "12 Des · 04.05",
    submittedTimeOnly: "04.05",
    countdownNote: "Disetujui 04.14",
    departLabel: "12 Des · 05.00",
    departTimeOnly: "05.00",
    returnLabel: "13 Des · 20.00",
    zoneLabel: "Zona B Barat · 92 km",
    zoneKey: "Zona B",
    routeSummary: "Zona B Barat · 4 titik · 92 km",
    decisionLabel: "Admin Sari · 04.14",
    status: "Disetujui",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Semua syarat terpenuhi",
    qrCode: "OS-043-6E2F",
    approvedAtText: "12 Des 2026 · 04.14",
    requirements: DEFAULT_REQUIREMENTS.map((r) => ({ ...r, passed: true })),
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0108",
    scheduleId: "JDW-0042",
    shipName: "KM Mutiara",
    gtNumber: "GT-16-0289",
    pier: "Dermaga 2",
    skipperInitials: "RH",
    skipperName: "Rizal Hidayat",
    skipperCode: "555-004",
    submittedLabel: "12 Des · 03.10",
    submittedTimeOnly: "03.10",
    countdownNote: "Disetujui 03.18",
    departLabel: "12 Des · 04.00",
    departTimeOnly: "04.00",
    returnLabel: "14 Des · 06.00",
    zoneLabel: "Zona C Timur · 106 km",
    zoneKey: "Zona C",
    routeSummary: "Zona C Timur · 4 titik · 106 km",
    decisionLabel: "Admin Sari · 03.18",
    status: "Disetujui",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Semua syarat terpenuhi",
    qrCode: "OS-042-2D9A",
    approvedAtText: "12 Des 2026 · 03.18",
    requirements: DEFAULT_REQUIREMENTS.map((r) => ({ ...r, passed: true })),
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0107",
    scheduleId: "JDW-0041",
    shipName: "KM Nusantara",
    gtNumber: "GT-13-0244",
    pier: "Dermaga 3",
    skipperInitials: "AS",
    skipperName: "Anwar Saputra",
    skipperCode: "555-007",
    submittedLabel: "12 Des · 05.12",
    submittedTimeOnly: "05.12",
    countdownNote: "Disetujui 05.20",
    departLabel: "12 Des · 06.00",
    departTimeOnly: "06.00",
    returnLabel: "13 Des · 10.00",
    zoneLabel: "Zona B Barat · 68 km",
    zoneKey: "Zona B",
    routeSummary: "Zona B Barat · 4 titik · 68 km",
    decisionLabel: "Admin Sari · 05.20",
    status: "Disetujui",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Semua syarat terpenuhi",
    qrCode: "OS-041-1F8B",
    approvedAtText: "12 Des 2026 · 05.20",
    requirements: DEFAULT_REQUIREMENTS.map((r) => ({ ...r, passed: true })),
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0106",
    scheduleId: "JDW-0040",
    shipName: "KM Mutiara",
    gtNumber: "GT-16-0289",
    pier: "Dermaga 2",
    skipperInitials: "RH",
    skipperName: "Rizal Hidayat",
    skipperCode: "555-004",
    submittedLabel: "09 Des · 03.15",
    submittedTimeOnly: "03.15",
    countdownNote: "Disetujui 03.22",
    departLabel: "09 Des · 04.00",
    departTimeOnly: "04.00",
    returnLabel: "10 Des · 16.30",
    zoneLabel: "Zona C Timur · 104 km",
    zoneKey: "Zona C",
    routeSummary: "Zona C Timur · 4 titik · 104 km",
    decisionLabel: "Admin Sari · 03.22",
    status: "Disetujui",
    passedReqs: 6,
    totalReqs: 6,
    summaryNote: "Semua syarat terpenuhi",
    qrCode: "OS-040-7C5E",
    approvedAtText: "09 Des 2026 · 03.22",
    requirements: DEFAULT_REQUIREMENTS.map((r) => ({ ...r, passed: true })),
    crew: DEFAULT_CREW,
  },
  {
    id: "IZN-0105",
    scheduleId: "JDW-0039",
    shipName: "KM Laut Biru",
    gtNumber: "GT-12-0177",
    pier: "Dermaga 3",
    skipperInitials: "DK",
    skipperName: "Dedi Kurniawan",
    skipperCode: "555-005",
    submittedLabel: "02 Des · 04.40",
    submittedTimeOnly: "04.40",
    countdownNote: "Ditolak 04.52",
    departLabel: "02 Des · 05.00",
    departTimeOnly: "05.00",
    returnLabel: "03 Des · 14.00",
    zoneLabel: "Zona A Selatan · 74 km",
    zoneKey: "Zona A",
    routeSummary: "Zona A Selatan · 4 titik · 74 km",
    decisionLabel: "Admin Sari · 04.52",
    status: "Ditolak",
    passedReqs: 4,
    totalReqs: 6,
    summaryNote: "Dokumen kelayakan dan ceklis belum lengkap",
    qrCode: "OS-039-0X00",
    approvedAtText: "02 Des 2026 · 04.52",
    rejectedReason: "Dokumen kru kedaluwarsa",
    rejectedNote:
      "Dokumen BPJS Ketenagakerjaan Kru (Rahmat Hidayat) kedaluwarsa dan ceklis alat keselamatan belum lengkap. Mohon lengkapi dokumen lalu ajukan ulang sebelum keberangkatan.",
    rejectedAtText: "02 Des 2026 · 04.52",
    rejectedBy: "Admin Sari",
    requirements: DEFAULT_REQUIREMENTS,
    crew: DEFAULT_CREW,
  },
];

// Client store backed by MySQL (/api/modules/permits)
let clientPermitsSnapshot: PermitRecord[] = INITIAL_PERMITS;
const permitListeners = new Set<() => void>();
let permitsHydrated = false;
let permitsHydrating = false;

function emitPermits() {
  permitListeners.forEach((listener) => listener());
}

function hydratePermitsFromServer() {
  if (permitsHydrated || permitsHydrating || typeof window === "undefined") {
    return;
  }
  permitsHydrating = true;
  fetchModule<{ ok?: boolean; items?: PermitRecord[] }>("permits")
    .then((data) => {
      permitsHydrated = true;
      if (data?.ok && Array.isArray(data.items) && data.items.length > 0) {
        clientPermitsSnapshot = data.items;
        emitPermits();
      }
    })
    .finally(() => {
      permitsHydrating = false;
    });
}

export function subscribePermits(listener: () => void): () => void {
  permitListeners.add(listener);
  hydratePermitsFromServer();
  return () => {
    permitListeners.delete(listener);
  };
}

export function getPermitsSnapshot(): PermitRecord[] {
  return clientPermitsSnapshot;
}

export function getPermitsServerSnapshot(): PermitRecord[] {
  return INITIAL_PERMITS;
}

export function findPermitById(
  id: string,
  permits: PermitRecord[] = clientPermitsSnapshot
): PermitRecord {
  const normalized = decodeURIComponent(id).toUpperCase();
  return (
    permits.find((p) => p.id.toUpperCase() === normalized) ??
    permits[0] ??
    INITIAL_PERMITS[0]
  );
}

function formatNowShort(): { label: string; timeOnly: string } {
  const now = new Date();
  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const timeOnly = `${hh}.${mm}`;
  return {
    label: `${dd} ${months[now.getMonth()]} ${now.getFullYear()} · ${timeOnly}`,
    timeOnly,
  };
}

export function approvePermitRecord(id: string, note?: string): void {
  const normalized = decodeURIComponent(id).toUpperCase();
  const ts = formatNowShort();
  let updated: PermitRecord | undefined;
  clientPermitsSnapshot = clientPermitsSnapshot.map((p) => {
    if (p.id.toUpperCase() !== normalized) return p;
    updated = {
      ...p,
      status: "Disetujui",
      decisionLabel: `Admin Sari · ${ts.timeOnly}`,
      countdownNote: `Disetujui ${ts.timeOnly}`,
      approvedAtText: ts.label,
      approvedNote: note?.trim() || p.approvedNote,
      summaryNote: "Disetujui admin · QR Laik Laut terbit",
      rejectedReason: undefined,
      rejectedNote: undefined,
    };
    return updated;
  });
  emitPermits();
  if (updated && typeof window !== "undefined") {
    postModule("permits", { item: updated });
  }
}

export function rejectPermitRecord(
  id: string,
  reason: string,
  note?: string
): void {
  const normalized = decodeURIComponent(id).toUpperCase();
  const ts = formatNowShort();
  const cleanReason = reason.trim() || "Dokumen kru kedaluwarsa";
  const cleanNote =
    note?.trim() ||
    `Pengajuan ditolak karena ${cleanReason.toLowerCase()}. Mohon lengkapi perbaikan sebelum mengajukan ulang.`;
  let updated: PermitRecord | undefined;
  clientPermitsSnapshot = clientPermitsSnapshot.map((p) => {
    if (p.id.toUpperCase() !== normalized) return p;
    updated = {
      ...p,
      status: "Ditolak",
      decisionLabel: `Admin Sari · ${ts.timeOnly}`,
      countdownNote: `Ditolak ${ts.timeOnly}`,
      summaryNote: `${cleanReason} · perlu pengajuan ulang`,
      rejectedReason: cleanReason,
      rejectedNote: cleanNote,
      rejectedAtText: ts.label,
      rejectedBy: "Admin Sari",
    };
    return updated;
  });
  emitPermits();
  if (updated && typeof window !== "undefined") {
    postModule("permits", { item: updated });
  }
}

export function reopenPermitRecord(id: string): void {
  const normalized = decodeURIComponent(id).toUpperCase();
  let updated: PermitRecord | undefined;
  clientPermitsSnapshot = clientPermitsSnapshot.map((p) => {
    if (p.id.toUpperCase() !== normalized) return p;
    updated = {
      ...p,
      status: "Menunggu",
      decisionLabel: "Belum diputuskan",
      summaryNote: "Menunggu peninjauan ulang oleh admin",
    };
    return updated;
  });
  emitPermits();
  if (updated && typeof window !== "undefined") {
    postModule("permits", { item: updated });
  }
}
