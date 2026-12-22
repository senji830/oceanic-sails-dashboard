"use client";

import React from "react";
import type { FuelRecord, FuelStatus } from "@/components/fuel-data";
import { formatFuelRp } from "@/components/fuel-data";

export function FuelStatusBadge({
  status,
  note,
}: {
  status: FuelStatus;
  note?: string;
}) {
  if (status === "Menunggu verifikasi") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1668E3] text-[11px] font-semibold whitespace-nowrap">
        Menunggu verifikasi
      </span>
    );
  }
  if (status === "Disetujui" || status === "Sudah cair") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold whitespace-nowrap">
        {note ?? status}
      </span>
    );
  }
  if (status === "Antre cair" || status === "Siap diambil") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] text-[11px] font-semibold whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]" />
        {note ?? status}
      </span>
    );
  }
  if (status === "Perlu klarifikasi") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-semibold whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
        Perlu klarifikasi
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-semibold whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
      Ditolak
    </span>
  );
}

export function FuelProofCards({
  record,
  variant = "review",
}: {
  record: FuelRecord;
  variant?: "review" | "warning" | "rejected";
}) {
  const meterVal = (record.flowmeterL ?? record.volumeL).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const totalRp = record.volumeL * record.pricePerL;
  const diffL =
    record.flowmeterL !== undefined ? record.flowmeterL - record.volumeL : 0;
  const diffPct =
    record.volumeL > 0 ? Math.abs((diffL / record.volumeL) * 100).toFixed(0) : "0";

  if (variant === "rejected") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Nota SPBN - Ditolak */}
        <div className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-3.5 flex flex-col items-center justify-center min-h-[146px] text-center">
          <div className="w-[116px] rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="text-[8.5px] font-bold tracking-wider uppercase text-[#64748B]">
              {record.station.replace("SPBN ", "SPBN ")}
            </div>
            <div className="text-[16px] font-extrabold text-[#0F172A] leading-tight mt-0.5">
              {record.volumeL.toLocaleString("id-ID")} L
            </div>
            <div className="text-[9.5px] text-[#64748B] mt-0.5">
              {formatFuelRp(totalRp)}
            </div>
          </div>
          <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[10px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
            Nota: {record.volumeL.toLocaleString("id-ID")} L (Beda)
          </span>
          <span className="mt-1.5 text-[11px] font-semibold text-[#64748B]">
            Nota SPBN · Ditolak
          </span>
        </div>

        {/* Foto Flowmeter - Tidak Cocok */}
        <div className="rounded-[12px] border border-[#1E3A8A] bg-[#0B2D6B] p-3.5 flex flex-col items-center justify-center min-h-[146px] text-center">
          <div className="w-[132px] rounded-[8px] bg-[#E8F1FF] px-3 py-2 text-[#0B2D6B] text-[18px] font-extrabold tracking-tight">
            {meterVal} L
          </div>
          <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[10px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
            Selisih {diffL.toLocaleString("id-ID")} L ({diffPct}%)
          </span>
          <span className="mt-1.5 text-[11px] font-semibold text-white">
            Foto Flowmeter · Tidak Cocok
          </span>
        </div>

        {/* Foto Kapal - EXIF mismatch */}
        <div className="rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3.5 flex flex-col items-center justify-center min-h-[146px] text-center">
          <svg
            width="42"
            height="42"
            viewBox="0 0 48 48"
            fill="none"
            className="text-[#475569]"
            aria-hidden="true"
          >
            <path d="M24 10v14" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="9" r="3" fill="#DC2626" />
            <path
              d="M11 26h26l-4 8H15l-4-8Z"
              stroke="#64748B"
              strokeWidth="2"
              fill="#FFFFFF"
              strokeLinejoin="round"
            />
            <path
              d="M6 39c3-2 6-2 9 0s6 2 9 0 6-2 9 0 6 2 9 0"
              stroke="#93C5FD"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="mt-1.5 text-[10.5px] font-bold text-[#0F172A]">
            {record.exifNote ?? "EXIF tidak sesuai"}
          </span>
          <span className="text-[10px] text-[#64748B]">
            Tidak sesuai tanggal nota
          </span>
          <span className="mt-1 text-[11px] font-semibold text-[#64748B]">
            Foto Kapal · Ditolak
          </span>
        </div>
      </div>
    );
  }

  const photoMissing = !record.hasPhoto;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {/* Nota SPBN */}
      <div className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-3.5 flex flex-col items-center justify-center min-h-[140px] text-center">
        <div className="w-[54px] h-[64px] rounded-[6px] border border-[#CBD5E1] bg-white p-2 flex flex-col gap-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="h-1.5 rounded bg-[#CBD5E1] w-3/4" />
          <div className="h-1 rounded bg-[#E2E8F0] w-full" />
          <div className="h-1 rounded bg-[#E2E8F0] w-5/6" />
          <div className="h-1 rounded bg-[#E2E8F0] w-2/3" />
          <div className="mt-auto h-1.5 rounded bg-[#DBEAFE] w-1/2 self-end" />
        </div>
        <span className="mt-2.5 text-[11.5px] font-semibold text-[#0F172A]">
          {record.hasNota ? "Nota SPBN (Terlampir)" : "Nota SPBN belum ada"}
        </span>
      </div>

      {/* Foto Flowmeter */}
      <div
        className={`rounded-[12px] p-3.5 flex flex-col items-center justify-center min-h-[140px] text-center border ${
          record.hasMeter
            ? "bg-[#0B2D6B] border-[#1E3A8A]"
            : "bg-[#FFFBEB] border-dashed border-[#FCD34D]"
        }`}
      >
        {record.hasMeter ? (
          <>
            <div className="w-[132px] rounded-[8px] bg-[#E8F1FF] px-3 py-2 text-[#0B2D6B] text-[18px] font-extrabold tracking-tight">
              {meterVal} L
            </div>
            <span className="mt-2.5 text-[11.5px] font-semibold text-white">
              Foto flowmeter (Terlampir)
            </span>
          </>
        ) : (
          <>
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
            </div>
            <span className="mt-2.5 text-[11.5px] font-semibold text-[#B45309]">
              Foto flowmeter belum diunggah
            </span>
          </>
        )}
      </div>

      {/* Foto Kapal */}
      <div
        className={`rounded-[12px] p-3.5 flex flex-col items-center justify-center min-h-[140px] text-center border border-dashed ${
          photoMissing && variant === "warning"
            ? "bg-[#FFFBEB] border-[#FCD34D]"
            : photoMissing
            ? "bg-[#F8FAFC] border-[#CBD5E1]"
            : "bg-[#F8FAFF] border-[#93C5FD]"
        }`}
      >
        {photoMissing && variant === "warning" ? (
          <>
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
            </div>
            <span className="mt-2.5 text-[11.5px] font-semibold text-[#B45309]">
              Foto Kapal Belum Jelas
            </span>
          </>
        ) : (
          <>
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              aria-hidden="true"
            >
              <path d="M24 10v14" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="24" cy="9" r="3" fill={photoMissing ? "#DC2626" : "#16A34A"} />
              <path
                d="M11 26h26l-4 8H15l-4-8Z"
                stroke="#64748B"
                strokeWidth="2"
                fill="#FFFFFF"
                strokeLinejoin="round"
              />
              <path
                d="M6 39c3-2 6-2 9 0s6 2 9 0 6-2 9 0 6 2 9 0"
                stroke="#93C5FD"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="mt-2 text-[11.5px] font-semibold text-[#475569]">
              {photoMissing
                ? record.photoStatusNote ?? "Foto kapal belum diunggah"
                : "Foto kapal (Terlampir)"}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function FuelReimburseStepper({
  stage,
  labels,
  subs,
  compact = false,
}: {
  stage: 1 | 2 | 3 | 4;
  labels: [string, string, string, string];
  subs?: [string, string, string, string];
  compact?: boolean;
}) {
  const fillPct = stage === 1 ? 0 : stage === 2 ? 33.3 : stage === 3 ? 66.6 : 100;

  return (
    <div className="relative pt-1 pb-1">
      <div className="relative flex items-start justify-between">
        <div
          className={`absolute left-[10%] right-[10%] h-[3px] bg-[#E2E8F0] rounded-full ${
            compact ? "top-[7px]" : "top-[12px]"
          }`}
        >
          <div
            className="h-full bg-[#1668E3] rounded-full transition-all duration-300"
            style={{ width: `${fillPct}%` }}
          />
        </div>
        {labels.map((label, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < stage || stage === 4;
          const isActive = stepNum === stage && stage !== 4;
          return (
            <div
              key={label}
              className="relative z-10 flex flex-col items-center text-center w-1/4 px-1"
            >
              {compact ? (
                <div
                  className={`w-[16px] h-[16px] rounded-full border-2 flex items-center justify-center transition-colors ${
                    isDone
                      ? "bg-[#1668E3] border-[#1668E3]"
                      : isActive
                      ? "bg-white border-[#1668E3]"
                      : "bg-white border-[#CBD5E1]"
                  }`}
                >
                  {isActive && (
                    <span className="w-[6px] h-[6px] rounded-full bg-[#1668E3]" />
                  )}
                </div>
              ) : (
                <div
                  className={`w-[26px] h-[26px] rounded-full flex items-center justify-center text-[11px] font-bold border-2 transition-colors ${
                    isDone
                      ? "bg-[#1668E3] border-[#1668E3] text-white"
                      : isActive
                      ? "bg-[#0B2D6B] border-[#0B2D6B] text-white"
                      : "bg-white border-[#CBD5E1] text-[#94A3B8]"
                  }`}
                >
                  {stepNum}
                </div>
              )}
              <span
                className={`mt-1.5 text-[11px] font-semibold leading-tight ${
                  isDone || isActive ? "text-[#0F172A]" : "text-[#94A3B8]"
                }`}
              >
                {label}
              </span>
              {subs && (
                <span
                  className={`mt-0.5 text-[10px] leading-tight ${
                    isActive ? "text-[#1668E3] font-semibold" : "text-[#94A3B8]"
                  }`}
                >
                  {subs[idx]}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FuelToast({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  if (!message) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-slide-in-right">
      <div className="flex items-center gap-2.5 rounded-[12px] bg-[#0F172A] text-white px-4 py-2.5 shadow-lg text-[12.5px] font-medium">
        <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-2 text-[#94A3B8] hover:text-white text-[14px] leading-none"
          aria-label="Tutup notifikasi"
        >
          ×
        </button>
      </div>
    </div>
  );
}
