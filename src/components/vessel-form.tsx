"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ShipIllustration } from "@/components/ship-illustration";
import {
  VesselDocument,
  VesselRecord,
  formatDecimalId,
  upsertVesselRecord,
} from "@/components/vessel-data";

interface VesselFormProps {
  mode: "create" | "edit";
  initialVessel?: VesselRecord;
}

interface DocFormRow {
  id: string;
  name: string;
  placeholder: string;
  number: string;
  validUntil: string;
  uploaded: boolean;
  expiringSoon?: boolean;
}

const DEFAULT_CREATE_DOCS: DocFormRow[] = [
  {
    id: "doc-1",
    name: "Sertifikat Pendaftaran Kapal",
    placeholder: "Nomor sertifikat",
    number: "PK-2026-0512",
    validUntil: "2030-05-14",
    uploaded: true,
  },
  {
    id: "doc-2",
    name: "Surat Ukur",
    placeholder: "Nomor surat ukur",
    number: "SU-2026-0512",
    validUntil: "2030-08-02",
    uploaded: true,
  },
  {
    id: "doc-3",
    name: "SIPI (Izin Penangkapan Ikan)",
    placeholder: "Nomor SIPI",
    number: "",
    validUntil: "",
    uploaded: false,
  },
  {
    id: "doc-4",
    name: "Sertifikat Laik Laut",
    placeholder: "Nomor sertifikat",
    number: "",
    validUntil: "",
    uploaded: false,
  },
  {
    id: "doc-5",
    name: "Asuransi Kapal",
    placeholder: "Nomor polis",
    number: "",
    validUntil: "",
    uploaded: false,
  },
];

export function VesselForm({ mode, initialVessel }: VesselFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialVessel);

  const [name, setName] = useState(
    isEdit ? initialVessel!.name : "KM Harapan Baru"
  );
  const [regNumber, setRegNumber] = useState(
    isEdit ? initialVessel!.id : "GT-17-0512"
  );
  const [tandaSelar, setTandaSelar] = useState(
    isEdit ? initialVessel!.tandaSelar : "GT.17 No. 0512/Cl"
  );
  const [callSign, setCallSign] = useState(
    isEdit ? initialVessel!.callSign : ""
  );
  const [mmsi, setMmsi] = useState(isEdit ? initialVessel!.mmsi : "");
  const [imo, setImo] = useState(isEdit ? initialVessel!.imo : "");
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>(
    isEdit ? (initialVessel!.photoUrl ?? "") : ""
  );
  const [photoFileName, setPhotoFileName] = useState<string>(
    isEdit && initialVessel!.photoUrl ? "Foto kapal tersimpan" : ""
  );
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const [vesselType, setVesselType] = useState(
    isEdit ? initialVessel!.vesselType : "Penangkap ikan"
  );
  const [gearType, setGearType] = useState(
    isEdit ? initialVessel!.gearType : "Pancing ulur"
  );
  const [flag, setFlag] = useState(isEdit ? initialVessel!.flag : "Indonesia");
  const [homePort, setHomePort] = useState(
    isEdit ? initialVessel!.homePort : "Cilacap"
  );
  const [pier, setPier] = useState(
    isEdit ? initialVessel!.pier : "Dermaga 3"
  );
  const [yearBuilt, setYearBuilt] = useState(
    isEdit ? String(initialVessel!.yearBuilt) : "2020"
  );
  const [shipyard, setShipyard] = useState(
    isEdit ? initialVessel!.shipyard : ""
  );
  const [hullMaterial, setHullMaterial] = useState(
    isEdit ? initialVessel!.hullMaterial : ""
  );

  const [gt, setGt] = useState(isEdit ? String(initialVessel!.gt) : "17");
  const [nt, setNt] = useState(isEdit ? String(initialVessel!.nt) : "6");
  const [lengthM, setLengthM] = useState(
    isEdit ? formatDecimalId(initialVessel!.lengthM) : "15,0"
  );
  const [widthM, setWidthM] = useState(
    isEdit ? formatDecimalId(initialVessel!.widthM) : "3,9"
  );
  const [depthM, setDepthM] = useState(
    isEdit ? formatDecimalId(initialVessel!.depthM) : "1,7"
  );
  const [maxDraftM, setMaxDraftM] = useState(
    isEdit ? formatDecimalId(initialVessel!.maxDraftM) : "1,2"
  );
  const [holdCapacity, setHoldCapacity] = useState(
    isEdit ? initialVessel!.holdCapacityKg.toLocaleString("id-ID") : "6.500"
  );
  const [fuelCapacity, setFuelCapacity] = useState(
    isEdit ? initialVessel!.fuelCapacityL.toLocaleString("id-ID") : ""
  );
  const [iceCapacity, setIceCapacity] = useState(
    isEdit ? initialVessel!.iceCapacityKg.toLocaleString("id-ID") : ""
  );
  const [maxCrew, setMaxCrew] = useState(
    isEdit ? String(initialVessel!.maxCrew) : "8"
  );

  const [engineModel, setEngineModel] = useState(
    isEdit ? initialVessel!.engineModel : "Yanmar 4TNV98"
  );
  const [enginePower, setEnginePower] = useState(
    isEdit ? String(initialVessel!.enginePowerPk) : "130"
  );
  const [engineCount, setEngineCount] = useState(
    isEdit ? String(initialVessel!.engineCount) : "1"
  );
  const [fuelType, setFuelType] = useState(
    isEdit ? initialVessel!.fuelType : "Solar"
  );
  const [cruiseSpeed, setCruiseSpeed] = useState(
    isEdit ? formatDecimalId(initialVessel!.cruiseSpeedKn) : ""
  );
  const [maxSpeed, setMaxSpeed] = useState(
    isEdit ? String(initialVessel!.maxSpeedKn) : ""
  );
  const [vhf, setVhf] = useState(isEdit ? initialVessel!.equipment.vhf : true);
  const [gps, setGps] = useState(isEdit ? initialVessel!.equipment.gps : true);
  const [echoSounder, setEchoSounder] = useState(
    isEdit ? initialVessel!.equipment.echoSounder : false
  );
  const [radarAis, setRadarAis] = useState(
    isEdit ? initialVessel!.equipment.radarAis : false
  );

  const [ownerName, setOwnerName] = useState(
    isEdit ? initialVessel!.ownerName : ""
  );
  const [ownerPhone, setOwnerPhone] = useState(
    isEdit ? initialVessel!.ownerPhone : ""
  );
  const [ownerEmail, setOwnerEmail] = useState(
    isEdit ? initialVessel!.ownerEmail : ""
  );
  const [ownerAddress, setOwnerAddress] = useState(
    isEdit ? initialVessel!.ownerAddress : ""
  );

  const [docs, setDocs] = useState<DocFormRow[]>(() =>
    isEdit
      ? initialVessel!.documents.map((d) => ({
          id: d.id,
          name: d.name,
          placeholder: "Nomor dokumen",
          number: d.number,
          validUntil: d.validUntil,
          uploaded: d.uploaded,
          expiringSoon: d.status === "Segera habis",
        }))
      : DEFAULT_CREATE_DOCS
  );

  const [trackerId, setTrackerId] = useState(
    isEdit ? initialVessel!.tracker.deviceId : ""
  );
  const [trackerDate, setTrackerDate] = useState(
    isEdit ? initialVessel!.tracker.installedDate : ""
  );
  const [trackerStatus, setTrackerStatus] = useState<string>(
    isEdit ? initialVessel!.tracker.status : "Belum dipasang"
  );

  const [deactivated, setDeactivated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function processPhotoFile(file: File) {
    if (!file.type.startsWith("image/")) {
      showToast("Format file tidak didukung. Pilih gambar JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoPreviewUrl(reader.result);
        setPhotoFileName(file.name);
        showToast(`Foto kapal "${file.name}" berhasil dipilih.`);
      }
    };
    reader.onerror = () => {
      showToast("Gagal membaca berkas gambar. Coba pilih ulang.");
    };
    reader.readAsDataURL(file);
  }

  function handlePhotoInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    processPhotoFile(file);
    e.target.value = "";
  }

  function handlePhotoDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processPhotoFile(file);
    }
  }

  function handleRemovePhoto() {
    setPhotoPreviewUrl("");
    setPhotoFileName("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
    showToast("Foto kapal dikembalikan ke ilustrasi bawaan.");
  }

  function parseNumberId(raw: string, fallback: number): number {
    const cleaned = raw.trim().replace(/\./g, "").replace(",", ".");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && cleaned.length > 0 ? parsed : fallback;
  }

  const sectionChecks = useMemo(() => {
    const s1 = Boolean(name.trim() && regNumber.trim());
    const s2 = Boolean(vesselType && gearType && homePort);
    const s3 = Boolean(gt.trim() && lengthM.trim() && widthM.trim() && maxCrew.trim());
    const s4 = Boolean(engineModel.trim() && enginePower.trim());
    const s5 = Boolean(ownerName.trim() && ownerPhone.trim());
    const uploadedDocs = docs.filter((d) => d.uploaded).length;
    const s6 = uploadedDocs === docs.length;
    const s7 = Boolean(trackerId.trim() && trackerStatus !== "Belum dipasang");
    return [
      { label: "Foto dan identitas", done: s1 },
      { label: "Klasifikasi dan pangkalan", done: s2 },
      { label: "Dimensi dan kapasitas", done: s3 },
      { label: "Permesinan dan peralatan", done: s4 },
      { label: "Kepemilikan", done: s5 },
      { label: "Dokumen dan izin", done: s6 },
      { label: "Perangkat pelacak", done: s7 },
    ];
  }, [
    name,
    regNumber,
    vesselType,
    gearType,
    homePort,
    gt,
    lengthM,
    widthM,
    maxCrew,
    engineModel,
    enginePower,
    ownerName,
    ownerPhone,
    docs,
    trackerId,
    trackerStatus,
  ]);

  const completedSections = sectionChecks.filter((s) => s.done).length;
  const uploadedDocsCount = docs.filter((d) => d.uploaded).length;

  function updateDoc(id: string, patch: Partial<DocFormRow>) {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !regNumber.trim()) {
      showToast("Nama kapal dan Nomor Registrasi wajib diisi.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedReg = regNumber.trim().toUpperCase();
    const mappedDocs: VesselDocument[] = docs.map((d) => ({
      id: d.id,
      name: d.name,
      number: d.number || "-",
      validUntil: d.validUntil,
      expiryNote: d.validUntil ? `s/d ${d.validUntil}` : "Belum diisi",
      uploaded: d.uploaded,
      status: !d.uploaded
        ? "Belum diunggah"
        : d.expiringSoon
          ? "Segera habis"
          : "Valid",
    }));

    const expiringSoon = mappedDocs.some((d) => d.status === "Segera habis");
    const allUploaded = mappedDocs.every((d) => d.uploaded);
    const resolvedTrackerStatus: VesselRecord["tracker"]["status"] =
      trackerStatus === "Aktif" || trackerStatus === "Gangguan"
        ? trackerStatus
        : "Belum dipasang";

    const nextVessel: VesselRecord = isEdit
      ? {
          ...initialVessel!,
          name: trimmedName,
          photoUrl: photoPreviewUrl || undefined,
          tandaSelar: tandaSelar.trim() || initialVessel!.tandaSelar,
          callSign: callSign.trim(),
          mmsi: mmsi.trim(),
          imo: imo.trim(),
          vesselType,
          gearType,
          flag,
          homePort,
          pier,
          yearBuilt: parseNumberId(yearBuilt, initialVessel!.yearBuilt),
          shipyard: shipyard.trim() || initialVessel!.shipyard,
          hullMaterial: hullMaterial || initialVessel!.hullMaterial,
          ownerName: ownerName.trim() || initialVessel!.ownerName,
          ownerPhone: ownerPhone.trim() || initialVessel!.ownerPhone,
          ownerEmail: ownerEmail.trim() || initialVessel!.ownerEmail,
          ownerAddress: ownerAddress.trim() || initialVessel!.ownerAddress,
          gt: parseNumberId(gt, initialVessel!.gt),
          nt: parseNumberId(nt, initialVessel!.nt),
          lengthM: parseNumberId(lengthM, initialVessel!.lengthM),
          widthM: parseNumberId(widthM, initialVessel!.widthM),
          depthM: parseNumberId(depthM, initialVessel!.depthM),
          maxDraftM: parseNumberId(maxDraftM, initialVessel!.maxDraftM),
          holdCapacityKg: parseNumberId(holdCapacity, initialVessel!.holdCapacityKg),
          fuelCapacityL: parseNumberId(fuelCapacity, initialVessel!.fuelCapacityL),
          iceCapacityKg: parseNumberId(iceCapacity, initialVessel!.iceCapacityKg),
          maxCrew: parseNumberId(maxCrew, initialVessel!.maxCrew),
          engineModel: engineModel.trim() || initialVessel!.engineModel,
          engineBrand:
            engineModel.trim().split(" ")[0] || initialVessel!.engineBrand,
          enginePowerPk: parseNumberId(enginePower, initialVessel!.enginePowerPk),
          engineCount: parseNumberId(engineCount, initialVessel!.engineCount),
          fuelType,
          cruiseSpeedKn: parseNumberId(cruiseSpeed, initialVessel!.cruiseSpeedKn),
          maxSpeedKn: parseNumberId(maxSpeed, initialVessel!.maxSpeedKn),
          equipment: { vhf, gps, echoSounder, radarAis },
          documents: mappedDocs,
          docExpiringSoon: expiringSoon,
          docBadge: allUploaded ? "Dokumen lengkap" : "Dokumen belum lengkap",
          docShortBadge: allUploaded ? "Lengkap" : "Belum lengkap",
          tracker: {
            ...initialVessel!.tracker,
            deviceId: trackerId.trim() || initialVessel!.tracker.deviceId,
            installedDate: trackerDate.trim() || initialVessel!.tracker.installedDate,
            status: resolvedTrackerStatus,
          },
          updatedMeta: "18 Des 2026 · Admin Sari",
        }
      : {
          id: trimmedReg,
          name: trimmedName,
          photoUrl: photoPreviewUrl || undefined,
          vesselType,
          gearType,
          flag,
          homePort,
          pier,
          yearBuilt: parseNumberId(yearBuilt, 2020),
          shipyard: shipyard.trim() || "-",
          hullMaterial: hullMaterial || "Fiberglass",
          ownerName: ownerName.trim() || "CV Samudra Bahari",
          ownerPhone: ownerPhone.trim() || "-",
          ownerEmail: ownerEmail.trim() || "-",
          ownerAddress: ownerAddress.trim() || "-",
          tandaSelar: tandaSelar.trim() || "-",
          callSign: callSign.trim() || "-",
          mmsi: mmsi.trim() || "-",
          imo: imo.trim(),
          gt: parseNumberId(gt, 17),
          nt: parseNumberId(nt, 6),
          lengthM: parseNumberId(lengthM, 15),
          widthM: parseNumberId(widthM, 3.9),
          depthM: parseNumberId(depthM, 1.7),
          maxDraftM: parseNumberId(maxDraftM, 1.2),
          holdCapacityKg: parseNumberId(holdCapacity, 6500),
          fuelCapacityL: parseNumberId(fuelCapacity, 1200),
          iceCapacityKg: parseNumberId(iceCapacity, 1500),
          maxCrew: parseNumberId(maxCrew, 8),
          engineBrand: engineModel.trim().split(" ")[0] || "Yanmar",
          engineModel: engineModel.trim() || "Yanmar 4TNV98",
          enginePowerPk: parseNumberId(enginePower, 130),
          engineCount: parseNumberId(engineCount, 1),
          fuelType,
          cruiseSpeedKn: parseNumberId(cruiseSpeed, 6.5),
          maxSpeedKn: parseNumberId(maxSpeed, 9),
          equipment: { vhf, gps, echoSounder, radarAis },
          skipperName: "Belum ditugaskan",
          skipperInitials: "BD",
          skipperCode: "-",
          crewInitials: [],
          crewSummary: "Belum ada awak terdaftar",
          status: "Di pelabuhan",
          docBadge: allUploaded ? "Dokumen lengkap" : "Dokumen belum lengkap",
          docShortBadge: allUploaded ? "Lengkap" : "Belum lengkap",
          docExpiringSoon: expiringSoon,
          lastPosition: {
            locationLabel: `Pelabuhan ${homePort} · ${pier}`,
            coords: "7°43'S 109°01'E",
            speedKn: 0,
            updatedLabel: "Baru ditambahkan",
          },
          tracker: {
            deviceId: trackerId.trim() || "-",
            batteryPct: resolvedTrackerStatus === "Aktif" ? 100 : 0,
            lastSignal: resolvedTrackerStatus === "Aktif" ? "Baru terhubung" : "-",
            installedDate: trackerDate.trim() || "-",
            status: resolvedTrackerStatus,
          },
          createdMeta: "18 Des 2026 · Admin Sari",
          updatedMeta: "18 Des 2026 · Admin Sari",
          documents: mappedDocs,
          voyages: [],
        };

    upsertVesselRecord(nextVessel);
    showToast(
      isEdit
        ? `Perubahan data ${trimmedName} berhasil disimpan.`
        : `Kapal ${trimmedName} (${trimmedReg}) berhasil ditambahkan.`
    );
    setTimeout(() => {
      router.push(`/data-kapal/${encodeURIComponent(nextVessel.id)}`);
    }, 550);
  }

  const inputCls =
    "w-full h-[36px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF]";
  const labelCls = "block text-[11px] font-semibold text-[#334155] mb-1";

  return (
    <AdminShell
      title="Data Kapal"
      activeHref="/data-kapal"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={isEdit ? `/data-kapal/${initialVessel!.id}` : "/data-kapal"}
              title="Kembali"
              className="w-8 h-8 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#334155] flex items-center justify-center transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="w-4 h-4"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <p className="text-[11px] text-[#94A3B8] font-medium">
                {isEdit
                  ? `Data Kapal / ${initialVessel!.name} / Edit`
                  : "Data Kapal / Tambah Kapal"}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {isEdit ? "Edit Kapal" : "Tambah Kapal Baru"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                  {isEdit ? "Tersimpan" : "Draf"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={isEdit ? `/data-kapal/${initialVessel!.id}` : "/data-kapal"}
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Batal
            </Link>
            {isEdit ? (
              <Link
                href={`/data-kapal/${initialVessel!.id}`}
                className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5"
              >
                <span>Lihat Detail</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => showToast(`Draf kapal ${name} disimpan.`)}
                className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
              >
                Simpan Draf
              </button>
            )}
            <button
              type="submit"
              className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
            >
              {isEdit ? "Simpan Perubahan ✓" : "Simpan Kapal ✓"}
            </button>
          </div>
        </div>

        {/* 2-Column Body */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.8fr)_320px] gap-4 items-start">
          {/* LEFT: 7 NUMBERED SECTIONS */}
          <div className="space-y-4">
            {/* 1. Foto dan Identitas */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Foto dan Identitas
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Identitas resmi kapal sesuai dokumen pendaftaran
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[name, regNumber, tandaSelar, callSign, mmsi, imo].filter(
                    Boolean
                  ).length}{" "}
                  dari 6 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[195px_minmax(0,1fr)] gap-4 items-start">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPhoto(true);
                  }}
                  onDragLeave={() => setIsDraggingPhoto(false)}
                  onDrop={handlePhotoDrop}
                  className={`rounded-[12px] border border-dashed p-2.5 transition-colors flex flex-col items-center justify-center min-h-[146px] ${
                    isDraggingPhoto
                      ? "border-[#1463FF] bg-[#E8F1FF]"
                      : photoPreviewUrl
                        ? "border-[#93C5FD] bg-[#F8FBFF]"
                        : "border-[#93C5FD] bg-[#F5F9FF] hover:bg-[#EDF5FF]"
                  }`}
                >
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoInputChange}
                    aria-label="Unggah foto kapal"
                    className="hidden"
                  />

                  {photoPreviewUrl ? (
                    <div className="w-full space-y-2">
                      <div className="relative w-full h-[94px] rounded-[8px] overflow-hidden bg-white border border-[#DCE8FF]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoPreviewUrl}
                          alt={name || "Foto kapal diunggah"}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#0F172A]/75 text-white text-[9.5px] font-semibold">
                          Terunggah
                        </span>
                      </div>
                      {photoFileName && (
                        <p
                          title={photoFileName}
                          className="text-[10px] text-[#475569] font-medium truncate text-center px-1"
                        >
                          {photoFileName}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          className="h-[26px] rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Ganti Foto
                        </button>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="h-[26px] rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#64748B] text-[10.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="w-full flex flex-col items-center justify-center text-center cursor-pointer py-1"
                    >
                      <div className="w-[120px] opacity-85">
                        <ShipIllustration />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#1463FF] mt-2">
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        <span>Unggah foto kapal</span>
                      </span>
                      <p className="text-[9.5px] text-[#94A3B8] mt-0.5 leading-snug">
                        Klik atau seret gambar · JPG, PNG, WebP
                      </p>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Nama kapal *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>No. Registrasi *</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                        readOnly={isEdit}
                        className={`${inputCls} ${
                          isEdit ? "bg-[#F8FAFC] text-[#64748B] pr-16" : ""
                        }`}
                        required
                      />
                      {isEdit && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#94A3B8]">
                          Terkunci
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Tanda Selar</label>
                    <input
                      type="text"
                      value={tandaSelar}
                      onChange={(e) => setTandaSelar(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Call Sign</label>
                    <input
                      type="text"
                      value={callSign}
                      onChange={(e) => setCallSign(e.target.value)}
                      placeholder="Contoh: YDB4521"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>MMSI</label>
                    <input
                      type="text"
                      value={mmsi}
                      onChange={(e) => setMmsi(e.target.value)}
                      placeholder="9 digit"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>IMO (opsional)</label>
                    <input
                      type="text"
                      value={imo}
                      onChange={(e) => setImo(e.target.value)}
                      placeholder="Kapal < 100 GT kosongkan"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Klasifikasi dan Pangkalan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Klasifikasi dan Pangkalan
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Jenis kapal, alat tangkap, dan lokasi sandar
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[
                    vesselType,
                    gearType,
                    flag,
                    homePort,
                    pier,
                    yearBuilt,
                    shipyard,
                    hullMaterial,
                  ].filter(Boolean).length}{" "}
                  dari 8 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Jenis kapal *</label>
                  <select
                    value={vesselType}
                    onChange={(e) => setVesselType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Penangkap ikan">Penangkap ikan</option>
                    <option value="Pengangkut ikan">Pengangkut ikan</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Alat tangkap *</label>
                  <select
                    value={gearType}
                    onChange={(e) => setGearType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Pancing ulur">Pancing ulur</option>
                    <option value="Jaring insang">Jaring insang</option>
                    <option value="Rawai tuna">Rawai tuna</option>
                    <option value="Purse seine mini">Purse seine mini</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Bendera</label>
                  <select
                    value={flag}
                    onChange={(e) => setFlag(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Indonesia">Indonesia</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Pelabuhan pangkalan</label>
                  <select
                    value={homePort}
                    onChange={(e) => setHomePort(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Cilacap">Cilacap</option>
                    <option value="Pekalongan">Pekalongan</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Dermaga</label>
                  <select
                    value={pier}
                    onChange={(e) => setPier(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Dermaga 1">Dermaga 1</option>
                    <option value="Dermaga 2">Dermaga 2</option>
                    <option value="Dermaga 3">Dermaga 3</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Tahun dibuat</label>
                  <input
                    type="text"
                    value={yearBuilt}
                    onChange={(e) => setYearBuilt(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Galangan</label>
                  <input
                    type="text"
                    value={shipyard}
                    onChange={(e) => setShipyard(e.target.value)}
                    placeholder="Nama galangan"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Bahan lambung</label>
                  <select
                    value={hullMaterial}
                    onChange={(e) => setHullMaterial(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Pilih bahan</option>
                    <option value="Fiberglass">Fiberglass</option>
                    <option value="Kayu laminasi">Kayu laminasi</option>
                    <option value="Baja ringan">Baja ringan</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 3. Dimensi dan Kapasitas */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Dimensi dan Kapasitas
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Ukuran berdasarkan surat ukur kapal
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[
                    gt,
                    nt,
                    lengthM,
                    widthM,
                    depthM,
                    maxDraftM,
                    holdCapacity,
                    fuelCapacity,
                    iceCapacity,
                    maxCrew,
                  ].filter(Boolean).length}{" "}
                  dari 10 terisi
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Gross Tonnage (GT) *", val: gt, set: setGt, unit: "GT" },
                  { label: "Net Tonnage (NT)", val: nt, set: setNt, unit: "NT" },
                  { label: "Panjang (LOA) *", val: lengthM, set: setLengthM, unit: "m" },
                  { label: "Lebar *", val: widthM, set: setWidthM, unit: "m" },
                  { label: "Dalam", val: depthM, set: setDepthM, unit: "m" },
                  { label: "Sarat maks", val: maxDraftM, set: setMaxDraftM, unit: "m" },
                  {
                    label: "Kapasitas palka",
                    val: holdCapacity,
                    set: setHoldCapacity,
                    unit: "kg",
                  },
                  {
                    label: "Kapasitas BBM",
                    val: fuelCapacity,
                    set: setFuelCapacity,
                    unit: "L",
                  },
                  {
                    label: "Kapasitas es",
                    val: iceCapacity,
                    set: setIceCapacity,
                    unit: "kg",
                  },
                  { label: "Awak maks *", val: maxCrew, set: setMaxCrew, unit: "orang" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className={labelCls}>{f.label}</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={f.val}
                        onChange={(e) => f.set(e.target.value)}
                        placeholder="0"
                        className={`${inputCls} pr-11 tabular-nums`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                        {f.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Permesinan dan Peralatan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    4
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Permesinan dan Peralatan
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Mesin utama dan alat navigasi di kapal
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[
                    engineModel,
                    enginePower,
                    engineCount,
                    fuelType,
                    cruiseSpeed,
                    maxSpeed,
                  ].filter(Boolean).length}{" "}
                  dari 6 terisi
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Merk mesin</label>
                  <input
                    type="text"
                    value={engineModel}
                    onChange={(e) => setEngineModel(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Daya mesin *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={enginePower}
                      onChange={(e) => setEnginePower(e.target.value)}
                      className={`${inputCls} pr-9 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      PK
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Jumlah mesin</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={engineCount}
                      onChange={(e) => setEngineCount(e.target.value)}
                      className={`${inputCls} pr-10 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      unit
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Bahan bakar</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Solar">Solar</option>
                    <option value="Pertalite">Pertalite</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Kecepatan jelajah</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={cruiseSpeed}
                      onChange={(e) => setCruiseSpeed(e.target.value)}
                      placeholder="0"
                      className={`${inputCls} pr-11 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      knot
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Kecepatan maks</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={maxSpeed}
                      onChange={(e) => setMaxSpeed(e.target.value)}
                      placeholder="0"
                      className={`${inputCls} pr-11 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      knot
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[11px] font-semibold text-[#334155] mb-2">
                  Peralatan di kapal
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Radio VHF", active: vhf, toggle: () => setVhf((v) => !v) },
                    { label: "GPS", active: gps, toggle: () => setGps((v) => !v) },
                    {
                      label: "Echo sounder",
                      active: echoSounder,
                      toggle: () => setEchoSounder((v) => !v),
                    },
                    {
                      label: "Radar / AIS",
                      active: radarAis,
                      toggle: () => setRadarAis((v) => !v),
                    },
                  ].map((eq) => (
                    <button
                      key={eq.label}
                      type="button"
                      onClick={eq.toggle}
                      className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          eq.active
                            ? "bg-[#1463FF] justify-end"
                            : "bg-[#CBD5E1] justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
                      </span>
                      <span className="text-[12px] font-medium text-[#334155]">
                        {eq.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. Kepemilikan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    5
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Kepemilikan
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Pemilik kapal sesuai surat kepemilikan
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[ownerName, ownerPhone, ownerEmail].filter(Boolean).length}{" "}
                  dari 3 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Nama pemilik *</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Nama lengkap atau badan usaha"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Telepon *</label>
                  <input
                    type="text"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="08xx-xxxx-xxxx"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Alamat</label>
                <input
                  type="text"
                  value={ownerAddress}
                  onChange={(e) => setOwnerAddress(e.target.value)}
                  placeholder="Alamat lengkap pemilik"
                  className={inputCls}
                />
              </div>
            </section>

            {/* 6. Dokumen dan Izin */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    6
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Dokumen dan Izin
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Unggah dokumen. Masa berlaku dipantau otomatis 60 hari
                      sebelum habis.
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {uploadedDocsCount} dari {docs.length} terunggah
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      <th className="py-2 pr-3">DOKUMEN</th>
                      <th className="py-2 px-2">NOMOR</th>
                      <th className="py-2 px-2">BERLAKU S/D</th>
                      <th className="py-2 px-2">FILE</th>
                      <th className="py-2 pl-2 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {docs.map((doc) => (
                      <tr key={doc.id}>
                        <td className="py-2.5 pr-3 font-bold text-[#0F172A] whitespace-nowrap">
                          {doc.name}
                        </td>
                        <td className="py-2.5 px-2 min-w-[140px]">
                          <input
                            type="text"
                            value={doc.number}
                            onChange={(e) =>
                              updateDoc(doc.id, { number: e.target.value })
                            }
                            placeholder={doc.placeholder}
                            className="w-full h-[32px] px-2.5 rounded-[8px] border border-[#E2E8F0] text-[11.5px] text-[#0F172A]"
                          />
                        </td>
                        <td className="py-2.5 px-2 min-w-[130px]">
                          <input
                            type="date"
                            value={doc.validUntil}
                            onChange={(e) =>
                              updateDoc(doc.id, { validUntil: e.target.value })
                            }
                            className="w-full h-[32px] px-2.5 rounded-[8px] border border-[#E2E8F0] text-[11.5px] text-[#0F172A]"
                          />
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              updateDoc(doc.id, { uploaded: !doc.uploaded })
                            }
                            className={`h-[30px] px-3 rounded-[8px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                              doc.uploaded
                                ? "bg-[#EEF4FF] border-[#C7DCFF] text-[#1463FF]"
                                : "bg-white border-[#DCE4F0] text-[#1D4ED8] hover:bg-[#F8FAFC]"
                            }`}
                          >
                            {doc.uploaded ? "✓ Terunggah" : "Unggah"}
                          </button>
                        </td>
                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              !doc.uploaded
                                ? "bg-[#F1F5F9] text-[#64748B]"
                                : doc.expiringSoon
                                  ? "bg-[#F1F5F9] text-[#334155]"
                                  : "bg-[#EEF4FF] text-[#1463FF]"
                            }`}
                          >
                            {!doc.uploaded
                              ? "Belum diunggah"
                              : doc.expiringSoon
                                ? "Segera habis"
                                : "Lengkap"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 7. Perangkat Pelacak */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    7
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Perangkat Pelacak
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Transmitter yang dipasang di kapal untuk mengirim posisi
                      ke mercusuar apung
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {[
                    trackerId,
                    trackerDate,
                    trackerStatus !== "Belum dipasang" ? trackerStatus : "",
                  ].filter(Boolean).length}{" "}
                  dari 3 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>ID perangkat</label>
                  <input
                    type="text"
                    value={trackerId}
                    onChange={(e) => setTrackerId(e.target.value)}
                    placeholder="Contoh: TRK-CT-0298"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tanggal pemasangan</label>
                  <input
                    type="text"
                    value={trackerDate}
                    onChange={(e) => setTrackerDate(e.target.value)}
                    placeholder="Pilih tanggal"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select
                    value={trackerStatus}
                    onChange={(e) => setTrackerStatus(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Belum dipasang">Belum dipasang</option>
                    <option value="Aktif">Aktif</option>
                    <option value="Gangguan">Gangguan</option>
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: LIVE PREVIEW + COMPLETENESS + MODE CARD */}
          <div className="space-y-4 xl:sticky xl:top-4">
            {/* Pratinjau Kartu Kapal */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Pratinjau Kartu Kapal
              </h2>

              <div className="rounded-[12px] border border-[#E5EAF2] p-3 space-y-2.5 bg-[#FAFBFD]">
                <div className="relative rounded-[10px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[112px] flex items-center justify-center">
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-white/95 text-[#1463FF] text-[10px] font-semibold shadow-xs">
                    {isEdit ? initialVessel!.status : "Di pelabuhan"}
                  </span>
                  <span
                    className={`absolute top-2 right-2.5 z-10 text-[10px] font-bold tabular-nums ${
                      photoPreviewUrl
                        ? "px-2 py-0.5 rounded-full bg-white/90 text-[#334155] shadow-xs"
                        : "text-[#475569]"
                    }`}
                  >
                    {regNumber || "GT-00-0000"}
                  </span>
                  {photoPreviewUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoPreviewUrl}
                        alt={name || "Pratinjau foto kapal"}
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/20 via-transparent to-[#0F172A]/10 pointer-events-none"
                      />
                    </>
                  ) : (
                    <div className="w-[150px] translate-y-1">
                      <ShipIllustration />
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#0F172A] leading-tight">
                    {name || "Nama Kapal"}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Kapal {vesselType.toLowerCase()} · {gearType}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[#E5EAF2]">
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Gross Tonnage</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {gt || "0"} GT
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Panjang</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {lengthM || "0"} m
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Lebar</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {widthM || "0"} m
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Mesin</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {enginePower || "0"} PK
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[9px] bg-[#EEF4FF] border border-[#D8E7FF] px-3 py-2 text-[11px] font-semibold text-[#1D4ED8]">
                Kartu ini tampil di daftar Data Kapal
              </div>
            </section>

            {/* Kelengkapan Data */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Kelengkapan Data
                </h2>
                <span className="text-[11px] font-bold text-[#1463FF] tabular-nums">
                  {completedSections} dari 7 bagian
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1463FF] transition-all duration-300"
                  style={{ width: `${(completedSections / 7) * 100}%` }}
                />
              </div>

              <ul className="space-y-2 text-[11.5px]">
                {sectionChecks.map((s) => (
                  <li key={s.label} className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold shrink-0 ${
                        s.done
                          ? "bg-[#1463FF] text-white"
                          : "border border-[#CBD5E1] text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span
                      className={
                        s.done ? "text-[#334155] font-medium" : "text-[#94A3B8]"
                      }
                    >
                      {s.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Conditional Bottom Card: Create vs Edit */}
            {!isEdit ? (
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Setelah Disimpan
                </h2>
                <div className="space-y-2.5 text-[11.5px]">
                  {[
                    {
                      num: "1",
                      title: "Kapal muncul di Data Kapal",
                      sub: "Dapat dipilih saat membuat jadwal",
                    },
                    {
                      num: "2",
                      title: "Dokumen dipantau otomatis",
                      sub: "Peringatan 60 hari sebelum habis",
                    },
                    {
                      num: "3",
                      title: "Perangkat pelacak terhubung",
                      sub: "Posisi tampil di Live Maps dan Radar",
                    },
                  ].map((item) => (
                    <div key={item.num} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {item.num}
                      </span>
                      <div>
                        <p className="font-bold text-[#0F172A] leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {item.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <>
                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Informasi Kapal
                  </h2>
                  <div className="space-y-1.5 text-[11.5px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Dibuat</span>
                      <span className="font-bold text-[#0F172A]">
                        {initialVessel!.createdMeta}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Terakhir diubah</span>
                      <span className="font-bold text-[#0F172A]">
                        {initialVessel!.updatedMeta}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Status kapal</span>
                      <span className="font-bold text-[#1463FF]">
                        {deactivated ? "Nonaktif" : "Aktif"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Perangkat pelacak</span>
                      <span className="font-bold text-[#1463FF]">
                        {trackerStatus === "Aktif"
                          ? "Terhubung"
                          : trackerStatus}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Nonaktifkan Kapal
                  </h2>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    Kapal nonaktif tidak bisa dipilih saat membuat jadwal.
                    Riwayat pelayaran dan data kapal tetap tersimpan.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeactivated((prev) => !prev);
                      showToast(
                        deactivated
                          ? `${name} diaktifkan kembali.`
                          : `${name} dinonaktifkan dari jadwal baru.`
                      );
                    }}
                    className="w-full h-[34px] rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#334155] text-[12px] font-semibold transition-colors cursor-pointer"
                  >
                    {deactivated ? "Aktifkan Kembali Kapal" : "Nonaktifkan Kapal"}
                  </button>
                </section>
              </>
            )}
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
