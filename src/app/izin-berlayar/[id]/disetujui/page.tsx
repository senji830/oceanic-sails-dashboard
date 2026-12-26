"use client";

import { Suspense, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  findPermitById,
  getPermitsServerSnapshot,
  getPermitsSnapshot,
  subscribePermits,
} from "@/components/permit-data";

const QR_MATRIX: number[][] = [
  [1,1,1,1,1,1,1,0,1,0,1,1,0,0,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,1,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,0,1,1,0,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,0,1,1,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,0,1,1,0,0,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0,0],
  [1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,1,1,0,1,0,1],
  [0,1,0,1,1,0,0,0,1,0,1,1,0,0,1,0,1,1,0,1,0],
  [1,1,1,0,1,1,1,0,1,1,0,0,1,1,1,0,0,1,1,0,1],
  [0,0,1,1,0,0,0,1,0,1,1,0,1,0,0,1,1,0,1,1,0],
  [1,0,1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,0,0,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,1,0,1,0,0,1,1,1,0],
  [1,1,1,1,1,1,1,0,0,1,1,0,1,0,1,1,1,0,1,0,1],
  [1,0,0,0,0,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,0],
  [1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,1,0,1,0,0,1,1,0,0,1,1,0],
  [1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,0,1,1,0,1,1],
  [1,0,0,0,0,0,1,0,0,1,1,0,1,1,0,1,0,1,1,0,0],
  [1,1,1,1,1,1,1,0,1,1,0,1,0,1,1,0,1,0,1,1,1],
];

function QrLaikLautSvg({ size = 164 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 21 21"
      shapeRendering="crispEdges"
      aria-label="QR Code Laik Laut"
    >
      <rect width="21" height="21" fill="#FFFFFF" />
      {QR_MATRIX.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width="1"
              height="1"
              fill="#0A235C"
            />
          ) : null
        )
      )}
    </svg>
  );
}

function PermitApprovedContent() {
  const params = useParams<{ id: string }>();
  const permits = useSyncExternalStore(
    subscribePermits,
    getPermitsSnapshot,
    getPermitsServerSnapshot
  );
  const permitId = decodeURIComponent(params?.id ?? "IZN-0112");
  const permit = findPermitById(permitId, permits);

  return (
    <AdminShell
      title="Izin Berlayar"
      activeHref="/izin-berlayar"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/izin-berlayar"
              title="Kembali ke Izin Berlayar"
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
                Izin Berlayar / {permit.id}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Izin Disetujui
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                  Disetujui
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/izin-berlayar"
            className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
          >
            Kembali ke Daftar
          </Link>
        </div>

        {/* Full-Width Blue Approval Hero Banner */}
        <section className="rounded-[16px] bg-gradient-to-r from-[#0A318C] via-[#1253D6] to-[#1D6BFF] text-white px-5 py-4 shadow-[0_10px_26px_rgba(18,83,214,0.25)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-full bg-white text-[#1463FF] text-[18px] font-extrabold flex items-center justify-center shrink-0 shadow-sm">
              ✓
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold leading-snug">
                Izin berlayar {permit.shipName} disetujui
              </h2>
              <p className="text-[12px] text-[#DBEAFE] mt-0.5">
                Disetujui Admin Sari · {permit.approvedAtText} · QR Laik Laut sudah
                dikirim ke aplikasi Nahkoda dan Kru
              </p>
            </div>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-[11.5px] font-semibold">
            Siap berangkat {permit.departTimeOnly}
          </span>
        </section>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(295px,1fr)] gap-4 items-stretch">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1. QR Laik Laut Card */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14.5px] font-bold text-[#0F172A] mb-4">
                QR Laik Laut
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-5 items-center">
                <div className="rounded-[14px] bg-[#F4F8FF] border border-[#DCE8FF] p-4 flex flex-col items-center text-center">
                  <div className="p-2.5 rounded-[10px] bg-white shadow-xs">
                    <QrLaikLautSvg size={146} />
                  </div>
                  <p className="text-[12.5px] font-bold text-[#0F172A] tracking-wide mt-2.5">
                    {permit.qrCode}
                  </p>
                  <p className="text-[10px] text-[#94A3B8]">Kode verifikasi</p>
                </div>

                <div className="divide-y divide-[#F1F5F9] text-[12px]">
                  {[
                    {
                      label: "Kapal",
                      value: `${permit.shipName} · ${permit.gtNumber}`,
                    },
                    { label: "Nahkoda", value: permit.skipperName },
                    {
                      label: "Berlaku",
                      value: `${permit.departLabel} - ${permit.returnLabel}`,
                    },
                    { label: "Zona", value: permit.zoneLabel },
                    {
                      label: "Nomor izin",
                      value: `${permit.id} · ${permit.scheduleId}`,
                    },
                  ].map((item) => (
                    <div key={item.label} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="text-[10.5px] text-[#94A3B8]">{item.label}</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Yang Terjadi Setelah Disetujui */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14.5px] font-bold text-[#0F172A] mb-3.5">
                Yang Terjadi Setelah Disetujui
              </h2>

              <div className="space-y-3.5">
                {[
                  {
                    title: "QR Laik Laut terbit",
                    desc: "Muncul di aplikasi Nahkoda dan bisa dipindai petugas",
                  },
                  {
                    title: "Notifikasi terkirim",
                    desc: "Nahkoda dan 6 Kru menerima pemberitahuan",
                  },
                  {
                    title: "Status kapal menjadi Siap Berangkat",
                    desc: "Kapal tampil di Live Maps dan Radar saat mulai berlayar",
                  },
                  {
                    title: "Pelayaran mulai tercatat",
                    desc: "Jejak rute dan laporan tangkapan aktif setelah kapal berangkat",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[10px] font-bold flex items-center justify-center mt-0.5 shrink-0">
                      ✓
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Tampilan di Aplikasi Nahkoda */}
          <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col">
            <div className="mb-4">
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                Tampilan di Aplikasi Nahkoda
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Seperti yang dilihat {permit.skipperName}
              </p>
            </div>

            {/* Mobile Phone Mockup */}
            <div className="flex-1 flex items-center justify-center">
              <div className="w-[238px] rounded-[32px] bg-[#0B1730] p-2.5 shadow-[0_16px_36px_rgba(11,23,48,0.22)]">
                <div className="rounded-[24px] bg-white overflow-hidden">
                  {/* Blue App Header */}
                  <div className="bg-gradient-to-b from-[#0F4CD6] to-[#1D6BFF] text-white px-4 pt-6 pb-8">
                    <p className="text-[10px] text-[#BFDBFE]">Izin Berlayar</p>
                    <p className="text-[18px] font-bold leading-tight mt-0.5">
                      Disetujui
                    </p>
                    <span className="inline-flex mt-2 px-2.5 py-0.5 rounded-full bg-white/18 text-[10px] font-semibold">
                      {permit.shipName}
                    </span>
                  </div>

                  {/* Overlapping White QR Card */}
                  <div className="-mt-4 mx-3 rounded-[16px] bg-white p-4 shadow-sm border border-[#F1F5F9] flex flex-col items-center text-center">
                    <QrLaikLautSvg size={126} />
                    <p className="text-[11.5px] font-bold text-[#0F172A] mt-2.5">
                      QR Laik Laut
                    </p>
                    <p className="text-[10.5px] font-bold text-[#1463FF]">
                      {permit.qrCode}
                    </p>
                    <p className="text-[9.5px] text-[#94A3B8] mt-0.5">
                      Berlaku sampai {permit.returnLabel}
                    </p>
                  </div>

                  {/* Bottom CTA inside Phone */}
                  <div className="px-4 pt-4 pb-5 text-center">
                    <div className="w-full py-2 rounded-[10px] bg-[#1463FF] text-white text-[11.5px] font-semibold">
                      Mulai Berlayar
                    </div>
                    <p className="text-[9.5px] text-[#94A3B8] mt-2.5">
                      Ceklis · Logistik · Peta
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

export default function PermitApprovedPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Izin Berlayar"
          activeHref="/izin-berlayar"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat QR Laik Laut...
          </div>
        </AdminShell>
      }
    >
      <PermitApprovedContent />
    </Suspense>
  );
}
