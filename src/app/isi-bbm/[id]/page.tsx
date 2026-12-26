"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  FUEL_PRICE_LIMIT,
  approveFuelRecord,
  downloadFuelCsv,
  findFuelRecordById,
  formatFuelJt,
  formatFuelL,
  formatFuelRp,
  getFuelDetailMeta,
  getFuelServerSnapshot,
  getFuelSnapshot,
  rejectFuelRecord,
  requestFuelClarification,
  resubmitFuelRecord,
  subscribeFuelStore,
  type FuelRecord,
} from "@/components/fuel-data";
import { FuelToast } from "@/components/fuel-ui";
import { findVesselIdByName } from "@/components/vessel-data";

type PreviewKind = "nota" | "meter" | "photo" | null;
type DetailThemeKind = "pending" | "approved" | "rejected" | "clarify";

interface ThemeTokens {
  breadcrumbStatus: string;
  backHref: string;
  backLabel: string;
  badgeText: string;
  badgeClass: string;
  primaryHeaderLabel: string;
  primaryHeaderClass: string;
  kpiTaskColor: string;
  kpiTaskBar: string;
  kpiZoneColor: string;
  kpiVolumeSubColor: string;
  kpiCostColor: string;
  reasonBoxBg: string;
  reasonBoxBorder: string;
  reasonBoxLabel: string;
  mapAccent: string;
  mapRingBorder: string;
  mapBg: string;
  meterHeaderBg: string;
  meterHeaderBorder: string;
  meterValueBg: string;
  meterValueText: string;
  meterSubText: string;
  meterHeaderTitle: string;
  mainActionLabel: string;
  mainActionClass: string;
}

function getThemeKind(status: FuelRecord["status"]): DetailThemeKind {
  if (status === "Ditolak") return "rejected";
  if (status === "Antre cair" || status === "Sudah cair") return "approved";
  if (status === "Perlu klarifikasi") return "clarify";
  return "pending";
}

function getThemeTokens(kind: DetailThemeKind): ThemeTokens {
  switch (kind) {
    case "rejected":
      return {
        breadcrumbStatus: "Ditolak",
        backHref: "/isi-bbm?tab=klarifikasi",
        backLabel: "Kembali ke Klarifikasi & Ditolak",
        badgeText: "Ditolak",
        badgeClass: "bg-[#FEF2F2] border-[#FECACA] text-[#BE123C]",
        primaryHeaderLabel: "Minta Revisi",
        primaryHeaderClass: "bg-[#E11D48] hover:bg-[#BE123C] text-white",
        kpiTaskColor: "text-[#0F172A]",
        kpiTaskBar: "bg-[#E11D48]",
        kpiZoneColor: "text-[#BE123C]",
        kpiVolumeSubColor: "text-[#BE123C]",
        kpiCostColor: "text-[#0F172A]",
        reasonBoxBg: "bg-[#FFF1F2]",
        reasonBoxBorder: "border-[#FDA4AF]",
        reasonBoxLabel: "text-[#BE123C]",
        mapAccent: "#FB7185",
        mapRingBorder: "border-[#FB7185]/60",
        mapBg: "bg-[#0F172A]",
        meterHeaderBg: "bg-[#9F1239]",
        meterHeaderBorder: "border-[#881337]",
        meterValueBg: "bg-[#FFF1F2]",
        meterValueText: "text-[#9F1239]",
        meterSubText: "text-[#FECDD3]",
        meterHeaderTitle: "ANGKA FLOWMETER TIDAK COCOK",
        mainActionLabel: "Kirim Pemberitahuan Tolak",
        mainActionClass: "bg-[#E11D48] hover:bg-[#BE123C] text-white",
      };
    case "approved":
      return {
        breadcrumbStatus: "Disetujui",
        backHref: "/isi-bbm?tab=disetujui",
        backLabel: "Kembali ke Disetujui",
        badgeText: "Disetujui",
        badgeClass: "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]",
        primaryHeaderLabel: "Unduh Slip",
        primaryHeaderClass: "bg-[#059669] hover:bg-[#047857] text-white",
        kpiTaskColor: "text-[#0F172A]",
        kpiTaskBar: "bg-[#059669]",
        kpiZoneColor: "text-[#059669]",
        kpiVolumeSubColor: "text-[#059669]",
        kpiCostColor: "text-[#0F172A]",
        reasonBoxBg: "bg-[#ECFDF5]",
        reasonBoxBorder: "border-[#6EE7B7]",
        reasonBoxLabel: "text-[#047857]",
        mapAccent: "#34D399",
        mapRingBorder: "border-[#34D399]/60",
        mapBg: "bg-[#062E2B]",
        meterHeaderBg: "bg-[#047857]",
        meterHeaderBorder: "border-[#065F46]",
        meterValueBg: "bg-[#ECFDF5]",
        meterValueText: "text-[#065F46]",
        meterSubText: "text-[#A7F3D0]",
        meterHeaderTitle: "FLOWMETER TERVERIFIKASI",
        mainActionLabel: "Lacak Status Reimburse",
        mainActionClass: "bg-[#059669] hover:bg-[#047857] text-white",
      };
    case "clarify":
      return {
        breadcrumbStatus: "Klarifikasi Ulang",
        backHref: "/isi-bbm?tab=klarifikasi",
        backLabel: "Kembali ke Klarifikasi & Ditolak",
        badgeText: "Klarifikasi Ulang",
        badgeClass: "bg-[#EFF6FF] border-[#BFDBFE] text-[#0369A1]",
        primaryHeaderLabel: "Kirim Pengingat",
        primaryHeaderClass: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
        kpiTaskColor: "text-[#0F172A]",
        kpiTaskBar: "bg-[#0284C7]",
        kpiZoneColor: "text-[#0284C7]",
        kpiVolumeSubColor: "text-[#0284C7]",
        kpiCostColor: "text-[#0F172A]",
        reasonBoxBg: "bg-[#F0F9FF]",
        reasonBoxBorder: "border-[#7DD3FC]",
        reasonBoxLabel: "text-[#0369A1]",
        mapAccent: "#38BDF8",
        mapRingBorder: "border-[#38BDF8]/60",
        mapBg: "bg-[#0B2340]",
        meterHeaderBg: "bg-[#334155]",
        meterHeaderBorder: "border-[#1E293B]",
        meterValueBg: "bg-[#475569]",
        meterValueText: "text-white",
        meterSubText: "text-[#CBD5E1]",
        meterHeaderTitle: "FOTO FLOWMETER TIDAK ADA",
        mainActionLabel: "Minta Bukti Tambahan",
        mainActionClass: "bg-[#0284C7] hover:bg-[#0369A1] text-white",
      };
    default:
      return {
        breadcrumbStatus: "Menunggu Verifikasi",
        backHref: "/isi-bbm?tab=menunggu",
        backLabel: "Kembali ke Menunggu Verifikasi",
        badgeText: "Menunggu Verifikasi",
        badgeClass: "bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]",
        primaryHeaderLabel: "Setujui Klaim",
        primaryHeaderClass: "bg-[#1668E3] hover:bg-[#1356BF] text-white",
        kpiTaskColor: "text-[#1668E3]",
        kpiTaskBar: "bg-[#1668E3]",
        kpiZoneColor: "text-[#16A34A]",
        kpiVolumeSubColor: "text-[#64748B]",
        kpiCostColor: "text-[#1668E3]",
        reasonBoxBg: "bg-[#EFF6FF]",
        reasonBoxBorder: "border-[#BFDBFE]",
        reasonBoxLabel: "text-[#1668E3]",
        mapAccent: "#60A5FA",
        mapRingBorder: "border-[#60A5FA]/50",
        mapBg: "bg-[#0B2D6B]",
        meterHeaderBg: "bg-[#0B2D6B]",
        meterHeaderBorder: "border-[#1E3A8A]",
        meterValueBg: "bg-[#E8F1FF]",
        meterValueText: "text-[#0B2D6B]",
        meterSubText: "text-[#BFDBFE]",
        meterHeaderTitle: "FOTO DIGITAL FLOWMETER (JPG)",
        mainActionLabel: "Setujui & Ajukan Reimburse",
        mainActionClass: "bg-[#1668E3] hover:bg-[#1356BF] text-white",
      };
  }
}

function IsiBbmDetailInner({ record }: { record: FuelRecord }) {
  const router = useRouter();
  const meta = useMemo(() => getFuelDetailMeta(record), [record]);
  const kind = getThemeKind(record.status);
  const theme = getThemeTokens(kind);

  const [note, setNote] = useState(record.reviewerNote ?? "");
  const [preview, setPreview] = useState<PreviewKind>(null);
  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const totalRp = record.volumeL * record.pricePerL;
  const meterRaw = record.flowmeterL ?? record.volumeL;
  const meterDiffL = record.hasMeter ? meterRaw - record.volumeL : 0;
  const meterVal = meterRaw.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const volVal = record.volumeL.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const diffPctNum =
    record.volumeL > 0 && record.hasMeter && record.flowmeterL !== undefined
      ? ((record.flowmeterL - record.volumeL) / record.volumeL) * 100
      : 0;
  const diffPctLabel = `${diffPctNum < 0 ? "-" : ""}${Math.abs(diffPctNum).toFixed(1).replace(".", ",")}%`;
  const priceDeltaPerL = record.pricePerL - FUEL_PRICE_LIMIT;
  const priceDeltaTotal = priceDeltaPerL * record.volumeL;

  const vesselHref = `/data-kapal/${encodeURIComponent(
    findVesselIdByName(record.vesselName)
  )}`;

  const handleExportEvidence = () => {
    downloadFuelCsv(
      `bukti-bbm-${record.id}.csv`,
      ["Field", "Nilai"],
      [
        ["ID Pengajuan", record.id],
        ["ID Kapal / Call Sign", `${record.vesselCode} / ${meta.callSign}`],
        ["Kapal", meta.vesselSpec],
        ["Nahkoda", `${record.skipperName} (${meta.skipperId})`],
        ["SPBN / Dermaga", meta.dockLabel],
        ["Koordinat (DMS)", meta.coordsDms],
        ["Koordinat (Desimal)", meta.coordsDecimal],
        ["Volume Nota (L)", record.volumeL],
        ["Volume Flowmeter (L)", record.hasMeter ? meterRaw : "Tidak diunggah"],
        ["Harga/L (Rp)", record.pricePerL],
        ["Total Klaim (Rp)", totalRp],
        ["Status", record.status],
      ]
    );
    triggerToast(`Berkas metadata bukti bukti-bbm-${record.id}.csv diunduh.`);
  };

  const handleApprove = () => {
    approveFuelRecord(record.id, note);
    triggerToast(
      `Klaim ${record.id} (${record.vesselName}) disetujui & diajukan ke reimburse.`
    );
  };

  const handleClarify = () => {
    requestFuelClarification(record.id, note);
    triggerToast(
      `Permintaan klarifikasi foto/bukti dikirim ke Nahkoda ${record.skipperName}.`
    );
  };

  const handleReject = () => {
    rejectFuelRecord(record.id, note);
    triggerToast(`Pengajuan ${record.id} (${record.vesselName}) ditolak.`);
  };

  const handleHeaderPrimary = () => {
    if (kind === "rejected") {
      resubmitFuelRecord(record.id);
      triggerToast(
        `Permintaan revisi ${record.id} dikirim; berkas kembali ke Menunggu Verifikasi.`
      );
      return;
    }
    if (kind === "approved") {
      downloadFuelCsv(
        `slip-reimburse-${record.id}.csv`,
        ["Field", "Nilai"],
        [
          ["ID Pengajuan", record.id],
          ["Batch Transfer", record.batchCode ?? meta.disburseBatch],
          ["Kapal", record.vesselName],
          ["Nahkoda", record.skipperName],
          ["Volume (L)", record.volumeL],
          ["Total Cair (Rp)", totalRp],
          ["Status", record.status],
          ["Estimasi", record.disburseEstimate],
        ]
      );
      triggerToast(`Slip persetujuan reimburse ${record.id} diunduh.`);
      return;
    }
    if (kind === "clarify") {
      triggerToast(
        `Pengingat klarifikasi dikirim ke Nahkoda ${record.skipperName}.`
      );
      return;
    }
    handleApprove();
  };

  const handleMainAction = () => {
    if (kind === "rejected") {
      handleReject();
      return;
    }
    if (kind === "approved") {
      router.push("/isi-bbm?tab=disetujui");
      return;
    }
    if (kind === "clarify") {
      handleClarify();
      return;
    }
    handleApprove();
  };

  const notaIsManual = kind === "clarify" && !record.hasMeter;
  const notaIsMismatch = kind === "rejected";
  const notaBadgeText = notaIsMismatch
    ? "Selisih"
    : notaIsManual
    ? "Manual"
    : record.hasNota
    ? kind === "approved"
      ? "Valid"
      : "Sesuai"
    : "Kurang";
  const notaBadgeClass = notaIsMismatch
    ? "bg-[#FFE4E6] text-[#BE123C]"
    : notaIsManual
    ? "bg-[#E0F2FE] text-[#0369A1]"
    : record.hasNota
    ? "bg-[#DCFCE7] text-[#15803D]"
    : "bg-[#FEF3C7] text-[#B45309]";

  const meterBadgeText = !record.hasMeter
    ? "Kurang"
    : kind === "rejected"
    ? "Ditolak"
    : "Valid";
  const meterBadgeClass = !record.hasMeter || kind === "rejected"
    ? "bg-[#FFE4E6] text-[#BE123C]"
    : kind === "approved"
    ? "bg-[#DCFCE7] text-[#15803D]"
    : "bg-[#EFF6FF] text-[#1668E3]";

  const photoIsOk = record.hasPhoto || kind === "rejected" || kind === "approved";
  const photoBadgeText = photoIsOk ? "Valid" : "Cek Ulang";
  const photoBadgeClass = photoIsOk
    ? "bg-[#DCFCE7] text-[#15803D]"
    : "bg-[#FEF3C7] text-[#B45309]";

  const notePlaceholder =
    kind === "rejected"
      ? `Alasan penolakan: Selisih volume ${Math.round(meterDiffL)} L (${formatFuelRp(Math.abs(meterDiffL * record.pricePerL))}). Harap unggah ulang bukti resmi...`
      : kind === "approved"
      ? "Catatan persetujuan: Semua berkas lengkap & sah. Dana dicairkan ke rekening terdaftar..."
      : kind === "clarify"
      ? `Pesan klarifikasi untuk ${record.skipperName}: Mohon unggah surat keterangan SPBN / bukti bayar...`
      : `Tambahkan catatan verifikator atau alasan klarifikasi ulang / penolakan untuk Nahkoda ${record.skipperName}...`;

  return (
    <AdminShell
      title={`Isi BBM / ${theme.breadcrumbStatus} / Tinjau Detail Kapal`}
      activeHref="/isi-bbm"
    >
      <div className="space-y-4">
        {/* Top Detail Header Card */}
        <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <Link
              href={theme.backHref}
              className="w-9 h-9 rounded-[10px] border border-[#DCE5F2] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#0F172A] shrink-0 transition-colors"
              aria-label={theme.backLabel}
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[17px] sm:text-[18.5px] font-bold tracking-[-0.01em] text-[#0F172A]">
                  {record.vesselCode} · {record.vesselName}
                </h1>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${theme.badgeClass}`}
                >
                  {record.status === "Sudah cair" ? "Sudah Cair" : theme.badgeText}
                </span>
              </div>
              <p className="text-[12px] text-[#64748B] mt-0.5 truncate">
                ID Nahkoda: {meta.skipperId} ({record.skipperName}) · Pengisian:{" "}
                {meta.dockLabel} · {record.dateTime}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
            <button
              type="button"
              onClick={handleExportEvidence}
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors whitespace-nowrap"
            >
              Ekspor Bukti
            </button>
            <button
              type="button"
              onClick={handleHeaderPrimary}
              className={`h-[36px] px-4 rounded-[10px] text-[12.5px] font-semibold transition-colors whitespace-nowrap ${theme.primaryHeaderClass}`}
            >
              {theme.primaryHeaderLabel}
            </button>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Penyelesaian Tugas
            </div>
            <div className={`mt-1.5 text-[22px] font-bold leading-tight ${theme.kpiTaskColor}`}>
              {kind === "approved" ? 100 : record.taskPct}%
            </div>
            <div className="mt-2 h-[5px] rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className={`h-full rounded-full ${theme.kpiTaskBar}`}
                style={{ width: `${kind === "approved" ? 100 : record.taskPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-[#64748B]">
              {kind === "approved"
                ? `Selesai Diverifikasi · ${record.batchCode ?? meta.disburseBatch}`
                : kind === "rejected"
                ? `Tertahan di ${record.station.replace("SPBN ", "")} · ${meta.tripCode}`
                : record.incidentRef
                ? `Insiden ${record.incidentRef} · ${meta.tripCode}`
                : `${record.taskLabel} · ${meta.tripCode}`}
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Zona Capaian
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#0F172A] leading-tight">
              {record.zoneLabel}
            </div>
            <div className={`mt-2.5 text-[11px] font-semibold ${theme.kpiZoneColor}`}>
              {kind === "rejected"
                ? "Pengajuan ditolak · Revisi wajib"
                : kind === "approved"
                ? `Disetujui · Reimburse Tahap ${record.reimburseStage}/4`
                : kind === "clarify"
                ? "Menunggu konfirmasi nahkoda"
                : `Terverifikasi radar (${meta.zoneDistance.split(" ")[0]} km)`}
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Volume Pengisian BBM
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#0F172A] leading-tight">
              {volVal} L
            </div>
            <div className={`mt-2.5 text-[11px] font-semibold ${theme.kpiVolumeSubColor}`}>
              {meta.fuelTypeLabel}
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Nominal Biaya
            </div>
            <div className={`mt-1.5 text-[22px] font-bold leading-tight ${theme.kpiCostColor}`}>
              {formatFuelRp(totalRp)}
            </div>
            <div className="mt-2.5 text-[11px] text-[#64748B]">
              Tarif {formatFuelRp(record.pricePerL)} / liter
              {kind === "rejected"
                ? " · Melebihi toleransi"
                : kind === "approved"
                ? ` · ${record.disburseEstimate}`
                : priceDeltaPerL > 0
                ? ` · Selisih +${formatFuelRp(priceDeltaPerL)}/L`
                : ""}
            </div>
          </div>
        </div>

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
          {/* Left column */}
          <div className="space-y-4">
            {/* Section 1: Data Rinci Kapal & Titik Koordinat Pengisian */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h2 className="text-[15px] font-bold text-[#0F172A]">
                Data Rinci Kapal &amp; Titik Koordinat Pengisian
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5 mb-4">
                Informasi lengkap identitas armada, spesifikasi teknis, nahkoda penanggung jawab, capaian tugas, serta koordinat SPBN pelabuhan.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#F1F5F9]">
                    Identitas Kapal &amp; Nahkoda
                  </div>
                  <dl className="divide-y divide-[#F1F5F9] text-[12px]">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">ID Kapal / Call Sign</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {record.vesselCode} · {meta.callSign}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Nama &amp; Spesifikasi</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        <Link href={vesselHref} className="hover:text-[#1668E3] hover:underline">
                          {meta.vesselSpec}
                        </Link>
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">ID &amp; Nama Nahkoda</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.skipperId} · {record.skipperName}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Persentase Tugas / Trip</dt>
                      <dd
                        className={`font-bold text-right ${
                          kind === "rejected"
                            ? "text-[#BE123C]"
                            : kind === "approved"
                            ? "text-[#059669]"
                            : kind === "clarify"
                            ? "text-[#0284C7]"
                            : "text-[#16A34A]"
                        }`}
                      >
                        {kind === "approved" ? 100 : record.taskPct}% (
                        {kind === "approved" ? "Selesai" : record.taskLabel} ·{" "}
                        {meta.tripCode.replace("Trip ", "")})
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Zona Capaian</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.zoneArea}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Kapasitas Tangki / Sisa</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.tankSummary}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#F1F5F9]">
                    Pelabuhan &amp; Titik Koordinat
                  </div>
                  <dl className="divide-y divide-[#F1F5F9] text-[12px]">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Pelabuhan / SPBN</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.dockLabel}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Titik Koordinat (DMS)</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.coordsDms}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Titik Koordinat (Desimal)</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.coordsDecimal}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Volume Pengisian BBM</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {kind === "rejected" && record.hasMeter
                          ? `${volVal} L (Nota) vs ${meterVal} L (Meter)`
                          : kind === "clarify" && !record.hasMeter
                          ? `${volVal} Liter (Nota Manual)`
                          : `${volVal} Liter (Solar)`}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Nominal Biaya &amp; Tarif</dt>
                      <dd
                        className={`font-bold text-right ${
                          kind === "rejected"
                            ? "text-[#BE123C]"
                            : kind === "approved"
                            ? "text-[#059669]"
                            : "text-[#0284C7]"
                        }`}
                      >
                        {formatFuelRp(totalRp)}
                        {kind === "rejected" && meterDiffL !== 0
                          ? ` (Selisih -${formatFuelJt(Math.abs(meterDiffL * record.pricePerL))})`
                          : ` (@ ${formatFuelRp(record.pricePerL)}/L)`}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Alasan Utama</dt>
                      <dd className="font-bold text-[#0F172A] text-right flex items-center justify-end gap-1.5 flex-wrap">
                        <span>{record.reason}</span>
                        {record.scheduleRef && (
                          <Link
                            href={`/manage-pelayaran/${encodeURIComponent(record.scheduleRef)}`}
                            className="text-[#1668E3] hover:underline"
                          >
                            ({record.scheduleRef})
                          </Link>
                        )}
                        {record.incidentRef && (
                          <Link
                            href={`/sos-insiden/${encodeURIComponent(record.incidentRef)}`}
                            className="text-[#DC2626] hover:underline"
                          >
                            ({record.incidentRef})
                          </Link>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Section 2: Lampiran Bukti Pengisian (Detail Berkas) */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h2 className="text-[15px] font-bold text-[#0F172A]">
                Lampiran Bukti Pengisian (Detail Berkas)
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5 mb-4">
                Bentuk lampiran bukti yang diunggah oleh nahkoda beserta metadata berkas dan hasil pemeriksaan awal.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* Card 1: Nota Transaksi SPBN */}
                <div
                  className={`rounded-[12px] border bg-white p-3.5 flex flex-col ${
                    notaIsMismatch
                      ? "border-[#FDA4AF]"
                      : kind === "approved"
                      ? "border-[#A7F3D0]"
                      : notaIsManual
                      ? "border-[#BAE6FD]"
                      : "border-[#E5EAF2]"
                  }`}
                >
                  <div className="rounded-[10px] border border-[#E5EAF2] bg-[#F8FAFC] p-4 flex flex-col items-center justify-center min-h-[122px] text-center">
                    <div className="w-[40px] h-[48px] rounded-[6px] border border-[#CBD5E1] bg-white p-1.5 flex flex-col gap-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                      <div className="h-1 rounded bg-[#94A3B8] w-3/4" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-full" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-5/6" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-2/3" />
                      <div className="mt-auto h-1 rounded bg-[#BFDBFE] w-1/2 self-end" />
                    </div>
                    <div className="mt-2 text-[10px] font-bold tracking-wide text-[#0F172A]">
                      {notaIsManual
                        ? "NOTA TULIS TANGAN (JPG)"
                        : kind === "approved"
                        ? "NOTA RESMI SPBN (PDF)"
                        : notaIsMismatch
                        ? `NOTA ${record.station.toUpperCase()} (JPG)`
                        : "NOTA RESMI SPBN (PDF/JPG)"}
                    </div>
                    <div className="text-[9.5px] text-[#64748B] mt-0.5">
                      {meta.notaInvCode}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      1. Nota Transaksi SPBN
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${notaBadgeClass}`}
                    >
                      {notaBadgeText}
                    </span>
                  </div>

                  <dl className="mt-2.5 space-y-1 text-[11px] flex-1">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Bentuk File:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.notaFileMeta}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Tercatat di Nota:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {volVal} L · {formatFuelJt(totalRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Lokasi &amp; Waktu:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {record.dateTime}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Status OCR:</dt>
                      <dd
                        className={`font-semibold text-right ${
                          notaIsMismatch
                            ? "text-[#BE123C]"
                            : kind === "approved"
                            ? "text-[#059669]"
                            : "text-[#0369A1]"
                        }`}
                      >
                        {meta.ocrStatus}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.notaDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => setPreview("nota")}
                    className={`mt-3 w-full h-[34px] rounded-[9px] text-[11.5px] font-semibold transition-colors border ${
                      kind === "rejected"
                        ? "bg-[#EFF6FF]/60 border-[#BFDBFE] hover:bg-[#EFF6FF] text-[#1D4ED8]"
                        : kind === "approved"
                        ? "bg-[#ECFDF5]/60 border-[#A7F3D0] hover:bg-[#ECFDF5] text-[#047857]"
                        : "bg-white border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#1668E3]"
                    }`}
                  >
                    Lihat Lampiran Nota
                  </button>
                </div>

                {/* Card 2: Foto Flowmeter SPBN */}
                <div
                  className={`rounded-[12px] border bg-white p-3.5 flex flex-col ${
                    kind === "rejected" || !record.hasMeter
                      ? "border-[#FDA4AF]"
                      : kind === "approved"
                      ? "border-[#A7F3D0]"
                      : "border-[#E5EAF2]"
                  }`}
                >
                  <div
                    className={`rounded-[10px] border p-4 flex flex-col items-center justify-center min-h-[122px] text-center ${theme.meterHeaderBg} ${theme.meterHeaderBorder}`}
                  >
                    <div
                      className={`w-full max-w-[136px] rounded-[8px] px-3 py-2 text-[18px] font-extrabold tracking-tight ${theme.meterValueBg} ${theme.meterValueText}`}
                    >
                      {record.hasMeter ? `${meterVal} L` : "KOSONG"}
                    </div>
                    <div
                      className={`mt-2.5 text-[10px] font-bold tracking-wide ${theme.meterSubText}`}
                    >
                      {record.hasMeter
                        ? theme.meterHeaderTitle
                        : "FOTO FLOWMETER TIDAK ADA"}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      2. Foto Flowmeter SPBN
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${meterBadgeClass}`}
                    >
                      {meterBadgeText}
                    </span>
                  </div>

                  <dl className="mt-2.5 space-y-1 text-[11px] flex-1">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Bentuk File:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.meterFileMeta}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Angka Meteran:</dt>
                      <dd
                        className={`font-semibold text-right ${
                          !record.hasMeter || kind === "rejected"
                            ? "text-[#BE123C]"
                            : "text-[#0F172A]"
                        }`}
                      >
                        {!record.hasMeter
                          ? "Tidak tersedia"
                          : kind === "rejected" && meterDiffL !== 0
                          ? `${meterVal} L (${Math.round(meterDiffL)} L)`
                          : `${meterVal} L (${diffPctLabel})`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">GPS Tag Foto:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {record.hasMeter ? meta.coordsDecimal : "Tidak ada EXIF"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Waktu EXIF:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.exifTime}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.meterDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => setPreview("meter")}
                    className={`mt-3 w-full h-[34px] rounded-[9px] text-[11.5px] font-semibold transition-colors border ${
                      kind === "approved"
                        ? "bg-[#ECFDF5]/60 border-[#A7F3D0] hover:bg-[#ECFDF5] text-[#047857]"
                        : "bg-[#EFF6FF]/60 border-[#BFDBFE] hover:bg-[#EFF6FF] text-[#1D4ED8]"
                    }`}
                  >
                    Lihat Foto Flowmeter
                  </button>
                </div>

                {/* Card 3: Foto Kapal di Dermaga */}
                <div
                  className={`rounded-[12px] p-3.5 flex flex-col border ${
                    photoIsOk
                      ? kind === "approved"
                        ? "border-[#A7F3D0] bg-white"
                        : "border-[#E5EAF2] bg-white"
                      : kind === "clarify"
                      ? "border-[#BAE6FD] bg-white"
                      : "border-[#FCD34D] bg-[#FFFDF5]"
                  }`}
                >
                  <div
                    className={`rounded-[10px] p-4 flex flex-col items-center justify-center min-h-[122px] text-center border border-dashed ${
                      photoIsOk
                        ? "border-[#86EFAC] bg-[#F0FDF4]"
                        : kind === "clarify"
                        ? "border-[#7DD3FC] bg-[#F0F9FF]"
                        : "border-[#F59E0B] bg-[#FFFBEB]"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        photoIsOk
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : kind === "clarify"
                          ? "bg-[#E0F2FE] text-[#0369A1]"
                          : "bg-[#FEF3C7] text-[#D97706]"
                      }`}
                    >
                      {photoIsOk ? (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
                          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                        </svg>
                      )}
                    </div>
                    <div
                      className={`mt-2 text-[10px] font-bold tracking-wide ${
                        photoIsOk
                          ? "text-[#15803D]"
                          : kind === "clarify"
                          ? "text-[#0369A1]"
                          : "text-[#B45309]"
                      }`}
                    >
                      FOTO KAPAL SANDAR (JPG)
                    </div>
                    <div className="text-[9.5px] text-[#64748B] mt-0.5">
                      {kind === "approved"
                        ? "ID lambung terlihat tajam"
                        : kind === "rejected"
                        ? "Posisi kapal terlihat jelas"
                        : kind === "clarify"
                        ? "Area dermaga non-resmi"
                        : "Perlu kejelasan sudut & papan nama"}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      3. Foto Kapal di Dermaga
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${photoBadgeClass}`}
                    >
                      {photoBadgeText}
                    </span>
                  </div>

                  <dl className="mt-2.5 space-y-1 text-[11px] flex-1">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Bentuk File:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.photoFileMeta}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Koordinat Foto:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.photoExifCoords}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Identitas Lambung:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.photoHullNote}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Rekomendasi:</dt>
                      <dd
                        className={`font-semibold text-right ${
                          photoIsOk ? "text-[#15803D]" : "text-[#B45309]"
                        }`}
                      >
                        {meta.photoRecommendation}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.photoDesc}
                  </p>

                  {kind === "clarify" && record.incidentRef ? (
                    <Link
                      href={`/sos-insiden/${encodeURIComponent(record.incidentRef)}`}
                      className="mt-3 w-full h-[34px] rounded-[9px] bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] text-[#0369A1] text-[11.5px] font-semibold flex items-center justify-center transition-colors"
                    >
                      Tinjau {record.incidentRef}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (photoIsOk) {
                          setPreview("photo");
                        } else {
                          handleClarify();
                        }
                      }}
                      className={`mt-3 w-full h-[34px] rounded-[9px] text-[11.5px] font-semibold transition-colors border ${
                        photoIsOk
                          ? "bg-[#ECFDF5] border-[#A7F3D0] hover:bg-[#DCFCE7] text-[#047857]"
                          : "bg-white border-[#F59E0B] hover:bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {kind === "approved"
                        ? "Lihat Bukti Sah"
                        : photoIsOk
                        ? "Lihat Foto Kapal"
                        : "Minta Klarifikasi Foto"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Ringkasan Hasil Pemeriksaan Otomatis & Catatan */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">
                Ringkasan Hasil Pemeriksaan Otomatis &amp; Catatan
              </h2>

              <div className="space-y-2 text-[12px]">
                {kind === "rejected" && (
                  <>
                    <div className="flex items-start gap-2 text-[#BE123C] font-semibold">
                      <span className="font-bold mt-0.5">×</span>
                      <span>
                        Selisih volume Nota ({volVal} L) vs Flowmeter ({meterVal} L) mencapai {diffPctLabel}.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#15803D]">
                      <span className="font-bold mt-0.5">✓</span>
                      <span>
                        Foto kapal sandar valid dan identitas {record.vesselCode} terlihat jelas.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#BE123C] font-semibold">
                      <span className="font-bold mt-0.5">×</span>
                      <span>
                        Pengajuan ditolak otomatis. Batas pengajuan ulang: maks. 3 hari kerja.
                      </span>
                    </div>
                  </>
                )}

                {kind === "approved" && (
                  <>
                    <div className="flex items-start gap-2 text-[#15803D]">
                      <span className="font-bold mt-0.5">✓</span>
                      <span>
                        Volume pada Nota ({volVal} L) cocok 100% dengan Flowmeter ({meterVal} L).
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#15803D]">
                      <span className="font-bold mt-0.5">✓</span>
                      <span>
                        Koordinat GPS, waktu EXIF, dan foto lambung kapal seluruhnya valid.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#15803D]">
                      <span className="font-bold mt-0.5">✓</span>
                      <span>
                        Reimburse {record.batchCode ?? meta.disburseBatch} disetujui · Tujuan {record.accountLabel}.
                      </span>
                    </div>
                  </>
                )}

                {kind === "clarify" && (
                  <>
                    <div className="flex items-start gap-2 text-[#0369A1] font-semibold">
                      <span className="font-bold mt-0.5">!</span>
                      <span>
                        {priceDeltaPerL > 0
                          ? `Nota tulis tangan mencantumkan tarif ${formatFuelRp(record.pricePerL)}/L (+${formatFuelRp(priceDeltaPerL)}/L di atas batas).`
                          : "Nota pengisian memerlukan validasi manual dari petugas pelabuhan."}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#BE123C] font-semibold">
                      <span className="font-bold mt-0.5">×</span>
                      <span>
                        {record.hasMeter
                          ? "Foto flowmeter memerlukan pemeriksaan ulang terkait timestamp EXIF."
                          : "Foto flowmeter tidak dilampirkan oleh nahkoda pada pengajuan BBM."}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#B45309] font-semibold">
                      <span className="font-bold mt-0.5">!</span>
                      <span>
                        {record.incidentRef
                          ? `Insiden ${record.incidentRef} dibuka. Menunggu klarifikasi harga & surat darurat.`
                          : "Menunggu klarifikasi & unggahan bukti tambahan dari nahkoda."}
                      </span>
                    </div>
                  </>
                )}

                {kind === "pending" && (
                  <>
                    <div className="flex items-start gap-2 text-[#0F172A]">
                      <span className="text-[#16A34A] font-bold mt-0.5">✓</span>
                      <span>
                        Volume pada Nota SPBN ({volVal} L) sama persis dengan Foto Flowmeter ({meterVal} L) dan nominal {formatFuelRp(totalRp)}.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#0F172A]">
                      <span className="text-[#16A34A] font-bold mt-0.5">✓</span>
                      <span>
                        Titik koordinat pengisian ({meta.coordsDms}) berada di area {record.station}; penyelesaian tugas {record.taskPct}% di {record.zoneLabel}.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#B45309] font-semibold">
                      <span className="font-bold mt-0.5">!</span>
                      <span>
                        {record.hasPhoto
                          ? "Seluruh lampiran foto kapal sandar sudah terverifikasi dan siap diproses."
                          : `Foto kapal sandar terdeteksi kurang jelas pada bagian lambung/${record.vesselCode} - dapat disetujui dengan catatan atau diminta klarifikasi ulang.`}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-4">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={notePlaceholder}
                  className="w-full rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] p-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1668E3]/25 focus:border-[#1668E3]"
                />
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5 print:hidden">
                {kind === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={handleApprove}
                      className={`h-[38px] px-4 rounded-[10px] text-[12.5px] font-semibold transition-colors cursor-pointer ${theme.mainActionClass}`}
                    >
                      {theme.mainActionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleClarify}
                      className="h-[38px] px-4 rounded-[10px] bg-[#FEF9C3] border border-[#FDE047] text-[#854D0E] hover:bg-[#FEF08A] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Klarifikasi Ulang
                    </button>
                    <button
                      type="button"
                      onClick={handleReject}
                      className="h-[38px] px-4 rounded-[10px] bg-[#FFE4E6] border border-[#FECDD3] text-[#BE123C] hover:bg-[#FECDD3] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Tolak
                    </button>
                  </>
                )}

                {kind === "rejected" && (
                  <>
                    <button
                      type="button"
                      onClick={handleMainAction}
                      className={`h-[38px] px-4 rounded-[10px] text-[12.5px] font-semibold transition-colors cursor-pointer ${theme.mainActionClass}`}
                    >
                      {theme.mainActionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleHeaderPrimary}
                      className="h-[38px] px-4 rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#DBEAFE] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Buka Revisi (Menunggu Verifikasi)
                    </button>
                    <button
                      type="button"
                      onClick={handleClarify}
                      className="h-[38px] px-4 rounded-[10px] bg-[#FEF9C3] border border-[#FDE047] text-[#854D0E] hover:bg-[#FEF08A] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Klarifikasi Ulang
                    </button>
                  </>
                )}

                {kind === "clarify" && (
                  <>
                    <button
                      type="button"
                      onClick={handleApprove}
                      className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Setujui &amp; Ajukan Reimburse
                    </button>
                    <button
                      type="button"
                      onClick={handleMainAction}
                      className={`h-[38px] px-4 rounded-[10px] text-[12.5px] font-semibold transition-colors cursor-pointer ${theme.mainActionClass}`}
                    >
                      {theme.mainActionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleReject}
                      className="h-[38px] px-4 rounded-[10px] bg-[#FFE4E6] border border-[#FECDD3] text-[#BE123C] hover:bg-[#FECDD3] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Tolak
                    </button>
                  </>
                )}

                {kind === "approved" && (
                  <>
                    <button
                      type="button"
                      onClick={handleMainAction}
                      className={`h-[38px] px-4 rounded-[10px] text-[12.5px] font-semibold transition-colors cursor-pointer ${theme.mainActionClass}`}
                    >
                      {theme.mainActionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleHeaderPrimary}
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Unduh Slip Persetujuan
                    </button>
                    <button
                      type="button"
                      onClick={handleClarify}
                      className="h-[38px] px-4 rounded-[10px] bg-[#FEF9C3] border border-[#FDE047] text-[#854D0E] hover:bg-[#FEF08A] text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Tinjau Klarifikasi
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h3 className="text-[15px] font-bold text-[#0F172A]">
                Alasan Pengisian &amp; Koordinat
              </h3>
              <p className="text-[12px] text-[#64748B] mt-0.5 mb-3">
                Alasan yang dipilih nahkoda beserta verifikasi titik lokasi.
              </p>

              <div
                className={`rounded-[11px] border p-3 mb-3.5 ${theme.reasonBoxBg} ${theme.reasonBoxBorder}`}
              >
                <div
                  className={`text-[10px] font-bold uppercase tracking-wider ${theme.reasonBoxLabel}`}
                >
                  Alasan Terpilih (Aktif)
                </div>
                <div className="text-[13px] font-bold text-[#0F172A] mt-0.5">
                  {record.reason}
                </div>
                <div className="text-[11.5px] text-[#475569] mt-0.5">
                  {record.reasonSub || "Pengisian cadangan solar sesuai rute pelayaran."}
                </div>
              </div>

              <div className="space-y-2.5 text-[11.5px] mb-4">
                {[
                  "Kembali dari pelayaran jauh",
                  "Stok tangki bawah 25%",
                  "Darurat / cuaca buruk",
                ].map((label) => (
                  <div
                    key={label}
                    className="rounded-[9px] border border-[#E5EAF2] bg-[#F8FAFC] px-3 py-2 text-[#475569] font-medium"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Dark Radar Coordinate Card */}
              <div
                className={`rounded-[12px] p-4 text-center relative overflow-hidden ${theme.mapBg}`}
              >
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-white/80 text-left mb-1">
                  Titik Koordinat {record.station.toUpperCase()}
                </div>

                <div className="relative h-[108px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 260 100"
                    className="w-full h-full"
                    aria-label={`Peta titik koordinat ${record.station}`}
                  >
                    <ellipse
                      cx="130"
                      cy="54"
                      rx="96"
                      ry="34"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeDasharray="3 4"
                    />
                    <ellipse
                      cx="130"
                      cy="54"
                      rx="56"
                      ry="20"
                      fill="none"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <path
                      d="M52 66 Q130 22 206 46"
                      fill="none"
                      stroke={theme.mapAccent}
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                      className="animate-route-flow"
                    />
                    <circle
                      cx="52"
                      cy="66"
                      r="4.5"
                      fill="rgba(255,255,255,0.65)"
                    />
                    <circle
                      cx="132"
                      cy="46"
                      r="16"
                      fill="none"
                      stroke={theme.mapAccent}
                      strokeOpacity="0.45"
                    />
                    <circle cx="132" cy="46" r="5.5" fill={theme.mapAccent} />
                    <circle cx="206" cy="46" r="4.5" fill="#FFFFFF" />
                  </svg>
                </div>

                <div className="text-[11px] font-bold text-white tracking-wide text-left mt-1">
                  {meta.coordsDms} · {meta.gpsAccuracy}
                </div>
              </div>

              <dl className="mt-3.5 space-y-2 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Pelabuhan / SPBN</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
                    {record.station}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Jarak ke {record.zoneLabel}</dt>
                  <dd
                    className={`font-bold text-right ${
                      meta.zoneDistanceTone === "bad"
                        ? "text-[#BE123C]"
                        : kind === "approved"
                        ? "text-[#059669]"
                        : kind === "clarify"
                        ? "text-[#0284C7]"
                        : "text-[#0F172A]"
                    }`}
                  >
                    {meta.zoneDistance}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Waktu Pengisian</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
                    {record.dateTime}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h3 className="text-[15px] font-bold text-[#0F172A]">
                Ketentuan Verifikasi
              </h3>
              <p className="text-[12px] text-[#64748B] mt-0.5 mb-3">
                Parameter validasi otomatis sebelum reimburse dicairkan.
              </p>

              <dl className="space-y-2.5 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Batas harga per liter</dt>
                  <dd className="font-bold text-[#0F172A]">
                    {formatFuelRp(FUEL_PRICE_LIMIT)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Selisih maks. flowmeter</dt>
                  <dd
                    className={`font-bold text-right ${
                      kind === "rejected"
                        ? "text-[#BE123C]"
                        : kind === "approved"
                        ? "text-[#059669]"
                        : kind === "clarify"
                        ? "text-[#0284C7]"
                        : "text-[#0F172A]"
                    }`}
                  >
                    {record.hasMeter
                      ? `Maks. 2% (Aktual: ${diffPctLabel})`
                      : "Tanpa foto flowmeter"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Wajib foto nota &amp; kapal</dt>
                  <dd
                    className={`font-bold text-right ${
                      kind === "approved"
                        ? "text-[#059669]"
                        : "text-[#1668E3]"
                    }`}
                  >
                    {kind === "approved"
                      ? "Lengkap (3/3 Valid)"
                      : kind === "clarify" && !record.hasMeter
                      ? "2/3 (Kurang Flowmeter)"
                      : "Ya, Wajib (3 Lampiran)"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Validasi koordinat SPBN</dt>
                  <dd
                    className={`font-bold text-right ${
                      kind === "rejected"
                        ? "text-[#BE123C]"
                        : "text-[#16A34A]"
                    }`}
                  >
                    {meta.routeValidation}
                  </dd>
                </div>
              </dl>

              <p className="mt-3.5 pt-3 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
                {kind === "rejected"
                  ? `Semua estimasi dipantau otomatis · Selisih ditolak -${formatFuelRp(Math.abs(meterDiffL * record.pricePerL))}`
                  : kind === "approved"
                  ? `Semua estimasi dipantau otomatis · Reimburse disetujui ${formatFuelJt(totalRp)}`
                  : kind === "clarify" && priceDeltaTotal > 0
                  ? `Semua estimasi dipantau otomatis · Selisih tarif +${formatFuelRp(priceDeltaTotal)}`
                  : `Status antrean dipantau otomatis · Estimasi reimburse ${formatFuelJt(totalRp)}`}
              </p>

              <div className="mt-3 flex gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => router.push(theme.backHref)}
                  className="w-full h-[34px] rounded-[9px] bg-[#F8FAFC] border border-[#DCE5F2] hover:bg-[#EFF6FF] text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                >
                  Kembali ke Daftar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Pratinjau Lampiran */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-center justify-center p-4 animate-modal-in"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full max-w-[460px] rounded-[16px] bg-white border border-[#E5EAF2] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div>
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  {preview === "nota" && "Pratinjau Nota Transaksi SPBN"}
                  {preview === "meter" && "Pratinjau Foto Digital Flowmeter"}
                  {preview === "photo" && "Pratinjau Foto Kapal di Dermaga"}
                </h3>
                <p className="text-[11.5px] text-[#64748B]">
                  {record.id} · {record.vesselName} ({record.station})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="text-[#94A3B8] hover:text-[#0F172A] text-[20px] leading-none"
                aria-label="Tutup pratinjau"
              >
                ×
              </button>
            </div>

            <div className="mt-4 rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-6 text-center">
              {preview === "nota" && (
                <>
                  <div className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]">
                    {record.station}
                  </div>
                  <div className="text-[26px] font-extrabold text-[#0F172A] mt-1">
                    {formatFuelL(record.volumeL)}
                  </div>
                  <div className="text-[14px] font-bold text-[#1668E3] mt-0.5">
                    {formatFuelRp(totalRp)}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] mt-2">
                    {meta.notaInvCode} · {record.dateTime}
                  </div>
                </>
              )}
              {preview === "meter" && (
                <div className={`rounded-[10px] p-6 ${theme.meterHeaderBg}`}>
                  <div
                    className={`rounded-[8px] py-3 px-4 text-[28px] font-extrabold tracking-tight ${theme.meterValueBg} ${theme.meterValueText}`}
                  >
                    {record.hasMeter ? `${meterVal} L` : "KOSONG"}
                  </div>
                  <div className={`text-[11.5px] mt-2.5 ${theme.meterSubText}`}>
                    {record.hasMeter
                      ? `GPS: ${meta.coordsDecimal} · Selisih ${diffPctLabel}`
                      : "Foto flowmeter tidak dilampirkan oleh nahkoda."}
                  </div>
                </div>
              )}
              {preview === "photo" && (
                <>
                  <div className="text-[13px] font-bold text-[#0F172A]">
                    Foto Sandar Terlampir · {record.vesselCode}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] mt-1">
                    Koordinat EXIF: {meta.photoExifCoords}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] mt-0.5">
                    Identitas lambung: {meta.photoHullNote}
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] text-white text-[12.5px] font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <FuelToast message={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}

function IsiBbmDetailContent() {
  const params = useParams<{ id: string }>();
  const rawId = decodeURIComponent(params?.id ?? "BBM-0149");

  const { records } = useSyncExternalStore(
    subscribeFuelStore,
    getFuelSnapshot,
    getFuelServerSnapshot
  );

  const record = useMemo(
    () => findFuelRecordById(rawId, records) ?? records[0],
    [rawId, records]
  );

  return <IsiBbmDetailInner key={record.id} record={record} />;
}

export default function IsiBbmDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Isi BBM / Tinjau Detail Kapal"
          activeHref="/isi-bbm"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[13px] text-[#64748B]">
            Memuat detail pengajuan BBM...
          </div>
        </AdminShell>
      }
    >
      <IsiBbmDetailContent />
    </Suspense>
  );
}
