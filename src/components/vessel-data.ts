export type VesselOperationalStatus =
  | "Di pelabuhan"
  | "Berlayar"
  | "Berlayar · SOS"
  | "Tanpa sinyal";

export type VesselDocStatus = "Valid" | "Segera habis" | "Belum diunggah";

export interface VesselDocument {
  id: string;
  name: string;
  number: string;
  validUntil: string;
  expiryNote: string;
  uploaded: boolean;
  status: VesselDocStatus;
}

export interface VesselVoyageRow {
  scheduleId: string;
  dateRange: string;
  zone: string;
  skipper: string;
  catchKg: string;
  status: "Draf" | "Selesai" | "Berlayar" | "Berlayar · SOS";
}

export interface VesselRecord {
  id: string; // e.g. GT-15-0298
  name: string;
  photoUrl?: string;
  vesselType: string;
  gearType: string;
  flag: string;
  homePort: string;
  pier: string;
  yearBuilt: number;
  shipyard: string;
  hullMaterial: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerAddress: string;
  tandaSelar: string;
  callSign: string;
  mmsi: string;
  imo: string;
  gt: number;
  nt: number;
  lengthM: number;
  widthM: number;
  depthM: number;
  maxDraftM: number;
  holdCapacityKg: number;
  fuelCapacityL: number;
  iceCapacityKg: number;
  maxCrew: number;
  engineBrand: string;
  engineModel: string;
  enginePowerPk: number;
  engineCount: number;
  fuelType: string;
  cruiseSpeedKn: number;
  maxSpeedKn: number;
  equipment: {
    vhf: boolean;
    gps: boolean;
    echoSounder: boolean;
    radarAis: boolean;
  };
  skipperName: string;
  skipperInitials: string;
  skipperCode: string;
  crewInitials: string[];
  crewSummary: string;
  status: VesselOperationalStatus;
  docBadge: string;
  docShortBadge: string;
  docExpiringSoon: boolean;
  lastPosition: {
    locationLabel: string;
    coords: string;
    speedKn: number;
    updatedLabel: string;
  };
  tracker: {
    deviceId: string;
    batteryPct: number;
    lastSignal: string;
    installedDate: string;
    status: "Aktif" | "Belum dipasang" | "Gangguan";
  };
  createdMeta: string;
  updatedMeta: string;
  documents: VesselDocument[];
  voyages: VesselVoyageRow[];
}

export const INITIAL_VESSELS: VesselRecord[] = [
  {
    id: "GT-15-0298",
    name: "KM Cahaya Timur",
    vesselType: "Penangkap ikan",
    gearType: "Pancing ulur",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 3",
    yearBuilt: 2019,
    shipyard: "Galangan Sidakaya",
    hullMaterial: "Fiberglass",
    ownerName: "CV Samudra Bahari",
    ownerPhone: "0812-3456-7890",
    ownerEmail: "samudrabahari@email.com",
    ownerAddress: "Jl. Pelabuhan No. 12, Cilacap",
    tandaSelar: "GT.15 No. 0298/Cl",
    callSign: "YDB4521",
    mmsi: "525019871",
    imo: "",
    gt: 15,
    nt: 5,
    lengthM: 14.2,
    widthM: 3.8,
    depthM: 1.6,
    maxDraftM: 1.1,
    holdCapacityKg: 6000,
    fuelCapacityL: 1200,
    iceCapacityKg: 1500,
    maxCrew: 8,
    engineBrand: "Yanmar",
    engineModel: "Yanmar 4TNV98",
    enginePowerPk: 120,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 6.5,
    maxSpeedKn: 9,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: false,
    },
    skipperName: "Joko Prasetyo",
    skipperInitials: "JP",
    skipperCode: "555-006",
    crewInitials: ["AS", "BS", "CW", "DP", "ES", "FR"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 4",
    status: "Di pelabuhan",
    docBadge: "Dokumen lengkap",
    docShortBadge: "Lengkap",
    docExpiringSoon: false,
    lastPosition: {
      locationLabel: "Pelabuhan Cilacap · Dermaga 3",
      coords: "7°43'S 109°01'E",
      speedKn: 0,
      updatedLabel: "08.20 · via MA-02",
    },
    tracker: {
      deviceId: "TRK-CT-0298",
      batteryPct: 86,
      lastSignal: "08.20 · MA-02",
      installedDate: "12 Mar 2026",
      status: "Aktif",
    },
    createdMeta: "12 Mar 2026 · Admin Sari",
    updatedMeta: "08 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2019-0298",
        validUntil: "2028-03-14",
        expiryNote: "s/d 14 Mar 2028",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2019-0298",
        validUntil: "2029-08-02",
        expiryNote: "s/d 02 Agu 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIPI-0038/2025",
        validUntil: "2027-01-20",
        expiryNote: "berakhir 40 hari",
        uploaded: true,
        status: "Segera habis",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0298/2026",
        validUntil: "2027-06-30",
        expiryNote: "s/d 30 Jun 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88210",
        validUntil: "2027-11-15",
        expiryNote: "s/d 15 Nov 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0046",
        dateRange: "16 - 17 Des",
        zone: "Zona A · Selatan",
        skipper: "Joko Prasetyo",
        catchKg: "-",
        status: "Draf",
      },
      {
        scheduleId: "JDW-0040",
        dateRange: "05 - 06 Des",
        zone: "Zona A · Selatan",
        skipper: "Joko Prasetyo",
        catchKg: "214 kg",
        status: "Selesai",
      },
      {
        scheduleId: "JDW-0047",
        dateRange: "28 - 29 Nov",
        zone: "Zona A · Selatan",
        skipper: "Joko Prasetyo",
        catchKg: "198 kg",
        status: "Selesai",
      },
      {
        scheduleId: "JDW-0042",
        dateRange: "20 - 21 Nov",
        zone: "Zona C · Timur",
        skipper: "Joko Prasetyo",
        catchKg: "232 kg",
        status: "Selesai",
      },
    ],
  },
  {
    id: "GT-20-0642",
    name: "KM Laut Biru",
    vesselType: "Penangkap ikan",
    gearType: "Jaring insang",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 2",
    yearBuilt: 2020,
    shipyard: "Galangan Tegalkamulyan",
    hullMaterial: "Kayu laminasi",
    ownerName: "CV Samudra Bahari",
    ownerPhone: "0812-3456-7891",
    ownerEmail: "lautbiru@email.com",
    ownerAddress: "Jl. Pelabuhan No. 18, Cilacap",
    tandaSelar: "GT.20 No. 0642/Cl",
    callSign: "YDB4602",
    mmsi: "525019872",
    imo: "",
    gt: 20,
    nt: 7,
    lengthM: 16.5,
    widthM: 4.2,
    depthM: 1.8,
    maxDraftM: 1.3,
    holdCapacityKg: 8000,
    fuelCapacityL: 1600,
    iceCapacityKg: 2000,
    maxCrew: 8,
    engineBrand: "Mitsubishi",
    engineModel: "Mitsubishi 6D16",
    enginePowerPk: 160,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 7.0,
    maxSpeedKn: 10,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: false,
    },
    skipperName: "Dedi Kurniawan",
    skipperInitials: "DK",
    skipperCode: "555-005",
    crewInitials: ["AR", "BW", "CS", "DN", "EK", "FA"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 4",
    status: "Di pelabuhan",
    docBadge: "SIPI berakhir 40 hari",
    docShortBadge: "SIPI · 40 hari",
    docExpiringSoon: true,
    lastPosition: {
      locationLabel: "Pelabuhan Cilacap · Dermaga 2",
      coords: "7°43'S 109°00'E",
      speedKn: 0,
      updatedLabel: "09.10 · via MA-01",
    },
    tracker: {
      deviceId: "TRK-LB-0642",
      batteryPct: 91,
      lastSignal: "09.10 · MA-01",
      installedDate: "18 Feb 2026",
      status: "Aktif",
    },
    createdMeta: "18 Feb 2026 · Admin Sari",
    updatedMeta: "09 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2020-0642",
        validUntil: "2028-05-10",
        expiryNote: "s/d 10 Mei 2028",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2020-0642",
        validUntil: "2029-04-12",
        expiryNote: "s/d 12 Apr 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIPI-0042/2025",
        validUntil: "2027-01-20",
        expiryNote: "berakhir 40 hari",
        uploaded: true,
        status: "Segera habis",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0642/2026",
        validUntil: "2027-08-15",
        expiryNote: "s/d 15 Agu 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88242",
        validUntil: "2027-10-20",
        expiryNote: "s/d 20 Okt 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0045",
        dateRange: "16 - 17 Des",
        zone: "Zona A · Selatan",
        skipper: "Dedi Kurniawan",
        catchKg: "-",
        status: "Draf",
      },
      {
        scheduleId: "JDW-0040",
        dateRange: "02 - 03 Des",
        zone: "Zona A · Selatan",
        skipper: "Dedi Kurniawan",
        catchKg: "176 kg",
        status: "Selesai",
      },
    ],
  },
  {
    id: "GT-22-0317",
    name: "KM Mutiara",
    vesselType: "Penangkap ikan",
    gearType: "Rawai tuna",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 2",
    yearBuilt: 2021,
    shipyard: "Galangan Sidakaya",
    hullMaterial: "Fiberglass",
    ownerName: "PT Mina Jaya Nusantara",
    ownerPhone: "0813-2200-4411",
    ownerEmail: "minajaya@email.com",
    ownerAddress: "Jl. Niaga Pelabuhan No. 5, Cilacap",
    tandaSelar: "GT.22 No. 0317/Cl",
    callSign: "YDB4715",
    mmsi: "525019873",
    imo: "",
    gt: 22,
    nt: 8,
    lengthM: 17.8,
    widthM: 4.5,
    depthM: 1.9,
    maxDraftM: 1.4,
    holdCapacityKg: 9500,
    fuelCapacityL: 2000,
    iceCapacityKg: 2400,
    maxCrew: 9,
    engineBrand: "Yanmar",
    engineModel: "Yanmar 6CH-HTE",
    enginePowerPk: 180,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 7.5,
    maxSpeedKn: 10.5,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: true,
    },
    skipperName: "Rizal Hidayat",
    skipperInitials: "RH",
    skipperCode: "555-003",
    crewInitials: ["AG", "RM", "YK", "DT", "HB", "SW"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 4",
    status: "Berlayar",
    docBadge: "Dokumen lengkap",
    docShortBadge: "Lengkap",
    docExpiringSoon: false,
    lastPosition: {
      locationLabel: "Zona C · Perairan Timur",
      coords: "7°55'S 109°18'E",
      speedKn: 7.2,
      updatedLabel: "14.20 · via MA-03",
    },
    tracker: {
      deviceId: "TRK-MT-0317",
      batteryPct: 78,
      lastSignal: "14.20 · MA-03",
      installedDate: "04 Jan 2026",
      status: "Aktif",
    },
    createdMeta: "04 Jan 2026 · Admin Sari",
    updatedMeta: "10 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2021-0317",
        validUntil: "2029-01-12",
        expiryNote: "s/d 12 Jan 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2021-0317",
        validUntil: "2029-11-20",
        expiryNote: "s/d 20 Nov 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIPI-0317/2026",
        validUntil: "2027-09-30",
        expiryNote: "s/d 30 Sep 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0317/2026",
        validUntil: "2027-07-14",
        expiryNote: "s/d 14 Jul 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88317",
        validUntil: "2027-12-01",
        expiryNote: "s/d 01 Des 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0042",
        dateRange: "12 - 14 Des",
        zone: "Zona C · Timur",
        skipper: "Rizal Hidayat",
        catchKg: "-",
        status: "Berlayar",
      },
      {
        scheduleId: "JDW-0040",
        dateRange: "09 - 10 Des",
        zone: "Zona C · Timur",
        skipper: "Rizal Hidayat",
        catchKg: "214 kg",
        status: "Selesai",
      },
    ],
  },
  {
    id: "GT-18-0421",
    name: "KM Bahari 07",
    vesselType: "Penangkap ikan",
    gearType: "Pancing ulur",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 3",
    yearBuilt: 2018,
    shipyard: "Galangan Cilacap Utara",
    hullMaterial: "Kayu laminasi",
    ownerName: "CV Samudra Bahari",
    ownerPhone: "0812-3456-7890",
    ownerEmail: "samudrabahari@email.com",
    ownerAddress: "Jl. Pelabuhan No. 12, Cilacap",
    tandaSelar: "GT.18 No. 0421/Cl",
    callSign: "YDB4407",
    mmsi: "525019874",
    imo: "",
    gt: 18,
    nt: 6,
    lengthM: 15.6,
    widthM: 4.0,
    depthM: 1.7,
    maxDraftM: 1.2,
    holdCapacityKg: 7200,
    fuelCapacityL: 1500,
    iceCapacityKg: 1800,
    maxCrew: 8,
    engineBrand: "Mitsubishi",
    engineModel: "Mitsubishi 4D34",
    enginePowerPk: 140,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 6.8,
    maxSpeedKn: 9.5,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: false,
    },
    skipperName: "Hadi Prasetyo",
    skipperInitials: "HP",
    skipperCode: "555-002",
    crewInitials: ["AG", "RM", "YK", "BP", "TS", "AN"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 4",
    status: "Berlayar",
    docBadge: "Dokumen lengkap",
    docShortBadge: "Lengkap",
    docExpiringSoon: false,
    lastPosition: {
      locationLabel: "Zona B · Perairan Barat",
      coords: "7°51'S 108°46'E",
      speedKn: 6.4,
      updatedLabel: "14.21 · via MA-05",
    },
    tracker: {
      deviceId: "TRK-BH-0421",
      batteryPct: 82,
      lastSignal: "14.21 · MA-05",
      installedDate: "10 Feb 2026",
      status: "Aktif",
    },
    createdMeta: "10 Feb 2026 · Admin Sari",
    updatedMeta: "10 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2018-0421",
        validUntil: "2028-04-20",
        expiryNote: "s/d 20 Apr 2028",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2018-0421",
        validUntil: "2029-05-11",
        expiryNote: "s/d 11 Mei 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIPI-0421/2026",
        validUntil: "2027-08-22",
        expiryNote: "s/d 22 Agu 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0421/2026",
        validUntil: "2027-07-05",
        expiryNote: "s/d 05 Jul 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88421",
        validUntil: "2027-11-30",
        expiryNote: "s/d 30 Nov 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0043",
        dateRange: "12 - 13 Des",
        zone: "Zona B · Barat",
        skipper: "Hadi Prasetyo",
        catchKg: "-",
        status: "Berlayar",
      },
      {
        scheduleId: "JDW-0047",
        dateRange: "04 - 05 Des",
        zone: "Zona A · Selatan",
        skipper: "Hadi Prasetyo",
        catchKg: "126 kg",
        status: "Selesai",
      },
    ],
  },
  {
    id: "GT-25-0883",
    name: "KM Samudra Jaya",
    vesselType: "Penangkap ikan",
    gearType: "Purse seine mini",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 2",
    yearBuilt: 2022,
    shipyard: "Galangan Sidakaya",
    hullMaterial: "Fiberglass",
    ownerName: "PT Samudra Jaya Abadi",
    ownerPhone: "0812-9900-1122",
    ownerEmail: "samudrajaya@email.com",
    ownerAddress: "Jl. Pelabuhan Perikanan No. 3, Cilacap",
    tandaSelar: "GT.25 No. 0883/Cl",
    callSign: "YDB4883",
    mmsi: "525019875",
    imo: "",
    gt: 25,
    nt: 9,
    lengthM: 19.4,
    widthM: 4.8,
    depthM: 2.0,
    maxDraftM: 1.5,
    holdCapacityKg: 11000,
    fuelCapacityL: 2400,
    iceCapacityKg: 2800,
    maxCrew: 10,
    engineBrand: "Yanmar",
    engineModel: "Yanmar 6AYM-WET",
    enginePowerPk: 220,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 8.0,
    maxSpeedKn: 11.2,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: true,
    },
    skipperName: "Budi Santoso",
    skipperInitials: "BS",
    skipperCode: "555-001",
    crewInitials: ["AG", "RM", "YK", "DN", "PR"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 3",
    status: "Berlayar · SOS",
    docBadge: "SIUP berakhir 22 hari",
    docShortBadge: "SIUP · 22 hari",
    docExpiringSoon: true,
    lastPosition: {
      locationLabel: "Zona A · Perairan Selatan (SOS)",
      coords: "7°48'S 109°02'E",
      speedKn: 1.2,
      updatedLabel: "14.23 · via MA-02",
    },
    tracker: {
      deviceId: "TRK-SJ-0883",
      batteryPct: 64,
      lastSignal: "14.23 · MA-02",
      installedDate: "02 Jan 2026",
      status: "Aktif",
    },
    createdMeta: "02 Jan 2026 · Admin Sari",
    updatedMeta: "11 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2022-0883",
        validUntil: "2029-03-10",
        expiryNote: "s/d 10 Mar 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2022-0883",
        validUntil: "2029-09-18",
        expiryNote: "s/d 18 Sep 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIUP-0883/2025",
        validUntil: "2027-01-02",
        expiryNote: "berakhir 22 hari",
        uploaded: true,
        status: "Segera habis",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0883/2026",
        validUntil: "2027-06-20",
        expiryNote: "s/d 20 Jun 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88883",
        validUntil: "2027-11-10",
        expiryNote: "s/d 10 Nov 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0044",
        dateRange: "12 - 13 Des",
        zone: "Zona A · Selatan",
        skipper: "Budi Santoso",
        catchKg: "-",
        status: "Berlayar · SOS",
      },
      {
        scheduleId: "JDW-0040",
        dateRange: "05 - 06 Des",
        zone: "Zona A · Selatan",
        skipper: "Budi Santoso",
        catchKg: "188 kg",
        status: "Selesai",
      },
    ],
  },
  {
    id: "GT-30-0556",
    name: "KM Nusantara",
    vesselType: "Penangkap ikan",
    gearType: "Rawai tuna",
    flag: "Indonesia",
    homePort: "Cilacap",
    pier: "Dermaga 3",
    yearBuilt: 2020,
    shipyard: "Galangan Tegal",
    hullMaterial: "Baja ringan",
    ownerName: "PT Mina Jaya Nusantara",
    ownerPhone: "0813-2200-4411",
    ownerEmail: "minajaya@email.com",
    ownerAddress: "Jl. Niaga Pelabuhan No. 5, Cilacap",
    tandaSelar: "GT.30 No. 0556/Cl",
    callSign: "YDB4556",
    mmsi: "525019876",
    imo: "",
    gt: 30,
    nt: 11,
    lengthM: 21.0,
    widthM: 5.2,
    depthM: 2.2,
    maxDraftM: 1.6,
    holdCapacityKg: 14000,
    fuelCapacityL: 3000,
    iceCapacityKg: 3500,
    maxCrew: 12,
    engineBrand: "Cummins",
    engineModel: "Cummins 6CTA8.3",
    enginePowerPk: 260,
    engineCount: 1,
    fuelType: "Solar",
    cruiseSpeedKn: 8.5,
    maxSpeedKn: 12.0,
    equipment: {
      vhf: true,
      gps: true,
      echoSounder: true,
      radarAis: true,
    },
    skipperName: "Anwar Saputra",
    skipperInitials: "AS",
    skipperCode: "555-004",
    crewInitials: ["AG", "RM", "YK", "FH", "MR", "SL"],
    crewSummary: "Juru Mesin 1 · Juru Mudi 1 · ABK 4",
    status: "Tanpa sinyal",
    docBadge: "Laik laut berakhir 18 hari",
    docShortBadge: "Laik laut · 18 hari",
    docExpiringSoon: true,
    lastPosition: {
      locationLabel: "Zona B · Perairan Barat (MA-04)",
      coords: "7°58'S 108°41'E",
      speedKn: 5.1,
      updatedLabel: "11.40 · sinyal terputus",
    },
    tracker: {
      deviceId: "TRK-NS-0556",
      batteryPct: 42,
      lastSignal: "11.40 · MA-04",
      installedDate: "15 Jan 2026",
      status: "Gangguan",
    },
    createdMeta: "15 Jan 2026 · Admin Sari",
    updatedMeta: "11 Des 2026 · Admin Sari",
    documents: [
      {
        id: "doc-1",
        name: "Sertifikat Pendaftaran Kapal",
        number: "PK-2020-0556",
        validUntil: "2028-07-12",
        expiryNote: "s/d 12 Jul 2028",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-2",
        name: "Surat Ukur",
        number: "SU-2020-0556",
        validUntil: "2029-06-19",
        expiryNote: "s/d 19 Jun 2029",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-3",
        name: "SIPI (Izin Penangkapan Ikan)",
        number: "SIPI-0556/2026",
        validUntil: "2027-07-20",
        expiryNote: "s/d 20 Jul 2027",
        uploaded: true,
        status: "Valid",
      },
      {
        id: "doc-4",
        name: "Sertifikat Laik Laut",
        number: "SLL-0556/2025",
        validUntil: "2026-12-29",
        expiryNote: "berakhir 18 hari",
        uploaded: true,
        status: "Segera habis",
      },
      {
        id: "doc-5",
        name: "Asuransi Kapal",
        number: "POL-88556",
        validUntil: "2027-09-10",
        expiryNote: "s/d 10 Sep 2027",
        uploaded: true,
        status: "Valid",
      },
    ],
    voyages: [
      {
        scheduleId: "JDW-0041",
        dateRange: "12 - 13 Des",
        zone: "Zona B · Barat",
        skipper: "Anwar Saputra",
        catchKg: "-",
        status: "Berlayar",
      },
      {
        scheduleId: "JDW-0040",
        dateRange: "03 - 04 Des",
        zone: "Zona B · Barat",
        skipper: "Anwar Saputra",
        catchKg: "102 kg",
        status: "Selesai",
      },
    ],
  },
];

let clientVesselsSnapshot: VesselRecord[] = INITIAL_VESSELS;
let vesselsHydrated = false;
const vesselListeners = new Set<() => void>();

export function subscribeVessels(listener: () => void): () => void {
  vesselListeners.add(listener);
  if (!vesselsHydrated && typeof window !== "undefined") {
    vesselsHydrated = true;
    fetch("/api/modules/vessels", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res: { ok?: boolean; items?: VesselRecord[] } | null) => {
        if (res?.ok && Array.isArray(res.items) && res.items.length > 0) {
          clientVesselsSnapshot = res.items;
          vesselListeners.forEach((fn) => fn());
        }
      })
      .catch(() => {});
  }
  return () => {
    vesselListeners.delete(listener);
  };
}

export function getVesselsSnapshot(): VesselRecord[] {
  return clientVesselsSnapshot;
}

export function getVesselsServerSnapshot(): VesselRecord[] {
  return INITIAL_VESSELS;
}

export function upsertVesselRecord(vessel: VesselRecord): void {
  const normalized = vessel.id.trim().toUpperCase();
  const exists = clientVesselsSnapshot.some(
    (v) => v.id.toUpperCase() === normalized
  );
  clientVesselsSnapshot = exists
    ? clientVesselsSnapshot.map((v) =>
        v.id.toUpperCase() === normalized ? vessel : v
      )
    : [vessel, ...clientVesselsSnapshot];
  vesselListeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    fetch("/api/modules/vessels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: vessel }),
    }).catch(() => {});
  }
}

export function findVesselById(
  id: string,
  vessels: VesselRecord[] = clientVesselsSnapshot
): VesselRecord {
  const normalized = decodeURIComponent(id).toUpperCase();
  return (
    vessels.find((v) => v.id.toUpperCase() === normalized) ??
    vessels[0] ??
    INITIAL_VESSELS[0]
  );
}

export function findVesselIdByName(
  name: string,
  vessels: VesselRecord[] = clientVesselsSnapshot
): string {
  const lower = name.toLowerCase();
  return (
    vessels.find((v) => v.name.toLowerCase() === lower)?.id ??
    vessels[0]?.id ??
    INITIAL_VESSELS[0].id
  );
}

export function formatDecimalId(val: number): string {
  return val.toFixed(1).replace(".", ",");
}
