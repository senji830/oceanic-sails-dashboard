"use client";

import React, { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ShipIllustration } from "@/components/ship-illustration";
import {
  findVesselById,
  formatDecimalId,
  getVesselsServerSnapshot,
  getVesselsSnapshot,
  subscribeVessels,
  VesselOperationalStatus,
} from "@/components/vessel-data";

type DetailTab =
  | "ringkasan"
  | "spesifikasi"
  | "dokumen"
  | "pelacak"
  | "riwayat"
  | "awak";

function statusPillClass(status: VesselOperationalStatus): string {
  switch (status) {
    case "Berlayar · SOS":
      return "bg-[#FEE2E2] text-[#DC2626]";
    case "Tanpa sinyal":
      return "bg-[#F1F5F9] text-[#475569]";
    default:
      return "bg-[#EEF4FF] text-[#1463FF]";
  }
}

function VesselDetailContent() {
  const params = useParams<{ id: string }>();
  const vessels = useSyncExternalStore(
    subscribeVessels,
    getVesselsSnapshot,
    getVesselsServerSnapshot
  );
  const vessel = findVesselById(params?.id ?? "GT-15-0298", vessels);
  const [activeTab, setActiveTab] = useState<DetailTab>("ringkasan");

  const tabs: { key: DetailTab; label: string }[] = [
    { key: "ringkasan", label: "Ringkasan" },
    { key: "spesifikasi", label: "Spesifikasi Teknis" },
    { key: "dokumen", label: "Dokumen dan Izin" },
    { key: "pelacak", label: "Perangkat Pelacak" },
    { key: "riwayat", label: "Riwayat Pelayaran" },
    { key: "awak", label: "Awak" },
  ];

  const identityRows = [
    { label: "Nama kapal", value: vessel.name },
    { label: "Jenis kapal", value: vessel.vesselType },
    { label: "Alat tangkap", value: vessel.gearType },
    { label: "Bendera", value: vessel.flag },
    { label: "Pelabuhan pangkalan", value: vessel.homePort },
    { label: "Tahun dibuat", value: String(vessel.yearBuilt) },
    { label: "Galangan", value: vessel.shipyard },
    { label: "Bahan lambung", value: vessel.hullMaterial },
    { label: "Pemilik", value: vessel.ownerName },
  ];

  const dimensionRows = [
    { label: "Gross Tonnage", value: `${vessel.gt} GT` },
    { label: "Net Tonnage", value: `${vessel.nt} NT` },
    { label: "Panjang (LOA)", value: `${formatDecimalId(vessel.lengthM)} m` },
    { label: "Lebar", value: `${formatDecimalId(vessel.widthM)} m` },
    { label: "Dalam", value: `${formatDecimalId(vessel.depthM)} m` },
    { label: "Sarat maks", value: `${formatDecimalId(vessel.maxDraftM)} m` },
    {
      label: "Kapasitas palka",
      value: `${vessel.holdCapacityKg.toLocaleString("id-ID")} kg`,
    },
    {
      label: "Kapasitas BBM",
      value: `${vessel.fuelCapacityL.toLocaleString("id-ID")} L`,
    },
    {
      label: "Kapasitas es",
      value: `${vessel.iceCapacityKg.toLocaleString("id-ID")} kg`,
    },
  ];

  const engineRows = [
    { label: "Merk mesin", value: vessel.engineModel },
    { label: "Daya mesin", value: `${vessel.enginePowerPk} PK` },
    { label: "Jumlah mesin", value: `${vessel.engineCount} unit` },
    { label: "Bahan bakar", value: vessel.fuelType },
    {
      label: "Kecepatan jelajah",
      value: `${formatDecimalId(vessel.cruiseSpeedKn)} knot`,
    },
    { label: "Kecepatan maks", value: `${vessel.maxSpeedKn} knot` },
    { label: "Radio VHF", value: vessel.equipment.vhf ? "Ada" : "Tidak ada" },
    { label: "GPS", value: vessel.equipment.gps ? "Ada" : "Tidak ada" },
    {
      label: "Echo sounder",
      value: vessel.equipment.echoSounder ? "Ada" : "Tidak ada",
    },
  ];

  return (
    <AdminShell
      title="Data Kapal"
      activeHref="/data-kapal"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/data-kapal"
              title="Kembali ke Data Kapal"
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
                Data Kapal / Detail Kapal
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {vessel.name}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusPillClass(
                    vessel.status
                  )}`}
                >
                  {vessel.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/manage-pelayaran/buat"
              className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>+ Buat Jadwal</span>
            </Link>
            <Link
              href={`/data-kapal/${vessel.id}/edit`}
              className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <span>Edit Kapal</span>
            </Link>
          </div>
        </div>

        {/* Hero Summary Card */}
        <section className="rounded-[16px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-5 items-center">
          <div className="relative rounded-[12px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[156px] flex items-center justify-center">
            <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                  vessel.status
                )}`}
              >
                {vessel.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1463FF] border border-[#D8E7FF] text-[10.5px] font-semibold">
                Aktif
              </span>
            </div>
            {vessel.photoUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={vessel.photoUrl}
                  alt={vessel.name}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/20 via-transparent to-[#0F172A]/10 pointer-events-none"
                />
              </>
            ) : (
              <div className="w-[215px] translate-y-1">
                <ShipIllustration />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
              <span className="inline-flex flex-col w-4 h-3 rounded-[2px] overflow-hidden border border-[#E2E8F0] shrink-0">
                <span className="h-1/2 bg-[#DC2626]" />
                <span className="h-1/2 bg-white" />
              </span>
              <span>
                {vessel.flag} · Kapal {vessel.vesselType.toLowerCase()} ·{" "}
                {vessel.gearType}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: "No. Registrasi", value: vessel.id },
                { label: "Tanda Selar", value: vessel.tandaSelar },
                { label: "Call Sign", value: vessel.callSign },
                { label: "MMSI", value: vessel.mmsi },
                {
                  label: "IMO",
                  value: vessel.imo || "- (kapal < 100 GT)",
                },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10.5px] text-[#94A3B8]">{item.label}</p>
                  <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-3 border-t border-[#F1F5F9]">
              {[
                { label: "Gross Tonnage", value: `${vessel.gt} GT` },
                {
                  label: "Panjang (LOA)",
                  value: `${formatDecimalId(vessel.lengthM)} m`,
                },
                {
                  label: "Lebar",
                  value: `${formatDecimalId(vessel.widthM)} m`,
                },
                {
                  label: "Sarat maks",
                  value: `${formatDecimalId(vessel.maxDraftM)} m`,
                },
                { label: "Tahun dibuat", value: String(vessel.yearBuilt) },
                { label: "Awak maks", value: `${vessel.maxCrew} orang` },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10.5px] text-[#94A3B8]">{item.label}</p>
                  <p className="text-[14.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6 Tab Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`h-[34px] px-4 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]"
                    : "bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT */}
        {activeTab === "ringkasan" && (
          <div
            key="tab-ringkasan"
            className="animate-tab-switch grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_330px] gap-4 items-start"
          >
            {/* LEFT COLUMN */}
            <div className="space-y-4">
              {/* Data Kapal 3-column table */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Data Kapal
                </h2>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Data induk kapal, dasar untuk jadwal dan izin berlayar
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                  {[
                    { heading: "IDENTITAS", rows: identityRows },
                    { heading: "DIMENSI DAN KAPASITAS", rows: dimensionRows },
                    { heading: "PERMESINAN DAN PERALATAN", rows: engineRows },
                  ].map((col) => (
                    <div key={col.heading}>
                      <p className="text-[10px] font-bold tracking-wider uppercase text-[#1463FF] mb-2.5">
                        {col.heading}
                      </p>
                      <div className="divide-y divide-[#F1F5F9]">
                        {col.rows.map((r) => (
                          <div
                            key={r.label}
                            className="py-1.5 flex items-center justify-between gap-2 text-[11.5px]"
                          >
                            <span className="text-[#94A3B8]">{r.label}</span>
                            <span className="font-bold text-[#0F172A] text-right tabular-nums">
                              {r.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Riwayat Pelayaran Terakhir */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[14px] font-bold text-[#0F172A]">
                    Riwayat Pelayaran Terakhir
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("riwayat")}
                    className="text-[11.5px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                  >
                    Lihat semua →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                        <th className="py-2 pr-3">JADWAL</th>
                        <th className="py-2 px-3">TANGGAL</th>
                        <th className="py-2 px-3">ZONA</th>
                        <th className="py-2 px-3">NAHKODA</th>
                        <th className="py-2 px-3">TANGKAPAN</th>
                        <th className="py-2 pl-3 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                      {vessel.voyages.map((voy) => (
                        <tr
                          key={`${voy.scheduleId}-${voy.dateRange}`}
                          className="hover:bg-[#FAFBFD]"
                        >
                          <td className="py-2.5 pr-3 font-bold text-[#0F172A] whitespace-nowrap">
                            <Link
                              href={`/manage-pelayaran/${voy.scheduleId}`}
                              className="hover:text-[#1463FF] transition-colors"
                            >
                              {voy.scheduleId}
                            </Link>
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                            {voy.dateRange}
                          </td>
                          <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">
                            {voy.zone}
                          </td>
                          <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">
                            {voy.skipper}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-[#0F172A] whitespace-nowrap tabular-nums">
                            {voy.catchKg}
                          </td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                                voy.status === "Selesai"
                                  ? "bg-[#EEF4FF] text-[#1463FF]"
                                  : voy.status === "Berlayar · SOS"
                                    ? "bg-[#FEE2E2] text-[#DC2626]"
                                    : "bg-[#F1F5F9] text-[#475569]"
                              }`}
                            >
                              {voy.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Awak Terdaftar */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[14px] font-bold text-[#0F172A]">
                    Awak Terdaftar
                  </h2>
                  <Link
                    href="/manajemen-akun"
                    className="text-[11.5px] font-semibold text-[#1463FF] hover:underline"
                  >
                    Kelola di Manajemen Akun →
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11.5px] font-bold flex items-center justify-center shrink-0">
                      {vessel.skipperInitials}
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                        {vessel.skipperName}
                      </p>
                      <p className="text-[11px] text-[#94A3B8]">
                        Nahkoda · {vessel.skipperCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {vessel.crewInitials.map((ini) => (
                      <span
                        key={ini}
                        className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10px] font-bold flex items-center justify-center"
                      >
                        {ini}
                      </span>
                    ))}
                  </div>

                  <div>
                    <p className="text-[12px] font-bold text-[#0F172A]">
                      {vessel.crewInitials.length} Kru
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      {vessel.crewSummary}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-4">
              {/* Posisi Terakhir */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Posisi Terakhir
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                      vessel.status
                    )}`}
                  >
                    {vessel.status}
                  </span>
                </div>

                <Link
                  href="/live-maps"
                  className="block relative rounded-[12px] overflow-hidden h-[118px] bg-[#071D52] border border-[#10307A] group"
                >
                  <svg
                    viewBox="0 0 320 120"
                    className="w-full h-full"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="vessel-mini-sea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#082464" />
                        <stop offset="100%" stopColor="#04153D" />
                      </linearGradient>
                    </defs>
                    <rect width="320" height="120" fill="url(#vessel-mini-sea)" />
                    <path
                      d="M0 16 Q60 6 125 22 T250 18 L320 12 L320 0 L0 0 Z"
                      fill="#0D2F7A"
                    />
                    <path
                      d="M0 44 Q90 36 180 56 T320 42"
                      fill="none"
                      stroke="#1E4DB7"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                      opacity="0.7"
                    />
                    <circle
                      cx="134"
                      cy="42"
                      r="18"
                      fill="#1463FF"
                      opacity="0.22"
                    />
                    <circle
                      cx="134"
                      cy="42"
                      r="6"
                      fill="#1463FF"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x="185"
                      y="15"
                      fill="#93C5FD"
                      fontSize="9"
                      fontWeight="600"
                    >
                      Pel. Cilacap
                    </text>
                  </svg>
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-[7px] bg-[#041132]/85 text-white text-[10.5px] font-semibold backdrop-blur-sm">
                    {vessel.lastPosition.locationLabel}
                  </span>
                </Link>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Koordinat</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {vessel.lastPosition.coords}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Kecepatan</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {vessel.lastPosition.speedKn} knot
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Update terakhir</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {vessel.lastPosition.updatedLabel}
                    </span>
                  </div>
                </div>
              </section>

              {/* Perangkat Pelacak */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Perangkat Pelacak
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                    {vessel.tracker.status}
                  </span>
                </div>

                <div className="space-y-2 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">ID perangkat</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {vessel.tracker.deviceId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#94A3B8]">Baterai</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1463FF]"
                          style={{ width: `${vessel.tracker.batteryPct}%` }}
                        />
                      </div>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {vessel.tracker.batteryPct}%
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Sinyal terakhir</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {vessel.tracker.lastSignal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Dipasang</span>
                    <span className="font-bold text-[#0F172A]">
                      {vessel.tracker.installedDate}
                    </span>
                  </div>
                </div>
              </section>

              {/* Dokumen dan Izin */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Dokumen dan Izin
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("dokumen")}
                    className="text-[11.5px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                  >
                    Kelola →
                  </button>
                </div>

                <div className="space-y-2.5">
                  {vessel.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-[8px] bg-[#EEF4FF] text-[#1463FF] inline-flex items-center justify-center shrink-0">
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                            <path d="M14 2v6h6" />
                          </svg>
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11.5px] font-bold text-[#0F172A] truncate">
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">
                            {doc.expiryNote}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                          doc.status === "Valid"
                            ? "bg-[#EEF4FF] text-[#1463FF]"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "spesifikasi" && (
          <section
            key="tab-spesifikasi"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <h2 className="text-[15px] font-bold text-[#0F172A] mb-4">
              Spesifikasi Teknis Lengkap · {vessel.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { heading: "IDENTITAS & REGISTRASI", rows: identityRows },
                { heading: "DIMENSI & KAPASITAS", rows: dimensionRows },
                {
                  heading: "PERMESINAN & NAVIGASI",
                  rows: [
                    ...engineRows,
                    {
                      label: "Radar / AIS",
                      value: vessel.equipment.radarAis ? "Ada" : "Tidak ada",
                    },
                  ],
                },
              ].map((group) => (
                <div key={group.heading}>
                  <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#1463FF] mb-2.5">
                    {group.heading}
                  </p>
                  <div className="divide-y divide-[#F1F5F9]">
                    {group.rows.map((row) => (
                      <div
                        key={row.label}
                        className="py-2 flex items-center justify-between text-[12px]"
                      >
                        <span className="text-[#64748B]">{row.label}</span>
                        <span className="font-bold text-[#0F172A]">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "dokumen" && (
          <section
            key="tab-dokumen"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Dokumen dan Izin Kapal
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Masa berlaku dipantau otomatis 60 hari sebelum habis.
                </p>
              </div>
              <Link
                href={`/data-kapal/${vessel.id}/edit`}
                className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold"
              >
                Perbarui Dokumen
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2 pr-3">DOKUMEN</th>
                    <th className="py-2 px-3">NOMOR</th>
                    <th className="py-2 px-3">BERLAKU S/D</th>
                    <th className="py-2 pl-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                  {vessel.documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="py-3 pr-3 font-bold text-[#0F172A]">
                        {doc.name}
                      </td>
                      <td className="py-3 px-3 text-[#475569] tabular-nums">
                        {doc.number}
                      </td>
                      <td className="py-3 px-3 text-[#475569]">
                        {doc.expiryNote}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            doc.status === "Valid"
                              ? "bg-[#EEF4FF] text-[#1463FF]"
                              : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "pelacak" && (
          <section
            key="tab-pelacak"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <div className="space-y-3">
              <h2 className="text-[15px] font-bold text-[#0F172A]">
                Detail Perangkat Pelacak
              </h2>
              <div className="divide-y divide-[#F1F5F9] text-[12.5px]">
                {[
                  { label: "ID Perangkat", value: vessel.tracker.deviceId },
                  { label: "Status Koneksi", value: vessel.tracker.status },
                  { label: "Baterai", value: `${vessel.tracker.batteryPct}%` },
                  { label: "Sinyal Terakhir", value: vessel.tracker.lastSignal },
                  {
                    label: "Tanggal Pemasangan",
                    value: vessel.tracker.installedDate,
                  },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="py-2.5 flex items-center justify-between"
                  >
                    <span className="text-[#64748B]">{r.label}</span>
                    <span className="font-bold text-[#0F172A]">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="text-[15px] font-bold text-[#0F172A]">
                Akses Pemantauan Langsung
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Posisi terakhir: {vessel.lastPosition.locationLabel} (
                {vessel.lastPosition.coords}).
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/live-maps"
                  className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold"
                >
                  Buka di Live Maps
                </Link>
                <Link
                  href="/radar-kapal"
                  className="px-4 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[12px] font-semibold"
                >
                  Lihat di Radar
                </Link>
              </div>
            </div>
          </section>
        )}

        {activeTab === "riwayat" && (
          <section
            key="tab-riwayat"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-[#0F172A]">
                Semua Riwayat Pelayaran · {vessel.name}
              </h2>
              <Link
                href="/manage-pelayaran"
                className="text-[12px] font-semibold text-[#1463FF] hover:underline"
              >
                Buka Manajemen Pelayaran →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2 pr-3">JADWAL</th>
                    <th className="py-2 px-3">TANGGAL</th>
                    <th className="py-2 px-3">ZONA</th>
                    <th className="py-2 px-3">NAHKODA</th>
                    <th className="py-2 px-3">TANGKAPAN</th>
                    <th className="py-2 pl-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                  {vessel.voyages.map((voy) => (
                    <tr key={`${voy.scheduleId}-${voy.dateRange}`}>
                      <td className="py-3 pr-3 font-bold text-[#1463FF]">
                        <Link href={`/manage-pelayaran/${voy.scheduleId}`}>
                          {voy.scheduleId}
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-[#64748B]">
                        {voy.dateRange}
                      </td>
                      <td className="py-3 px-3 text-[#334155]">{voy.zone}</td>
                      <td className="py-3 px-3 text-[#334155]">
                        {voy.skipper}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A]">
                        {voy.catchKg}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                          {voy.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "awak" && (
          <section
            key="tab-awak"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Susunan Awak Kapal · {vessel.name}
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  1 Nahkoda · {vessel.crewInitials.length} Kru (maksimal{" "}
                  {vessel.maxCrew} orang)
                </p>
              </div>
              <Link
                href="/manajemen-akun"
                className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold"
              >
                Kelola di Manajemen Akun
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="rounded-[12px] border border-[#D8E7FF] bg-[#F8FBFF] p-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#1463FF] text-white text-[11.5px] font-bold flex items-center justify-center shrink-0">
                  {vessel.skipperInitials}
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    {vessel.skipperName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Nahkoda · {vessel.skipperCode}
                  </p>
                </div>
              </div>
              {vessel.crewInitials.map((ini, idx) => (
                <div
                  key={ini}
                  className="rounded-[12px] border border-[#E5EAF2] bg-white p-3 flex items-center gap-3"
                >
                  <span className="w-9 h-9 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11.5px] font-bold flex items-center justify-center shrink-0">
                    {ini}
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Kru Kapal #{idx + 1} ({ini})
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {idx === 0
                        ? "Juru Mesin"
                        : idx === 1
                          ? "Juru Mudi"
                          : "ABK"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AdminShell>
  );
}

export default function VesselDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Data Kapal"
          activeHref="/data-kapal"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail kapal...
          </div>
        </AdminShell>
      }
    >
      <VesselDetailContent />
    </Suspense>
  );
}
