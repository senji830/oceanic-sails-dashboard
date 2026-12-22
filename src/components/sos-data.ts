export type IncidentType =
  | "SOS"
  | "Hilang kontak"
  | "Zona bahaya"
  | "Cuaca buruk";

export type IncidentStatus = "Aktif" | "Ditangani" | "Selesai";

export interface IncidentLogEntry {
  time: string;
  title: string;
  detail: string;
  highlight?: boolean;
}

export interface NearbyHelper {
  id: string;
  name: string;
  subtitle: string;
  distanceLabel: string;
  etaLabel: string;
  badge?: string;
  actionLabel: "Minta Bantuan" | "Hubungi";
  hasMapPos: boolean;
  mapX?: number;
  mapY?: number;
}

export interface IncidentRecord {
  id: string;
  shipName: string;
  shipCode: string;
  skipper: string;
  skipperCode: string;
  skipperPhone: string;
  crew: number;
  gtNumber: string;
  type: IncidentType;
  timeText: string;
  sinceText: string;
  elapsedSeconds: number;
  location: string;
  coordinates: string;
  receivedVia: string;
  buoyShort: string;
  speed: string;
  wave: string;
  waveDanger: boolean;
  wind: string;
  distanceKm: number;
  responseTime: string;
  status: IncidentStatus;
  focusShipId: string;
  focusBuoyId?: string;
  currentStep: number; // 1..4
  stepLabels: [string, string, string, string];
  stepSubtitles: [string, string, string, string];
  nextStepHint: string;
  logs: IncidentLogEntry[];
}

export const INITIAL_INCIDENTS: IncidentRecord[] = [
  {
    id: "INS-0128",
    shipName: "KM Samudra Jaya",
    shipCode: "KM",
    skipper: "Nahkoda Budi",
    skipperCode: "Budi · SSS-003",
    skipperPhone: "0812-3456-7890",
    crew: 6,
    gtNumber: "GT-25-0883",
    type: "SOS",
    timeText: "12 Des · 19.15",
    sinceText: "Sejak 19.15",
    elapsedSeconds: 192, // 3 mnt 12 dtk
    location: "Selatan Cilacap",
    coordinates: "7°41'S 109°02'E",
    receivedVia: "MA-02 · Sedang",
    buoyShort: "MA-02",
    speed: "2,1 knot",
    wave: "2,4 m",
    waveDanger: true,
    wind: "18 knot",
    distanceKm: 38,
    responseTime: "-",
    status: "Aktif",
    focusShipId: "KM Samudra Jaya",
    currentStep: 2,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["19.15 · otomatis", "Menunggu admin", "-", "-"],
    nextStepHint:
      "Langkah berikutnya: hubungi Nahkoda Budi untuk memastikan kondisi, lalu tandai SOS sebagai dikonfirmasi.",
    logs: [
      {
        time: "19.18",
        title: "Posisi diperbarui via MA-02",
        detail: "7°41'S 109°02'E",
        highlight: true,
      },
      {
        time: "19.17",
        title: "Admin Sari membuka insiden",
        detail: "Dari notifikasi SOS",
      },
      {
        time: "19.15",
        title: "SOS diterima dari kapal",
        detail: "Ditekan 3 detik oleh Nahkoda",
      },
      {
        time: "19.15",
        title: "Zona bahaya terdeteksi",
        detail: "Gelombang 2,4 m di lokasi",
      },
      {
        time: "19.14",
        title: "Sinyal terakhir sebelum SOS",
        detail: "Kecepatan turun ke 2,1 knot",
      },
    ],
  },
  {
    id: "INS-0127",
    shipName: "KM Nusantara",
    shipCode: "KM",
    skipper: "Nahkoda Anwar",
    skipperCode: "Anwar · SSS-004",
    skipperPhone: "0813-7788-2211",
    crew: 7,
    gtNumber: "GT-30-0556",
    type: "Hilang kontak",
    timeText: "12 Des · 18.52",
    sinceText: "Sejak 18.52 · 26 mnt",
    elapsedSeconds: 1560,
    location: "Lepas Pantai Barat",
    coordinates: "7°52'S 108°41'E",
    receivedVia: "MA-04 · Offline",
    buoyShort: "MA-04",
    speed: "-",
    wave: "1,9 m",
    waveDanger: false,
    wind: "15 knot",
    distanceKm: 52,
    responseTime: "Menunggu inspeksi",
    status: "Ditangani",
    focusShipId: "KM Nusantara",
    focusBuoyId: "MA-04",
    currentStep: 2,
    stepLabels: ["Terdeteksi", "Inspeksi MA-04", "Perbaikan", "Aktif lagi"],
    stepSubtitles: ["18.52 · otomatis", "Dijadwalkan", "-", "-"],
    nextStepHint:
      "Langkah berikutnya: pantau hasil inspeksi unit MA-04 dan cek sinyal masuk lewat MA-05.",
    logs: [
      {
        time: "19.12",
        title: "Inspeksi MA-04 dijadwalkan",
        detail: "Tim teknis menuju Lepas Pantai Barat",
        highlight: true,
      },
      {
        time: "19.05",
        title: "Admin Sari mengonfirmasi hilang kontak",
        detail: "Dialihkan ke pemantauan MA-05",
      },
      {
        time: "18.52",
        title: "Sinyal terakhir KM Nusantara diterima",
        detail: "7°52'S 108°41'E via MA-04",
      },
    ],
  },
  {
    id: "INS-0126",
    shipName: "KM Bahari 07",
    shipCode: "KM",
    skipper: "Nahkoda Hadi",
    skipperCode: "Hadi · SSS-002",
    skipperPhone: "0812-9001-4432",
    crew: 8,
    gtNumber: "GT-18-0421",
    type: "Zona bahaya",
    timeText: "10 Des · 14.20",
    sinceText: "10 Des · 14.20",
    elapsedSeconds: 220,
    location: "Barat Cilacap",
    coordinates: "7°35'S 108°48'E",
    receivedVia: "MA-01 · Kuat",
    buoyShort: "MA-01",
    speed: "6,8 knot",
    wave: "2,2 m",
    waveDanger: true,
    wind: "16 knot",
    distanceKm: 24,
    responseTime: "3 mnt 10 dtk",
    status: "Selesai",
    focusShipId: "KM Bahari 07",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["14.20 · otomatis", "14.22 · Admin Sari", "14.23 · Rute aman", "14.48 · Aman"],
    nextStepHint: "Insiden telah selesai dan kapal kembali ke zona aman.",
    logs: [
      {
        time: "14.48",
        title: "Insiden ditutup",
        detail: "KM Bahari 07 keluar dari zona gelombang tinggi",
        highlight: true,
      },
      {
        time: "14.23",
        title: "Instruksi ubah haluan dikirim",
        detail: "Nahkoda Hadi mengonfirmasi perubahan rute",
      },
      {
        time: "14.20",
        title: "Peringatan zona bahaya terdeteksi",
        detail: "Gelombang 2,2 m di Barat Cilacap",
      },
    ],
  },
  {
    id: "INS-0125",
    shipName: "KM Mutiara",
    shipCode: "KM",
    skipper: "Nahkoda Rizal",
    skipperCode: "Rizal · SSS-005",
    skipperPhone: "0815-6677-8899",
    crew: 5,
    gtNumber: "GT-22-0317",
    type: "SOS",
    timeText: "07 Des · 06.42",
    sinceText: "07 Des · 06.42",
    elapsedSeconds: 305,
    location: "Timur Cilacap",
    coordinates: "7°29'S 109°21'E",
    receivedVia: "MA-03 · Kuat",
    buoyShort: "MA-03",
    speed: "7,3 knot",
    wave: "1,4 m",
    waveDanger: false,
    wind: "10 knot",
    distanceKm: 47,
    responseTime: "5 mnt 05 dtk",
    status: "Selesai",
    focusShipId: "KM Mutiara",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["06.42 · otomatis", "06.45 · Admin Sari", "06.47 · Patroli", "07.30 · Aman"],
    nextStepHint: "Insiden SOS telah diselesaikan dengan bantuan Patroli Pelabuhan.",
    logs: [
      {
        time: "07.30",
        title: "Insiden ditutup",
        detail: "Mesin bantu kembali normal, kapal melanjutkan pelayaran",
        highlight: true,
      },
      {
        time: "06.47",
        title: "Patroli Pelabuhan dikerahkan",
        detail: "Estimasi tiba 35 menit",
      },
      {
        time: "06.42",
        title: "SOS diterima via MA-03",
        detail: "Gangguan kelistrikan ringan di dek",
      },
    ],
  },
  {
    id: "INS-0124",
    shipName: "KM Laut Biru",
    shipCode: "KM",
    skipper: "Nahkoda Dedi",
    skipperCode: "Dedi · SSS-006",
    skipperPhone: "0812-3344-5566",
    crew: 6,
    gtNumber: "GT-20-0642",
    type: "Cuaca buruk",
    timeText: "03 Des · 16.05",
    sinceText: "03 Des · 16.05",
    elapsedSeconds: 150,
    location: "Perairan Cilacap",
    coordinates: "7°38'S 109°01'E",
    receivedVia: "MA-02 · Kuat",
    buoyShort: "MA-02",
    speed: "5,2 knot",
    wave: "2,1 m",
    waveDanger: false,
    wind: "19 knot",
    distanceKm: 18,
    responseTime: "2 mnt 30 dtk",
    status: "Selesai",
    focusShipId: "KM Samudra Jaya",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["16.05 · BMKG", "16.07 · Admin Sari", "16.08 · Siaran", "17.10 · Aman"],
    nextStepHint: "Peringatan cuaca buruk telah ditindaklanjuti dan selesai.",
    logs: [
      {
        time: "17.10",
        title: "Kapal bersandar aman",
        detail: "KM Laut Biru kembali ke Dermaga 2",
        highlight: true,
      },
      {
        time: "16.05",
        title: "Peringatan cuaca buruk diterbitkan",
        detail: "Angin kencang 19 knot di Perairan Cilacap",
      },
    ],
  },
  {
    id: "INS-0123",
    shipName: "KM Samudra Jaya",
    shipCode: "KM",
    skipper: "Nahkoda Budi",
    skipperCode: "Budi · SSS-003",
    skipperPhone: "0812-3456-7890",
    crew: 6,
    gtNumber: "GT-25-0883",
    type: "SOS",
    timeText: "26 Nov · 22.10",
    sinceText: "26 Nov · 22.10",
    elapsedSeconds: 372,
    location: "Selatan Cilacap",
    coordinates: "7°43'S 109°04'E",
    receivedVia: "MA-02 · Sedang",
    buoyShort: "MA-02",
    speed: "3,4 knot",
    wave: "2,0 m",
    waveDanger: false,
    wind: "14 knot",
    distanceKm: 41,
    responseTime: "6 mnt 12 dtk",
    status: "Selesai",
    focusShipId: "KM Samudra Jaya",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["22.10 · otomatis", "22.14 · Admin Sari", "22.16 · KM Bahari", "23.40 · Aman"],
    nextStepHint: "Insiden telah ditutup.",
    logs: [
      {
        time: "23.40",
        title: "Insiden ditutup",
        detail: "Bantuan bahan bakar cadangan selesai disalurkan",
        highlight: true,
      },
      {
        time: "22.10",
        title: "SOS diterima via MA-02",
        detail: "Laporan kebocoran pipa pendingin",
      },
    ],
  },
  {
    id: "INS-0122",
    shipName: "KM Bahari 07",
    shipCode: "KM",
    skipper: "Nahkoda Hadi",
    skipperCode: "Hadi · SSS-002",
    skipperPhone: "0812-9001-4432",
    crew: 8,
    gtNumber: "GT-18-0421",
    type: "Hilang kontak",
    timeText: "21 Nov · 09.30",
    sinceText: "21 Nov · 09.30",
    elapsedSeconds: 240,
    location: "Barat Cilacap",
    coordinates: "7°36'S 108°46'E",
    receivedVia: "MA-01 · Kuat",
    buoyShort: "MA-01",
    speed: "6,4 knot",
    wave: "1,5 m",
    waveDanger: false,
    wind: "11 knot",
    distanceKm: 27,
    responseTime: "4 mnt 00 dtk",
    status: "Selesai",
    focusShipId: "KM Bahari 07",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["09.30 · otomatis", "09.34 · Admin Sari", "09.38 · MA-01", "09.52 · Aktif"],
    nextStepHint: "Sinyal telah kembali normal.",
    logs: [
      {
        time: "09.52",
        title: "Sinyal kapal kembali aktif",
        detail: "Terdeteksi normal melalui MA-01",
        highlight: true,
      },
      {
        time: "09.30",
        title: "Hilang kontak terdeteksi",
        detail: "Tidak ada update selama 15 menit",
      },
    ],
  },
  {
    id: "INS-0121",
    shipName: "KM Cahaya Timur",
    shipCode: "KM",
    skipper: "Nahkoda Wahyu",
    skipperCode: "Wahyu · SSS-008",
    skipperPhone: "0813-2211-9087",
    crew: 4,
    gtNumber: "GT-15-0288",
    type: "Cuaca buruk",
    timeText: "18 Nov · 11.15",
    sinceText: "18 Nov · 11.15",
    elapsedSeconds: 185,
    location: "Perairan Cilacap",
    coordinates: "7°33'S 109°05'E",
    receivedVia: "MA-01 · Kuat",
    buoyShort: "MA-01",
    speed: "5,8 knot",
    wave: "2,1 m",
    waveDanger: false,
    wind: "17 knot",
    distanceKm: 20,
    responseTime: "3 mnt 05 dtk",
    status: "Selesai",
    focusShipId: "KM Mutiara",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["11.15 · BMKG", "11.18 · Admin Sari", "11.20 · Siaran", "12.05 · Aman"],
    nextStepHint: "Insiden telah selesai.",
    logs: [
      {
        time: "12.05",
        title: "Insiden ditutup",
        detail: "Cuaca kembali kondusif di Perairan Cilacap",
        highlight: true,
      },
    ],
  },
  {
    id: "INS-0120",
    shipName: "KM Mutiara",
    shipCode: "KM",
    skipper: "Nahkoda Rizal",
    skipperCode: "Rizal · SSS-005",
    skipperPhone: "0815-6677-8899",
    crew: 5,
    gtNumber: "GT-22-0317",
    type: "Zona bahaya",
    timeText: "14 Nov · 17.40",
    sinceText: "14 Nov · 17.40",
    elapsedSeconds: 260,
    location: "Timur Cilacap",
    coordinates: "7°31'S 109°19'E",
    receivedVia: "MA-03 · Kuat",
    buoyShort: "MA-03",
    speed: "6,9 knot",
    wave: "2,3 m",
    waveDanger: false,
    wind: "16 knot",
    distanceKm: 44,
    responseTime: "4 mnt 20 dtk",
    status: "Selesai",
    focusShipId: "KM Mutiara",
    currentStep: 4,
    stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
    stepSubtitles: ["17.40 · otomatis", "17.44 · Admin Sari", "17.45 · Rute aman", "18.12 · Aman"],
    nextStepHint: "Insiden telah selesai.",
    logs: [
      {
        time: "18.12",
        title: "Insiden ditutup",
        detail: "KM Mutiara kembali ke jalur penangkapan aman",
        highlight: true,
      },
    ],
  },
];

export const DISPATCH_RECIPIENTS: NearbyHelper[] = [
  {
    id: "km-bahari-07",
    name: "KM Bahari 07",
    subtitle: "Nahkoda Hadi · via MA-01 · sinyal kuat",
    distanceLabel: "14 km",
    etaLabel: "~35 mnt",
    badge: "Terdekat",
    actionLabel: "Minta Bantuan",
    hasMapPos: true,
    mapX: 255,
    mapY: 255,
  },
  {
    id: "km-mutiara",
    name: "KM Mutiara",
    subtitle: "Nahkoda Rizal · via MA-03 · sinyal kuat",
    distanceLabel: "31 km",
    etaLabel: "~1 j 20 mnt",
    actionLabel: "Minta Bantuan",
    hasMapPos: true,
    mapX: 820,
    mapY: 268,
  },
  {
    id: "tim-sar",
    name: "Tim SAR",
    subtitle: "Dihubungi lewat telepon pos",
    distanceLabel: "-",
    etaLabel: "Sesuai kesiapan",
    badge: "Disarankan",
    actionLabel: "Hubungi",
    hasMapPos: false,
  },
  {
    id: "patroli-pelabuhan",
    name: "Patroli Pelabuhan",
    subtitle: "Pelabuhan Cilacap · jalur darurat",
    distanceLabel: "38 km",
    etaLabel: "~55 mnt",
    actionLabel: "Hubungi",
    hasMapPos: true,
    mapX: 520,
    mapY: 96,
  },
];

export function formatElapsed(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins} mnt ${String(secs).padStart(2, "0")} dtk`;
}
