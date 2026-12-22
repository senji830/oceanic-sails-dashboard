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
  subscribeFuelStore,
} from "@/components/fuel-data";
import { FuelStatusBadge, FuelToast } from "@/components/fuel-ui";
import { findVesselIdByName } from "@/components/vessel-data";

type PreviewKind = "nota" | "meter" | "photo" | null;

function IsiBbmDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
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

  const meta = useMemo(() => getFuelDetailMeta(record), [record]);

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
  const meterVal = (record.flowmeterL ?? record.volumeL).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const volVal = record.volumeL.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const diffPct =
    record.volumeL > 0 && record.flowmeterL !== undefined
      ? Math.abs(((record.flowmeterL - record.volumeL) / record.volumeL) * 100).toFixed(1)
      : "0,0";

  const vesselHref = `/data-kapal/${encodeURIComponent(
    findVesselIdByName(record.vesselName)
  )}`;

  const handleExportEvidence = () => {
    downloadFuelCsv(
      `bukti-bbm-${record.id}.csv`,
      ["Field", "Nilai"],
      [
        ["ID Pengajuan", record.id],
        ["ID Kapal", record.vesselCode],
        ["Kapal", meta.vesselSpec],
        ["Nahkoda", `${record.skipperName} (${meta.skipperId})`],
        ["SPBN / Dermaga", meta.dockLabel],
        ["Koordinat (DMS)", meta.coordsDms],
        ["Koordinat (Desimal)", meta.coordsDecimal],
        ["Volume (L)", record.volumeL],
        ["Volume Flowmeter (L)", record.flowmeterL ?? record.volumeL],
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

  return (
    <AdminShell
      title="Isi BBM / Menunggu Verifikasi / Tinjau Detail Kapal"
      activeHref="/isi-bbm"
    >
      <div className="space-y-4">
        {/* Top Detail Header Card */}
        <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <Link
              href="/isi-bbm?tab=menunggu"
              className="w-9 h-9 rounded-[10px] border border-[#DCE5F2] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#0F172A] shrink-0 transition-colors"
              aria-label="Kembali ke Menunggu Verifikasi"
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
                <FuelStatusBadge
                  status={record.status}
                  note={record.statusDateNote}
                />
              </div>
              <p className="text-[12px] text-[#64748B] mt-0.5 truncate">
                ID Nahkoda: {meta.skipperId} ({record.skipperName}) · Pengisian{" "}
                {record.station} · {record.dateTime}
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
              onClick={handleApprove}
              className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap"
            >
              Setujui Klaim
            </button>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Penyelesaian Tugas
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#1668E3] leading-tight">
              {record.taskPct}%
            </div>
            <div className="mt-2 h-[5px] rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1668E3]"
                style={{ width: `${record.taskPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-[#64748B]">
              {record.taskLabel} · {meta.tripCode}
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Zona Capaian
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#0F172A] leading-tight">
              {record.zoneLabel}
            </div>
            <div className="mt-2.5 text-[11px] font-semibold text-[#16A34A]">
              Terverifikasi radar ({meta.zoneDistance})
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Volume Pengisian BBM
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#0F172A] leading-tight">
              {volVal} L
            </div>
            <div className="mt-2.5 text-[11px] text-[#64748B]">
              {meta.fuelTypeLabel}
            </div>
          </div>

          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
              Nominal Biaya
            </div>
            <div className="mt-1.5 text-[22px] font-bold text-[#1668E3] leading-tight">
              {formatFuelRp(totalRp)}
            </div>
            <div className="mt-2.5 text-[11px] text-[#64748B]">
              Tarif {formatFuelRp(record.pricePerL)} / liter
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
                Informasi lengkap identitas armada, nahkoda penanggung jawab, capaian tugas, serta koordinat SPBN pelabuhan.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#F1F5F9]">
                    Identitas Kapal &amp; Nahkoda
                  </div>
                  <dl className="divide-y divide-[#F1F5F9] text-[12px]">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">ID Kapal</dt>
                      <dd className="font-bold text-[#0F172A]">{record.vesselCode}</dd>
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
                      <dt className="text-[#64748B]">ID Nahkoda</dt>
                      <dd className="font-bold text-[#1668E3]">{meta.skipperId}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Nama Nahkoda</dt>
                      <dd className="font-bold text-[#0F172A]">{record.skipperName}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Persentase Tugas</dt>
                      <dd className="font-bold text-[#16A34A] text-right">
                        {record.taskPct}% ({record.taskLabel})
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Zona Capaian</dt>
                      <dd className="font-bold text-[#0F172A] text-right">
                        {meta.zoneArea}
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
                      <dd className="font-bold text-[#1668E3] text-right">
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
                        {volVal} Liter (Solar)
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Nominal Biaya</dt>
                      <dd className="font-bold text-[#1668E3] text-right">
                        {formatFuelRp(totalRp)} (@ {formatFuelRp(record.pricePerL)}/L)
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[#64748B]">Alasan Utama</dt>
                      <dd className="font-bold text-[#0F172A] text-right flex items-center justify-end gap-1.5">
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
                <div className="rounded-[12px] border border-[#E5EAF2] bg-white p-3.5 flex flex-col">
                  <div className="rounded-[10px] border border-[#E5EAF2] bg-[#F8FAFC] p-4 flex flex-col items-center justify-center min-h-[122px] text-center">
                    <div className="w-[40px] h-[48px] rounded-[6px] border border-[#CBD5E1] bg-white p-1.5 flex flex-col gap-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                      <div className="h-1 rounded bg-[#94A3B8] w-3/4" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-full" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-5/6" />
                      <div className="h-1 rounded bg-[#CBD5E1] w-2/3" />
                      <div className="mt-auto h-1 rounded bg-[#BFDBFE] w-1/2 self-end" />
                    </div>
                    <div className="mt-2 text-[10px] font-bold tracking-wide text-[#0F172A]">
                      NOTA RESMI SPBN (PDF/JPG)
                    </div>
                    <div className="text-[9.5px] text-[#64748B] mt-0.5">
                      {meta.notaInvCode}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      1. Nota Transaksi SPBN
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] text-[10px] font-bold shrink-0">
                      {record.hasNota ? "Sesuai" : "Kurang"}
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
                        {volVal} L · {formatFuelRp(totalRp)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Lokasi &amp; Waktu:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {record.dateTime}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.notaDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => setPreview("nota")}
                    className="mt-3 w-full h-[34px] rounded-[9px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                  >
                    Lihat Lampiran Nota
                  </button>
                </div>

                {/* Card 2: Foto Flowmeter SPBN */}
                <div className="rounded-[12px] border border-[#E5EAF2] bg-white p-3.5 flex flex-col">
                  <div className="rounded-[10px] border border-[#1E3A8A] bg-[#0B2D6B] p-4 flex flex-col items-center justify-center min-h-[122px] text-center">
                    <div className="w-full max-w-[136px] rounded-[8px] bg-[#E8F1FF] px-3 py-2 text-[#0B2D6B] text-[18px] font-extrabold tracking-tight">
                      {meterVal} L
                    </div>
                    <div className="mt-2.5 text-[10px] font-bold tracking-wide text-white">
                      FOTO DIGITAL FLOWMETER (JPG)
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      2. Foto Flowmeter SPBN
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        record.hasMeter
                          ? "bg-[#EFF6FF] text-[#1668E3]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {record.hasMeter ? "Valid" : "Cek Ulang"}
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
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meterVal} L (Selisih {diffPct}%)
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">GPS Tag Foto:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.coordsDecimal}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.meterDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => setPreview("meter")}
                    className="mt-3 w-full h-[34px] rounded-[9px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                  >
                    Lihat Foto Flowmeter
                  </button>
                </div>

                {/* Card 3: Foto Kapal di Dermaga */}
                <div
                  className={`rounded-[12px] p-3.5 flex flex-col border ${
                    record.hasPhoto
                      ? "border-[#E5EAF2] bg-white"
                      : "border-[#FCD34D] bg-[#FFFDF5]"
                  }`}
                >
                  <div
                    className={`rounded-[10px] p-4 flex flex-col items-center justify-center min-h-[122px] text-center border border-dashed ${
                      record.hasPhoto
                        ? "border-[#93C5FD] bg-[#F8FAFF]"
                        : "border-[#F59E0B] bg-[#FFFBEB]"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        record.hasPhoto
                          ? "bg-[#DBEAFE] text-[#1668E3]"
                          : "bg-[#FEF3C7] text-[#D97706]"
                      }`}
                    >
                      {record.hasPhoto ? (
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
                        record.hasPhoto ? "text-[#1668E3]" : "text-[#B45309]"
                      }`}
                    >
                      FOTO KAPAL SANDAR (JPG)
                    </div>
                    <div className="text-[9.5px] text-[#64748B] mt-0.5">
                      {record.hasPhoto
                        ? "Sudut lambung & papan nama jelas"
                        : "Perlu kejelasan sudut & papan nama"}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#0F172A]">
                      3. Foto Kapal di Dermaga
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        record.hasPhoto
                          ? "bg-[#ECFDF5] text-[#15803D]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {record.hasPhoto ? "Sesuai" : "Cek Ulang"}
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
                      <dd
                        className={`font-semibold text-right ${
                          record.hasPhoto ? "text-[#0F172A]" : "text-[#B45309]"
                        }`}
                      >
                        {meta.photoExifCoords}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">Identitas Lambung:</dt>
                      <dd className="font-semibold text-[#0F172A] text-right">
                        {meta.photoHullNote}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] text-[11px] text-[#64748B] leading-relaxed break-words">
                    Keterangan: {meta.photoDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      if (record.hasPhoto) {
                        setPreview("photo");
                      } else {
                        handleClarify();
                      }
                    }}
                    className={`mt-3 w-full h-[34px] rounded-[9px] text-[11.5px] font-semibold transition-colors ${
                      record.hasPhoto
                        ? "bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#1668E3]"
                        : "bg-white border border-[#F59E0B] hover:bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {record.hasPhoto ? "Lihat Foto Kapal" : "Minta Klarifikasi Foto"}
                  </button>
                </div>
              </div>
            </div>

            {/* Section 3: Ringkasan Hasil Pemeriksaan Otomatis & Catatan */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">
                Ringkasan Hasil Pemeriksaan Otomatis &amp; Catatan
              </h2>

              <div className="space-y-2 text-[12px]">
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
              </div>

              <div className="mt-4">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={`Tambahkan catatan verifikator atau alasan klarifikasi ulang / penolakan untuk Nahkoda ${record.skipperName}...`}
                  className="w-full rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] p-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1668E3]/25 focus:border-[#1668E3]"
                />
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5 print:hidden">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors"
                >
                  Setujui &amp; Ajukan Reimburse
                </button>
                <button
                  type="button"
                  onClick={handleClarify}
                  className="h-[38px] px-4 rounded-[10px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12.5px] font-semibold transition-colors"
                >
                  Klarifikasi Ulang
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="h-[38px] px-4 rounded-[10px] bg-white border border-[#FCA5A5] text-[#DC2626] hover:bg-[#FEF2F2] text-[12.5px] font-semibold transition-colors"
                >
                  Tolak
                </button>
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

              <div className="rounded-[11px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 mb-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#1668E3]">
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
                  { label: "Kembali dari pelayaran jauh", pct: 48 },
                  { label: "Stok tangki bawah 25%", pct: 28 },
                  { label: "Darurat / cuaca buruk", pct: 14 },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="text-[#475569] mb-1">{bar.label}</div>
                    <div className="h-[5px] rounded-full bg-[#E5EAF2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#94A3B8]"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Dark Blue Coordinate Pin Card */}
              <div className="rounded-[12px] bg-[#0B2D6B] p-4 text-center relative overflow-hidden">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#BFDBFE]">
                  Titik Koordinat {record.station.toUpperCase()}
                </div>
                <div className="my-4 flex items-center justify-center relative">
                  <div className="w-[62px] h-[62px] rounded-full border border-white/25 flex items-center justify-center relative">
                    <span className="absolute inset-0 rounded-full border border-[#60A5FA]/50 animate-beacon-ring" />
                    <div className="w-[38px] h-[38px] rounded-full bg-white/10 border border-white/35 flex items-center justify-center">
                      <span className="w-3 h-3 rounded-full bg-white shadow" />
                    </div>
                  </div>
                </div>
                <div className="text-[11px] font-bold text-white tracking-wide">
                  {meta.coordsDms} · {meta.gpsAccuracy}
                </div>
              </div>

              <dl className="mt-3.5 space-y-2 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Pelabuhan Henti</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
                    {record.station.replace("SPBN ", "")}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Jarak ke {record.zoneLabel}</dt>
                  <dd className="font-bold text-[#0F172A] text-right">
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
                  <dd className="font-bold text-[#0F172A]">
                    Maks. 2% (Aktual: {diffPct}%)
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Wajib foto nota &amp; kapal</dt>
                  <dd className="font-bold text-[#1668E3]">Ya, Wajib (3 Lampiran)</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Validasi koordinat SPBN</dt>
                  <dd className="font-bold text-[#16A34A]">Cocok (Dalam Radius)</dd>
                </div>
              </dl>

              <p className="mt-3.5 pt-3 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
                Status antrean dipantau otomatis · Estimasi reimburse{" "}
                <strong className="text-[#0F172A]">{formatFuelJt(totalRp)}</strong>
              </p>

              <div className="mt-3 flex gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => router.push("/isi-bbm?tab=disetujui")}
                  className="w-full h-[34px] rounded-[9px] bg-[#F8FAFC] border border-[#DCE5F2] hover:bg-[#EFF6FF] text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                >
                  Lihat Antrean Disetujui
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
                <div className="rounded-[10px] bg-[#0B2D6B] p-6">
                  <div className="rounded-[8px] bg-[#E8F1FF] py-3 px-4 text-[#0B2D6B] text-[28px] font-extrabold tracking-tight">
                    {meterVal} L
                  </div>
                  <div className="text-[11.5px] text-[#BFDBFE] mt-2.5">
                    GPS: {meta.coordsDecimal} · Selisih {diffPct}%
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

export default function IsiBbmDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Isi BBM / Menunggu Verifikasi / Tinjau Detail Kapal"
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
