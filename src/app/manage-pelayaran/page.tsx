"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  CALENDAR_DAYS,
  INITIAL_SCHEDULES,
  type ScheduleStatus,
} from "@/components/schedule-data";
import { TrawlerBoatSvg } from "@/components/schedule-route-map";

type StatusTab =
  | "semua"
  | "draf"
  | "menunggu"
  | "terjadwal"
  | "berlayar"
  | "selesai";

type ViewMode = "tabel" | "kalender" | "kapal";

function statusPillClass(status: ScheduleStatus): string {
  switch (status) {
    case "Berlayar · SOS":
      return "bg-[#FEE2E2] text-[#DC2626]";
    case "Berlayar":
      return "bg-[#EEF4FF] text-[#1D4ED8]";
    case "Menunggu konfirmasi":
      return "bg-[#EFF6FF] text-[#1D4ED8]";
    case "Terjadwal":
      return "bg-[#EEF4FF] text-[#1D4ED8]";
    case "Tanpa sinyal":
      return "bg-[#F1F5F9] text-[#475569]";
    case "Selesai":
      return "bg-[#F1F5F9] text-[#475569]";
    default:
      return "bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]";
  }
}

function ganttBarClass(status: ScheduleStatus): string {
  switch (status) {
    case "Berlayar · SOS":
      return "bg-[#DC2626] text-white shadow-[0_2px_8px_rgba(220,38,38,0.28)]";
    case "Berlayar":
      return "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]";
    case "Tanpa sinyal":
      return "bg-[#94A3B8] text-white";
    case "Terjadwal":
      return "bg-[#EBF3FF] text-[#1D4ED8] border border-[#BFD6FF]";
    case "Menunggu konfirmasi":
      return "bg-white text-[#1D4ED8] border border-dashed border-[#60A5FA]";
    default:
      return "bg-[#F8FAFC] text-[#64748B] border border-dashed border-[#CBD5E1]";
  }
}

const CALENDAR_SHIPS = [
  { name: "KM Samudra Jaya", skipper: "Budi Santoso" },
  { name: "KM Bahari 07", skipper: "Hadi Prasetyo" },
  { name: "KM Mutiara", skipper: "Rizal Hidayat" },
  { name: "KM Nusantara", skipper: "Anwar Saputra" },
  { name: "KM Laut Biru", skipper: "Dedi Kurniawan" },
  { name: "KM Cahaya Timur", skipper: "Joko Prasetyo" },
];

export default function ManagePelayaranPage() {
  const [statusTab, setStatusTab] = useState<StatusTab>("semua");
  const [viewMode, setViewMode] = useState<ViewMode>("tabel");
  const [search, setSearch] = useState<string>("");
  const [shipFilter, setShipFilter] = useState<string>("Semua Kapal");
  const [zoneFilter, setZoneFilter] = useState<string>("Semua Zona");
  const [monthFilter, setMonthFilter] = useState<string>("Desember 2026");
  const [page, setPage] = useState<number>(1);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    return INITIAL_SCHEDULES.filter((item) => {
      if (statusTab === "draf" && item.status !== "Draf") return false;
      if (statusTab === "menunggu" && item.status !== "Menunggu konfirmasi")
        return false;
      if (statusTab === "terjadwal" && item.status !== "Terjadwal") return false;
      if (
        statusTab === "berlayar" &&
        !["Berlayar", "Berlayar · SOS", "Tanpa sinyal"].includes(item.status)
      )
        return false;
      if (statusTab === "selesai" && item.status !== "Selesai") return false;
      if (shipFilter !== "Semua Kapal" && item.shipName !== shipFilter)
        return false;
      if (zoneFilter !== "Semua Zona" && item.zoneKey !== zoneFilter)
        return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.id.toLowerCase().includes(q) ||
          item.shipName.toLowerCase().includes(q) ||
          item.skipperName.toLowerCase().includes(q) ||
          item.zone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [statusTab, shipFilter, zoneFilter, search]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function handleExportCsv() {
    const header = [
      "ID Jadwal",
      "Kapal",
      "GT",
      "Zona",
      "Berangkat",
      "Kembali",
      "Nahkoda",
      "Konfirmasi",
      "Status",
    ];
    const rows = filtered.map((r) => [
      r.id,
      r.shipName,
      r.gtNumber,
      r.zone,
      r.departLabel,
      r.returnLabel,
      r.skipperName,
      r.confirmationText,
      r.status,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "manajemen-pelayaran.csv";
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Berhasil mengekspor ${filtered.length} jadwal pelayaran (CSV).`);
  }

  return (
    <AdminShell
      title="Manajemen Pelayaran"
      activeHref="/manage-pelayaran"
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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
              Manajemen Pelayaran
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-1">
              Atur jadwal berlayar, pilih Nahkoda dan Kru terdaftar, lalu kirim
              penugasan lewat email.
            </p>
          </div>

          <Link
            href="/manage-pelayaran/buat"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12.5px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
          >
            <span>+ Buat Jadwal</span>
          </Link>
        </div>

        {/* 4 KPI Summary Cards */}
        <section className="stagger-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#1463FF] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                >
                  <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
                  <path d="M12 4.5v11" />
                  <path d="M12 5.5l6.5 7.5H12" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  10
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Jadwal Bulan Ini
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              Desember 2026
            </span>
          </div>

          <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#1463FF] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  2
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Menunggu Konfirmasi
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              penugasan belum lengkap
            </span>
          </div>

          <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#1463FF] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                >
                  <rect x="4" y="4" width="16" height="16" rx="3" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  2
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Terjadwal</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              7 hari ke depan
            </span>
          </div>

          <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[#EFF6FF] text-[#1463FF] flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="w-5 h-5"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 12l5-5" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  4
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Sedang Berlayar
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              1 SOS aktif
            </span>
          </div>
        </section>

        {/* Search & Filter Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari ID jadwal, kapal, atau Nahkoda..."
              className="w-full h-[38px] pl-10 pr-3.5 rounded-[10px] bg-white border border-[#E2E8F0] text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <select
            value={shipFilter}
            onChange={(e) => {
              setShipFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter kapal"
            className="h-[38px] px-3 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
          >
            <option value="Semua Kapal">Semua Kapal</option>
            {CALENDAR_SHIPS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => {
              setZoneFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter zona"
            className="h-[38px] px-3 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
          >
            <option value="Semua Zona">Semua Zona</option>
            <option value="Zona A">Zona A · Selatan</option>
            <option value="Zona B">Zona B · Barat</option>
            <option value="Zona C">Zona C · Timur</option>
          </select>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter bulan"
            className="h-[38px] px-3 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
          >
            <option value="Desember 2026">Desember 2026</option>
            <option value="November 2026">November 2026</option>
          </select>
        </div>

        {/* Status Tabs + View Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "semua", label: "Semua (10)" },
                { key: "draf", label: "Draf (1)" },
                { key: "menunggu", label: "Menunggu Konfirmasi (2)" },
                { key: "terjadwal", label: "Terjadwal (2)" },
                { key: "berlayar", label: "Berlayar (4)" },
                { key: "selesai", label: "Selesai (1)" },
              ] as { key: StatusTab; label: string }[]
            ).map((tab) => {
              const active = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatusTab(tab.key);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1463FF] text-white shadow-[0_2px_6px_rgba(20,99,255,0.28)]"
                      : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-[10px] bg-white border border-[#E2E8F0] p-1">
            {(
              [
                { key: "tabel", label: "Tabel" },
                { key: "kalender", label: "Kalender" },
                { key: "kapal", label: "Per Kapal" },
              ] as { key: ViewMode; label: string }[]
            ).map((v) => {
              const active = viewMode === v.key;
              return (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setViewMode(v.key)}
                  className={`px-3 py-1 rounded-[7px] text-[12px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#EEF4FF] text-[#1463FF]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= VIEW CONTENT ================= */}
        <div key={`${viewMode}-${statusTab}`} className="animate-tab-switch space-y-4">
          {/* ---------- VIEW 1: TABEL ---------- */}
          {viewMode === "tabel" && (
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
                <p className="text-[12px] text-[#64748B]">
                  Menampilkan {(safePage - 1) * pageSize + 1}-
                  {Math.min(safePage * pageSize, filtered.length)} dari{" "}
                  {filtered.length} jadwal
                </p>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5"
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
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      <th className="py-2.5 pl-4 pr-2 w-8">
                        <span className="sr-only">Pilih</span>
                      </th>
                      <th className="py-2.5 px-2">Jadwal</th>
                      <th className="py-2.5 px-3">Kapal</th>
                      <th className="py-2.5 px-3">Zona dan Rute</th>
                      <th className="py-2.5 px-3">Berangkat → Kembali</th>
                      <th className="py-2.5 px-3">Nahkoda</th>
                      <th className="py-2.5 px-3">Kru</th>
                      <th className="py-2.5 px-3">Konfirmasi</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 pl-3 pr-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {paged.map((item) => {
                      const pct = Math.round(
                        (item.confirmedCount / item.totalCrew) * 100
                      );
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FAFBFD] transition-colors"
                        >
                          <td className="py-3 pl-4 pr-2">
                            <input
                              type="checkbox"
                              aria-label={`Pilih jadwal ${item.id}`}
                              className="w-3.5 h-3.5 rounded border-[#CBD5E1] accent-[#1463FF]"
                            />
                          </td>
                          <td className="py-3 px-2 whitespace-nowrap">
                            <Link
                              href={`/manage-pelayaran/${item.id}`}
                              className="font-bold text-[#0F172A] hover:text-[#1463FF]"
                            >
                              {item.id}
                            </Link>
                            <p className="text-[10.5px] text-[#94A3B8]">
                              {item.createdDate}
                            </p>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-7 rounded-[7px] bg-[#F1F6FF] border border-[#E2ECFF] flex items-center justify-center shrink-0">
                                <TrawlerBoatSvg className="w-9 h-5" />
                              </div>
                              <div>
                                <p className="font-bold text-[#0F172A] leading-tight">
                                  {item.shipName}
                                </p>
                                <p className="text-[10.5px] text-[#94A3B8]">
                                  {item.gtNumber}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <p className="font-semibold text-[#0F172A]">
                              {item.zone}
                            </p>
                            <p className="text-[10.5px] text-[#94A3B8]">
                              {item.routeSummary}
                            </p>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                            <p className="font-semibold text-[#0F172A]">
                              {item.departLabel}
                            </p>
                            <p className="text-[10.5px] text-[#94A3B8]">
                              → {item.returnLabel}
                            </p>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                                {item.skipperInitials}
                              </span>
                              <span className="font-semibold text-[#0F172A]">
                                {item.skipperName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="flex items-center -space-x-1">
                              {item.crewChips.map((chip) => (
                                <span
                                  key={chip}
                                  className="w-6 h-6 rounded-full bg-[#EEF4FF] border border-white text-[#1D4ED8] text-[9px] font-bold flex items-center justify-center"
                                >
                                  {chip}
                                </span>
                              ))}
                              <span className="w-6 h-6 rounded-full bg-[#F1F5F9] border border-white text-[#475569] text-[9px] font-bold flex items-center justify-center">
                                +{item.crewExtraCount}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap min-w-[100px]">
                            <p
                              className={`text-[11px] font-semibold ${
                                item.status === "Menunggu konfirmasi"
                                  ? "text-[#1463FF]"
                                  : item.status === "Draf"
                                    ? "text-[#94A3B8]"
                                    : "text-[#0F172A]"
                              }`}
                            >
                              {item.confirmationText}
                            </p>
                            <div className="w-20 h-1.5 rounded-full bg-[#E2E8F0] mt-1 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  item.status === "Menunggu konfirmasi"
                                    ? "bg-[#1463FF]"
                                    : "bg-[#94A3B8]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusPillClass(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`/manage-pelayaran/${item.id}`}
                                title="Lihat detail jadwal"
                                className="w-7 h-7 rounded-[7px] hover:bg-[#EEF4FF] text-[#475569] hover:text-[#1463FF] inline-flex items-center justify-center transition-colors"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  className="w-3.5 h-3.5"
                                >
                                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                                  <circle cx="12" cy="12" r="2.5" />
                                </svg>
                              </Link>
                              <Link
                                href="/manage-pelayaran/buat"
                                title="Ubah jadwal"
                                className="w-7 h-7 rounded-[7px] hover:bg-[#EEF4FF] text-[#475569] hover:text-[#1463FF] inline-flex items-center justify-center transition-colors"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  className="w-3.5 h-3.5"
                                >
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                              </Link>
                              <Link
                                href={`/manage-pelayaran/${item.id}/kirim`}
                                title="Kirim penugasan"
                                className="w-7 h-7 rounded-[7px] hover:bg-[#EEF4FF] text-[#475569] hover:text-[#1463FF] inline-flex items-center justify-center transition-colors"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  className="w-3.5 h-3.5"
                                >
                                  <path d="m22 2-7 20-4-9-9-4Z" />
                                  <path d="M22 2 11 13" />
                                </svg>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-4 py-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px] text-[#64748B]">
                <span>
                  Halaman {safePage} dari {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`w-7 h-7 rounded-[7px] text-[12px] font-semibold cursor-pointer ${
                          p === safePage
                            ? "bg-[#1463FF] text-white"
                            : "bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ---------- VIEW 2: KALENDER 14 HARI ---------- */}
          {viewMode === "kalender" && (
            <>
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      Jadwal 14 Hari
                    </h2>
                    <p className="text-[11.5px] text-[#64748B]">
                      12 - 25 Desember 2026 · garis biru menandai hari ini
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setToast("Menampilkan rentang 14 hari sebelumnya.")
                      }
                      className="w-7 h-7 rounded-[7px] border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] flex items-center justify-center cursor-pointer"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setToast("Kembali ke hari ini (12 Des 2026).")}
                      className="px-3 h-7 rounded-[7px] border border-[#E2E8F0] text-[11.5px] font-semibold text-[#1463FF] hover:bg-[#F1F6FF] cursor-pointer"
                    >
                      Hari ini
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setToast("Menampilkan rentang 14 hari berikutnya.")
                      }
                      className="w-7 h-7 rounded-[7px] border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] flex items-center justify-center cursor-pointer"
                    >
                      ›
                    </button>
                  </div>
                </div>

                {/* Gantt Timeline Grid */}
                <div className="overflow-x-auto">
                  <div className="min-w-[820px]">
                    {/* Day Header */}
                    <div className="grid grid-cols-[175px_repeat(14,minmax(0,1fr))] border-b border-[#EDF2F7] pb-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-end">
                        Kapal
                      </div>
                      {CALENDAR_DAYS.map((d) => (
                        <div
                          key={d.num}
                          className={`text-center py-1 rounded-t-[8px] ${
                            d.today ? "bg-[#EFF6FF]" : ""
                          }`}
                        >
                          <p
                            className={`text-[10px] font-semibold ${
                              d.today ? "text-[#1463FF]" : "text-[#94A3B8]"
                            }`}
                          >
                            {d.day}
                          </p>
                          <p
                            className={`text-[12px] font-bold ${
                              d.today ? "text-[#1463FF]" : "text-[#0F172A]"
                            }`}
                          >
                            {d.num}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Vessel Rows */}
                    <div className="relative divide-y divide-[#F1F5F9]">
                      {CALENDAR_SHIPS.map((ship) => {
                        const bars = INITIAL_SCHEDULES.filter(
                          (s) => s.shipName === ship.name && s.calSpan > 0
                        );
                        return (
                          <div
                            key={ship.name}
                            className="grid grid-cols-[175px_repeat(14,minmax(0,1fr))] items-center min-h-[52px] relative"
                          >
                            <div className="flex items-center gap-2 pr-2 py-2">
                              <div className="w-9 h-6 rounded-[6px] bg-[#F1F6FF] border border-[#E2ECFF] flex items-center justify-center shrink-0">
                                <TrawlerBoatSvg className="w-8 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11.5px] font-bold text-[#0F172A] truncate">
                                  {ship.name}
                                </p>
                                <p className="text-[10px] text-[#94A3B8] truncate">
                                  {ship.skipper}
                                </p>
                              </div>
                            </div>

                            {CALENDAR_DAYS.map((d) => (
                              <div
                                key={`${ship.name}-${d.num}`}
                                className={`h-full border-l border-[#F1F5F9] ${
                                  d.today ? "bg-[#EFF6FF]/65 relative" : ""
                                }`}
                              >
                                {d.today && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute left-1/2 top-0 bottom-0 w-[1.5px] bg-[#1463FF]/75"
                                  />
                                )}
                              </div>
                            ))}

                            {/* Overlay Gantt Bars */}
                            <div className="absolute left-[175px] right-0 inset-y-0 pointer-events-none">
                              {bars.map((bar) => {
                                const leftPct = (bar.calStartIdx / 14) * 100;
                                const widthPct = (bar.calSpan / 14) * 100;
                                return (
                                  <Link
                                    key={bar.id}
                                    href={`/manage-pelayaran/${bar.id}`}
                                    style={{
                                      left: `calc(${leftPct}% + 4px)`,
                                      width: `calc(${widthPct}% - 8px)`,
                                    }}
                                    className={`pointer-events-auto absolute top-1/2 -translate-y-1/2 h-[30px] px-2.5 rounded-[8px] text-[10.5px] font-semibold flex items-center truncate transition-transform hover:scale-[1.02] ${ganttBarClass(
                                      bar.status
                                    )}`}
                                  >
                                    {bar.calLabel}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap items-center gap-4 pt-3 mt-2 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded bg-[#1463FF]" />
                        Berlayar
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded bg-[#DC2626]" />
                        SOS
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded bg-[#94A3B8]" />
                        Tanpa sinyal
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded bg-[#EBF3FF] border border-[#BFD6FF]" />
                        Terjadwal
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded border border-dashed border-[#60A5FA]" />
                        Menunggu konfirmasi
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-2 rounded border border-dashed border-[#CBD5E1]" />
                        Draf
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Bottom 2-Col: Perlu Tindakan & Ketersediaan 16 Desember */}
              <div className="stagger-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                      Perlu Tindakan
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold">
                      3
                    </span>
                  </div>
                  <div className="divide-y divide-[#F1F5F9]">
                    <div className="py-2.5 first:pt-0 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          JDW-0045 · KM Laut Biru
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          2 orang belum menjawab · batas 15 Des 18.00
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setToast("Pengingat konfirmasi dikirim ke kru KM Laut Biru.")
                        }
                        className="px-3 py-1.5 rounded-[8px] border border-[#DCE4F0] text-[11.5px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] cursor-pointer"
                      >
                        Ingatkan
                      </button>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          JDW-0048 · KM Mutiara
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          3 dari 7 sudah menerima · Kru pengganti diperlukan
                        </p>
                      </div>
                      <Link
                        href="/manage-pelayaran/JDW-0048"
                        className="px-3 py-1.5 rounded-[8px] border border-[#DCE4F0] text-[11.5px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF]"
                      >
                        Pilih Pengganti
                      </Link>
                    </div>
                    <div className="py-2.5 last:pb-0 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          JDW-0046 · KM Cahaya Timur
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Draf belum dikirim · berangkat 16 Des 05.00
                        </p>
                      </div>
                      <Link
                        href="/manage-pelayaran/JDW-0046/kirim"
                        className="px-3 py-1.5 rounded-[8px] border border-[#DCE4F0] text-[11.5px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF]"
                      >
                        Kirim
                      </Link>
                    </div>
                  </div>
                </section>

                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4">
                  <h3 className="text-[13.5px] font-bold text-[#0F172A] mb-3">
                    Ketersediaan 16 Desember
                  </h3>
                  <div className="divide-y divide-[#F1F5F9]">
                    {[
                      {
                        ship: "KM Laut Biru",
                        note: "Sudah dijadwalkan · JDW-0045",
                        ready: false,
                      },
                      {
                        ship: "KM Cahaya Timur",
                        note: "Draf JDW-0046",
                        ready: false,
                      },
                      {
                        ship: "KM Bahari 07",
                        note: "Tersedia · kembali 13 Des",
                        ready: true,
                      },
                      {
                        ship: "KM Mutiara",
                        note: "Tersedia · jadwal berikutnya 19 Des",
                        ready: true,
                      },
                    ].map((row) => (
                      <div
                        key={row.ship}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-[12.5px] font-bold text-[#0F172A] w-32 shrink-0">
                            {row.ship}
                          </span>
                          <span className="text-[11.5px] text-[#64748B] truncate">
                            {row.note}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            row.ready
                              ? "bg-[#EEF4FF] text-[#1D4ED8]"
                              : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {row.ready ? "Siap" : "Terpakai"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* ---------- VIEW 3: PER KAPAL ---------- */}
          {viewMode === "kapal" && (
            <div className="stagger-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CALENDAR_SHIPS.map((ship) => {
                const shipSchedules = INITIAL_SCHEDULES.filter(
                  (s) => s.shipName === ship.name
                );
                const latest = shipSchedules[0];
                return (
                  <article
                    key={ship.name}
                    className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-12 h-8 rounded-[8px] bg-[#F1F6FF] border border-[#E2ECFF] flex items-center justify-center shrink-0">
                          <TrawlerBoatSvg className="w-10 h-6" />
                        </div>
                        <div>
                          <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                            {ship.name}
                          </h3>
                          <p className="text-[11px] text-[#64748B]">
                            Nahkoda {ship.skipper}
                          </p>
                        </div>
                      </div>
                      {latest && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                            latest.status
                          )}`}
                        >
                          {latest.status}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5 border-t border-[#F1F5F9] pt-2.5">
                      {shipSchedules.map((sc) => (
                        <Link
                          key={sc.id}
                          href={`/manage-pelayaran/${sc.id}`}
                          className="flex items-center justify-between text-[11.5px] py-1 px-2 rounded-[7px] hover:bg-[#F8FAFC] transition-colors"
                        >
                          <span className="font-bold text-[#0F172A]">
                            {sc.id} · {sc.zoneKey}
                          </span>
                          <span className="text-[#64748B] tabular-nums">
                            {sc.departLabel}
                          </span>
                        </Link>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                      <span className="text-[11px] text-[#94A3B8]">
                        {shipSchedules.length} jadwal bulan ini
                      </span>
                      <Link
                        href="/manage-pelayaran/buat"
                        className="text-[11.5px] font-semibold text-[#1463FF] hover:underline"
                      >
                        + Jadwalkan
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
