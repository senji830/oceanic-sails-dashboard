export interface AccountDocumentItem {
  id?: number;
  docName: string;
  requiredLabel: "Wajib" | "Opsional";
  docNumber: string;
  validUntil: string;
  fileName: string;
  status: "Lengkap" | "Berakhir 40 hari" | "Menyusul" | "Opsional";
}

export interface AccountVoyageItem {
  id?: number;
  departDate: string;
  vesselName: string;
  durationLabel: string;
  catchLabel: string;
  status: "Sedang berlayar" | "Selesai";
}

export interface AccountActivityItem {
  id?: number;
  title: string;
  timeLabel: string;
}

export interface AccountSummary {
  dbId?: number;
  id: string;
  initials: string;
  name: string;
  role: "Nahkoda" | "Kru";
  ship: string;
  contact: string;
  passwordChanged: boolean;
  lastLogin: string;
  status: "Aktif" | "Nonaktif";
}

export interface FullAccountProfile extends AccountSummary {
  jobTitle: string;
  nik: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  bloodType: string;
  address: string;
  village: string;
  district: string;
  ktpFileName: string;
  ktpVerified: boolean;
  photoUploaded: boolean;
  email: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  joinedDate: string;
  workStatus: string;
  initialPassword: string;
  passwordChangedAt: string;
  emailSentAt: string;
  createdBy: string;
  updatedBy: string;
  updatedLabel: string;
  voyagesCompleted: number;
  crewCountOnShip: number;
  documents: AccountDocumentItem[];
  voyages: AccountVoyageItem[];
  activities: AccountActivityItem[];
}

export const DEFAULT_DOCUMENTS: AccountDocumentItem[] = [
  {
    docName: "Buku Pelaut",
    requiredLabel: "Wajib",
    docNumber: "",
    validUntil: "",
    fileName: "",
    status: "Menyusul",
  },
  {
    docName: "Sertifikat Keahlian",
    requiredLabel: "Wajib",
    docNumber: "",
    validUntil: "",
    fileName: "",
    status: "Menyusul",
  },
  {
    docName: "BPJS Ketenagakerjaan",
    requiredLabel: "Wajib",
    docNumber: "",
    validUntil: "",
    fileName: "",
    status: "Menyusul",
  },
  {
    docName: "Kartu Keluarga",
    requiredLabel: "Opsional",
    docNumber: "",
    validUntil: "",
    fileName: "",
    status: "Opsional",
  },
  {
    docName: "NPWP",
    requiredLabel: "Opsional",
    docNumber: "",
    validUntil: "",
    fileName: "",
    status: "Opsional",
  },
];

export const JOB_TITLES_BY_ROLE: Record<"Nahkoda" | "Kru", string[]> = {
  Nahkoda: ["Nahkoda (Kapten Kapal)", "Mualim I / Wakil Nahkoda"],
  Kru: [
    "Kepala Kamar Mesin (KKM)",
    "Juru Mudi",
    "ABK Dek",
    "Operator Cold Storage",
    "Juru Masak",
  ],
};

export function makeInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "AK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function generateInitialPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const seg = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `Os${seg(2)}-${seg(4)}-${seg(3)}`;
}

export interface CompletenessCheck {
  label: string;
  done: boolean;
  hint?: string;
}

export function computeAccountCompleteness(input: {
  nik: string;
  name: string;
  emergencyName: string;
  emergencyPhone: string;
  ship: string;
  photoUploaded: boolean;
  documents: AccountDocumentItem[];
}): { completed: number; total: number; items: CompletenessCheck[] } {
  const bukuPelaut = input.documents.find((d) => d.docName === "Buku Pelaut");
  const sertifikat = input.documents.find((d) => d.docName === "Sertifikat Keahlian");
  const bpjs = input.documents.find((d) => d.docName === "BPJS Ketenagakerjaan");

  const items: CompletenessCheck[] = [
    {
      label: "KTP dan data diri",
      done: Boolean(input.nik.trim() && input.name.trim()),
    },
    {
      label: "Kontak darurat",
      done: Boolean(input.emergencyName.trim() && input.emergencyPhone.trim()),
    },
    {
      label: "Buku Pelaut",
      done: Boolean(bukuPelaut?.fileName || bukuPelaut?.docNumber),
    },
    {
      label: "Sertifikat Keahlian",
      done: Boolean(sertifikat?.fileName || sertifikat?.docNumber),
      hint:
        sertifikat?.status === "Berakhir 40 hari"
          ? "Berakhir 40 hari"
          : undefined,
    },
    {
      label: "Penugasan kapal",
      done: Boolean(input.ship.trim()),
    },
    {
      label: "Foto diri",
      done: input.photoUploaded,
      hint: input.photoUploaded ? undefined : "belum diunggah",
    },
    {
      label: "BPJS Ketenagakerjaan",
      done: Boolean(bpjs?.fileName || bpjs?.docNumber),
      hint: bpjs?.fileName || bpjs?.docNumber ? undefined : "menyusul",
    },
  ];

  const completed = items.filter((i) => i.done).length;
  return { completed, total: items.length, items };
}
