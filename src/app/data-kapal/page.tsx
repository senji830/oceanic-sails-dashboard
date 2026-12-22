"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { ShipIllustration } from "@/components/ship-illustration";
import {
  VesselOperationalStatus,
  formatDecimalId,
  getVesselsServerSnapshot,
  getVesselsSnapshot,
  subscribeVessels,
} from "@/components/vessel-data";

type StatusFilter = "Semua" | "Berlayar" | "Di Pelabuhan" | "Dokumen Habis";
type ViewMode = "kartu" | "tabel";

function statusPillClass(status: VesselOperationalStatus): string {
  switch (status) {
    case "Berlayar · SOS":
      return "bg-[#FEE2E2] text-[#DC2626]";
    case "Tanpa sinyal":
      return "bg-[#F1F5F9] text-[#475569]";
    case "Berlayar":
      return "bg-[#EEF4FF] text-[#1D4ED8]";
    default:
      return "bg-white/95 text-[#1463FF] border border-[#DCE8FF]";
  }
}

export default function DataKapalPage() {
  const vessels = useSyncExternalStore(
    subscribeVessels,
    getVesselsSnapshot,
    getVesselsServerSnapshot
  );
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Semua Jenis");
  const [gearFilter, setGearFilter] = useState("Semua Alat Tangkap");
  const [statusDropdown, setStatusDropdown] = useState("Semua Status");
  const [activeTab, setActiveTab] = useState<StatusFilter>("Semua");
  const [viewMode, setViewMode] = useState<ViewMode>("kartu");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  const sailingCount = vessels.filter(
    (v) => v.status !== "Di pelabuhan"
  ).length;
  const portCount = vessels.filter(
    (v) => v.status === "Di pelabuhan"
  ).length;
  const expiringCount = vessels.filter((v) => v.docExpiringSoon).length;

  const gearOptions = useMemo(
    () => [
      "Semua Alat Tangkap",
      ...Array.from(new Set(vessels.map((v) => v.gearType))),
    ],
    [vessels]
  );

  const filteredVessels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vessels.filter((v) => {
      if (activeTab === "Berlayar" && v.status === "Di pelabuhan") return false;
      if (activeTab === "Di Pelabuhan" && v.status !== "Di pelabuhan")
        return false;
      if (activeTab === "Dokumen Habis" && !v.docExpiringSoon) return false;
      if (typeFilter !== "Semua Jenis" && v.vesselType !== typeFilter)
        return false;
      if (gearFilter !== "Semua Alat Tangkap" && v.gearType !== gearFilter)
        return false;
      if (statusDropdown !== "Semua Status" && v.status !== statusDropdown)
        return false;
      if (q) {
        const hay = `${v.name} ${v.id} ${v.tandaSelar} ${v.skipperName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vessels, search, typeFilter, gearFilter, statusDropdown, activeTab]);

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleExportCsv() {
    const headers = [
      "No Registrasi",
      "Nama Kapal",
      "Jenis",
      "Alat Tangkap",
      "GT",
      "Dimensi (P x L x D)",
      "Mesin",
      "Nahkoda",
      "Dokumen",
      "Status",
    ];
    const lines = [
      headers.join(","),
      ...filteredVessels.map((v) =>
        [
          v.id,
          `"${v.name}"`,
          `"${v.vesselType}"`,
          `"${v.gearType}"`,
          `${v.gt} GT`,
          `"${formatDecimalId(v.lengthM)} x ${formatDecimalId(v.widthM)} x ${formatDecimalId(v.depthM)} m"`,
          `"${v.enginePowerPk} PK ${v.engineBrand}"`,
          `"${v.skipperName}"`,
          `"${v.docShortBadge}"`,
          `"${v.status}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data-kapal-oceanic-sails.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Data kapal berhasil diekspor ke CSV.");
  }

  return (
    <AdminShell
      title="Data Kapal"
      activeHref="/data-kapal"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
              Data Kapal
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Data induk seluruh kapal terdaftar. Menjadi dasar untuk jadwal,
              izin berlayar, dan pemantauan.
            </p>
          </div>
          <Link
            href="/data-kapal/tambah"
            className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
          >
            <span>+ Tambah Kapal</span>
          </Link>
        </div>

        {/* 4 KPI Cards */}
        <section className="stagger-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[
            {
              value: String(vessels.length),
              label: "Total Kapal",
              meta: "terdaftar",
              icon: (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 16h18l-2 4H5l-2-4Z" />
                  <path d="M6 16v-5h8l3 5" />
                  <path d="M10 11V7" />
                </svg>
              ),
            },
            {
              value: String(sailingCount),
              label: "Sedang Berlayar",
              meta: "1 SOS aktif",
              icon: (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 12l4-4" />
                </svg>
              ),
            },
            {
              value: String(portCount),
              label: "Di Pelabuhan",
              meta: "Dermaga 2 dan 3",
              icon: (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              ),
            },
            {
              value: String(expiringCount),
              label: "Dokumen Segera Habis",
              meta: "dalam 60 hari",
              icon: (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m12 3 9 16H3L12 3Z" />
                  <path d="M12 10v4" />
                  <circle cx="12" cy="16.8" r="0.6" fill="currentColor" />
                </svg>
              ),
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] px-4 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-[10px] bg-[#EEF4FF] text-[#1463FF] inline-flex items-center justify-center shrink-0">
                  {kpi.icon}
                </span>
                <div>
                  <p className="text-[20px] font-bold text-[#0F172A] leading-none tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-[11.5px] text-[#64748B] mt-1">
                    {kpi.label}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#1463FF] whitespace-nowrap">
                {kpi.meta}
              </span>
            </div>
          ))}
        </section>

        {/* Search + Dropdowns Row */}
        <section className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <svg
              className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kapal, nomor registrasi, atau tanda selar..."
              className="w-full h-[38px] pl-9 pr-3 rounded-[10px] bg-white border border-[#E2E8F0] text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter jenis kapal"
            className="h-[38px] px-3 pr-7 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] focus:outline-none focus:border-[#1463FF]"
          >
            <option value="Semua Jenis">Semua Jenis</option>
            <option value="Penangkap ikan">Penangkap ikan</option>
          </select>

          <select
            value={gearFilter}
            onChange={(e) => setGearFilter(e.target.value)}
            aria-label="Filter alat tangkap"
            className="h-[38px] px-3 pr-7 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] focus:outline-none focus:border-[#1463FF]"
          >
            {gearOptions.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={statusDropdown}
            onChange={(e) => setStatusDropdown(e.target.value)}
            aria-label="Filter status kapal"
            className="h-[38px] px-3 pr-7 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] focus:outline-none focus:border-[#1463FF]"
          >
            <option value="Semua Status">Semua Status</option>
            <option value="Di pelabuhan">Di pelabuhan</option>
            <option value="Berlayar">Berlayar</option>
            <option value="Berlayar · SOS">Berlayar · SOS</option>
            <option value="Tanpa sinyal">Tanpa sinyal</option>
          </select>
        </section>

        {/* Status Filter Pills + View Switcher */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "Semua", label: `Semua (${vessels.length})` },
                { key: "Berlayar", label: `Berlayar (${sailingCount})` },
                { key: "Di Pelabuhan", label: `Di Pelabuhan (${portCount})` },
                {
                  key: "Dokumen Habis",
                  label: `Dokumen Habis (${expiringCount})`,
                },
              ] as const
            ).map((tab) => {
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

          <div className="inline-flex items-center p-1 rounded-[10px] bg-white border border-[#E2E8F0]">
            {(
              [
                { key: "kartu", label: "Kartu" },
                { key: "tabel", label: "Tabel" },
              ] as const
            ).map((mode) => {
              const active = viewMode === mode.key;
              return (
                <button
                  key={mode.key}
                  type="button"
                  onClick={() => setViewMode(mode.key)}
                  className={`px-4 py-1.5 rounded-[7px] text-[12px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#EEF4FF] text-[#1463FF]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* CONTENT: KARTU OR TABEL */}
        {viewMode === "kartu" ? (
          <section
            key="kartu-view"
            className="animate-tab-switch stagger-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {filteredVessels.map((v) => (
              <article
                key={v.id}
                className="card-interactive rounded-[16px] bg-white border border-[#E5EAF2] p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3"
              >
                <div>
                  {/* Ship Illustration Banner */}
                  <div className="relative rounded-[12px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[138px] flex items-center justify-center">
                    <span
                      className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                        v.status
                      )}`}
                    >
                      {v.status}
                    </span>
                    <span
                      className={`absolute top-2.5 right-3 z-10 text-[10.5px] font-bold tabular-nums ${
                        v.photoUrl
                          ? "px-2 py-0.5 rounded-full bg-white/90 text-[#334155] shadow-xs"
                          : "text-[#475569]"
                      }`}
                    >
                      {v.id}
                    </span>

                    {v.photoUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={v.photoUrl}
                          alt={v.name}
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/20 via-transparent to-[#0F172A]/20 pointer-events-none"
                        />
                      </>
                    ) : (
                      <div className="w-[185px] translate-y-1">
                        <ShipIllustration />
                      </div>
                    )}

                    <span
                      className={`absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shadow-sm ${
                        v.docExpiringSoon
                          ? "bg-white text-[#334155] border border-[#DCE4F0]"
                          : "bg-white text-[#1463FF] border border-[#D8E7FF]"
                      }`}
                    >
                      {v.docBadge}
                    </span>
                  </div>

                  {/* Vessel Title & Gear */}
                  <div className="mt-3">
                    <h2 className="text-[15.5px] font-bold text-[#0F172A] leading-tight">
                      {v.name}
                    </h2>
                    <p className="text-[11.5px] text-[#64748B] mt-0.5">
                      Kapal penangkap ikan · {v.gearType}
                    </p>
                  </div>

                  {/* 4 Specs Row */}
                  <div className="grid grid-cols-4 gap-2 mt-3 pt-2.5 border-t border-[#F1F5F9]">
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">
                        Gross Tonnage
                      </p>
                      <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                        {v.gt} GT
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Panjang</p>
                      <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                        {formatDecimalId(v.lengthM)} m
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Lebar</p>
                      <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                        {formatDecimalId(v.widthM)} m
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Mesin</p>
                      <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                        {v.enginePowerPk} PK
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer: Skipper + Lihat Detail */}
                <div className="pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                      {v.skipperInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#94A3B8] leading-tight">
                        Nahkoda
                      </p>
                      <p className="text-[12px] font-bold text-[#0F172A] truncate">
                        {v.skipperName}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/data-kapal/${v.id}`}
                    className="px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-all active:scale-[0.97] shrink-0"
                  >
                    Lihat Detail
                  </Link>
                </div>
              </article>
            ))}

            {filteredVessels.length === 0 && (
              <div className="col-span-full rounded-[14px] bg-white border border-[#E5EAF2] p-10 text-center text-[13px] text-[#64748B]">
                Tidak ada kapal yang sesuai dengan filter pencarian.
              </div>
            )}
          </section>
        ) : (
          <section
            key="tabel-view"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] text-[#64748B]">
                Menampilkan 1-{filteredVessels.length} dari {vessels.length}{" "}
                kapal
              </p>
              <button
                type="button"
                onClick={handleExportCsv}
                className="h-[32px] px-3 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
                  <path d="M12 3v12" />
                  <path d="m7 10 5 5 5-5" />
                  <path d="M5 20h14" />
                </svg>
                <span>Ekspor</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFBFD] border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2.5 pl-4 pr-2 w-9">
                      <span className="sr-only">Pilih</span>
                    </th>
                    <th className="py-2.5 px-3">KAPAL</th>
                    <th className="py-2.5 px-3">JENIS · ALAT TANGKAP</th>
                    <th className="py-2.5 px-3">GT</th>
                    <th className="py-2.5 px-3">DIMENSI (P × L × D)</th>
                    <th className="py-2.5 px-3">MESIN</th>
                    <th className="py-2.5 px-3">NAHKODA</th>
                    <th className="py-2.5 px-3">DOKUMEN</th>
                    <th className="py-2.5 px-3">STATUS</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                  {filteredVessels.map((v) => (
                    <tr
                      key={v.id}
                      className="hover:bg-[#FAFBFD] transition-colors"
                    >
                      <td className="py-3 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(v.id)}
                          onChange={() => toggleRow(v.id)}
                          aria-label={`Pilih ${v.name}`}
                          className="w-3.5 h-3.5 rounded border-[#CBD5E1] accent-[#1463FF] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-8 rounded-[8px] bg-[#EAF3FF] border border-[#D8E7FF] flex items-center justify-center shrink-0 overflow-hidden">
                            {v.photoUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={v.photoUrl}
                                alt={v.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-8">
                                <ShipIllustration />
                              </div>
                            )}
                          </div>
                          <div>
                            <Link
                              href={`/data-kapal/${v.id}`}
                              className="font-bold text-[#0F172A] hover:text-[#1463FF] transition-colors"
                            >
                              {v.name}
                            </Link>
                            <p className="text-[10.5px] text-[#94A3B8] tabular-nums">
                              {v.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-semibold text-[#0F172A]">
                          {v.vesselType}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {v.gearType}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {v.gt} GT
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-semibold text-[#0F172A] tabular-nums">
                          {formatDecimalId(v.lengthM)} ×{" "}
                          {formatDecimalId(v.widthM)} ×{" "}
                          {formatDecimalId(v.depthM)} m
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          LOA × lebar × dalam
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-semibold text-[#0F172A] tabular-nums">
                          {v.enginePowerPk} PK
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {v.engineBrand}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                            {v.skipperInitials}
                          </span>
                          <span className="font-semibold text-[#0F172A]">
                            {v.skipperName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            v.docExpiringSoon
                              ? "bg-[#F1F5F9] text-[#475569]"
                              : "bg-[#EEF4FF] text-[#1463FF]"
                          }`}
                        >
                          {v.docShortBadge}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                            v.status
                          )}`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/data-kapal/${v.id}`}
                            title={`Detail ${v.name}`}
                            className="w-7 h-7 rounded-[7px] border border-[#E2E8F0] hover:bg-[#EEF4FF] hover:text-[#1463FF] text-[#475569] inline-flex items-center justify-center transition-colors"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>
                          <Link
                            href={`/data-kapal/${v.id}/edit`}
                            title={`Edit ${v.name}`}
                            className="w-7 h-7 rounded-[7px] border border-[#E2E8F0] hover:bg-[#EEF4FF] hover:text-[#1463FF] text-[#475569] inline-flex items-center justify-center transition-colors"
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
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px] text-[#64748B]">
              <span>Halaman 1 dari 1</span>
              <span className="w-7 h-7 rounded-[7px] bg-[#1463FF] text-white font-bold inline-flex items-center justify-center text-[11.5px]">
                1
              </span>
            </div>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
