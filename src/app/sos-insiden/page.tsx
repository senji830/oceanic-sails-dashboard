"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { LiveMapsCanvas } from "@/components/live-maps-canvas";
import {
  INITIAL_INCIDENTS,
  formatElapsed,
  type IncidentStatus,
  type IncidentType,
} from "@/components/sos-data";

type StatusTab = "semua" | "aktif" | "penanganan" | "selesai";

const DEFAULT_LAYERS = {
  batasWilayah: true,
  zonaBahaya: true,
  rute: true,
  mercusuar: true,
  cuaca: false,
};

function typeBadgeClass(type: IncidentType): string {
  switch (type) {
    case "SOS":
    case "Zona bahaya":
      return "bg-[#FEE2E2] text-[#DC2626]";
    case "Cuaca buruk":
      return "bg-[#E0F2FE] text-[#0369A1]";
    default:
      return "bg-[#F1F5F9] text-[#475569]";
  }
}

function statusBadgeClass(status: IncidentStatus): string {
  switch (status) {
    case "Aktif":
      return "bg-[#FEE2E2] text-[#DC2626]";
    case "Ditangani":
      return "bg-[#EEF4FF] text-[#1D4ED8]";
    default:
      return "bg-[#F1F5F9] text-[#475569]";
  }
}

export default function SosInsidenPage() {
  const [activeTab, setActiveTab] = useState<StatusTab>("semua");
  const [typeFilter, setTypeFilter] = useState<string>("Semua");
  const [periodFilter, setPeriodFilter] = useState<string>("Bulan ini");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [elapsedTick, setElapsedTick] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);

  // Live ticking timer for active SOS banner
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const activeSosIncident = INITIAL_INCIDENTS[0]; // INS-0128 KM Samudra Jaya
  const handlingIncident = INITIAL_INCIDENTS[1]; // INS-0127 KM Nusantara

  const filteredIncidents = useMemo(() => {
    return INITIAL_INCIDENTS.filter((item) => {
      if (activeTab === "aktif" && item.status !== "Aktif") return false;
      if (activeTab === "penanganan" && item.status !== "Ditangani") return false;
      if (activeTab === "selesai" && item.status !== "Selesai") return false;
      if (typeFilter !== "Semua" && item.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.id.toLowerCase().includes(q) ||
          item.shipName.toLowerCase().includes(q) ||
          item.skipper.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [activeTab, typeFilter, searchQuery]);

  const pageSize = 7;
  const totalPages = Math.max(1, Math.ceil(filteredIncidents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedIncidents = filteredIncidents.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const subtitleByTab: Record<StatusTab, string> = {
    semua:
      "Pantau SOS, hilang kontak, dan peringatan cuaca. Tangani insiden hingga selesai dan tercatat.",
    aktif:
      "Hanya insiden yang belum ditangani. Segera konfirmasi dan ambil tindakan.",
    penanganan:
      "Insiden yang sudah dikonfirmasi dan sedang berjalan sampai selesai.",
    selesai:
      "Arsip insiden yang telah selesai ditangani dan ditutup oleh admin.",
  };

  function handleExportCsv() {
    const header = [
      "ID",
      "Kapal",
      "Nahkoda",
      "Jenis",
      "Waktu",
      "Lokasi",
      "Respons",
      "Status",
    ];
    const rows = filteredIncidents.map((r) => [
      r.id,
      r.shipName,
      r.skipper,
      r.type,
      r.timeText,
      r.location,
      r.responseTime,
      r.status,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-sos-insiden-${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Laporan ${filteredIncidents.length} insiden berhasil diekspor (CSV).`);
  }

  return (
    <AdminShell
      title="SOS dan Insiden"
      activeHref="/sos-insiden"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Animated Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-3 animate-fade-up">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
              SOS dan Insiden
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-1">
              {subtitleByTab[activeTab]}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] transition-all active:scale-[0.98] cursor-pointer"
            >
              Ekspor Laporan
            </button>
            <Link
              href="/radar-kapal"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] transition-all active:scale-[0.98]"
            >
              Lihat di Radar
            </Link>
          </div>
        </div>

        {/* Filter Tabs + Dropdowns */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 animate-fade-up"
          style={{ animationDelay: "40ms" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("semua");
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "semua"
                  ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]"
                  : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
              }`}
            >
              Semua (9)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("aktif");
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "aktif"
                  ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]"
                  : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                  activeTab === "aktif" ? "bg-[#FCA5A5]" : "bg-[#DC2626]"
                }`}
              />
              <span>Aktif (1)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("penanganan");
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "penanganan"
                  ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]"
                  : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
              }`}
            >
              Dalam Penanganan (1)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("selesai");
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === "selesai"
                  ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.28)]"
                  : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
              }`}
            >
              Selesai (7)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter jenis insiden"
              className="px-3 py-1.5 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] hover:border-[#CBD5E1] transition-colors"
            >
              <option value="Semua">Jenis: Semua</option>
              <option value="SOS">Jenis: SOS</option>
              <option value="Hilang kontak">Jenis: Hilang kontak</option>
              <option value="Zona bahaya">Jenis: Zona bahaya</option>
              <option value="Cuaca buruk">Jenis: Cuaca buruk</option>
            </select>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              aria-label="Filter periode"
              className="px-3 py-1.5 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] hover:border-[#CBD5E1] transition-colors"
            >
              <option value="Bulan ini">Bulan ini</option>
              <option value="7 hari terakhir">7 hari terakhir</option>
              <option value="Semua waktu">Semua waktu</option>
            </select>
          </div>
        </div>

        {/* ================= HERO BANNER: SOS AKTIF (Tab Semua & Aktif) ================= */}
        <div key={activeTab} className="space-y-4 animate-tab-switch">
        {(activeTab === "semua" || activeTab === "aktif") && (
          <section
            key={`hero-sos-${activeTab}`}
            className="animate-fade-up rounded-[16px] bg-gradient-to-r from-[#082461] via-[#0B3182] to-[#0D3D9E] text-white p-5 shadow-[0_10px_28px_rgba(8,36,97,0.22)] border border-[#1E4BB8]/60"
            style={{ animationDelay: "70ms" }}
          >
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_340px] gap-5 items-center">
              <div className="space-y-4">
                {/* Top badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DC2626]/25 border border-[#F87171]/50 text-[#FEE2E2] text-[10.5px] font-bold tracking-wider uppercase">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
                    SOS AKTIF
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#061840]/60 border border-white/15 text-[#CBD5E1] text-[11px] font-medium tabular-nums">
                    Sejak 19.15 ·{" "}
                    {formatElapsed(activeSosIncident.elapsedSeconds + elapsedTick)}
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h2 className="text-[22px] font-bold tracking-tight leading-tight">
                    {activeSosIncident.shipName}
                  </h2>
                  <p className="text-[12px] text-[#BFDBFE] mt-0.5">
                    {activeSosIncident.skipper} · {activeSosIncident.crew} kru ·{" "}
                    {activeSosIncident.gtNumber} · {activeSosIncident.id}
                  </p>
                </div>

                {/* 4 Metadata Columns */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">Posisi</p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {activeSosIncident.coordinates}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">Diterima via</p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {activeSosIncident.receivedVia}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      Gelombang di lokasi
                    </p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {activeSosIncident.wave} · Zona bahaya
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      Jarak dari pelabuhan
                    </p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {activeSosIncident.distanceKm} km
                    </p>
                  </div>
                </div>

                {/* 4-Step Progress Bar */}
                <div className="pt-1">
                  <div className="relative flex items-center justify-between max-w-[600px]">
                    <div className="absolute left-3 right-3 top-2.5 h-[2px] bg-white/15" />
                    <div
                      className="absolute left-3 top-2.5 h-[2px] bg-[#38BDF8] transition-all duration-500"
                      style={{ width: "31%" }}
                    />
                    {activeSosIncident.stepLabels.map((label, idx) => {
                      const stepNum = idx + 1;
                      const done = stepNum < activeSosIncident.currentStep;
                      const active = stepNum === activeSosIncident.currentStep;
                      return (
                        <div
                          key={label}
                          className="relative z-10 flex flex-col items-center gap-1"
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${
                              done
                                ? "bg-[#38BDF8] border-[#38BDF8] text-[#041130]"
                                : active
                                  ? "bg-[#0B3182] border-[#38BDF8] text-[#38BDF8]"
                                  : "bg-[#082461] border-white/25 text-transparent"
                            }`}
                          >
                            {done ? "✓" : active ? "•" : ""}
                          </span>
                          <span
                            className={`text-[10.5px] font-semibold ${
                              done || active ? "text-white" : "text-[#93C5FD]/65"
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href={`/sos-insiden/${activeSosIncident.id}`}
                    className="px-4 py-2 rounded-[9px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-semibold shadow-[0_4px_14px_rgba(220,38,38,0.4)] transition-all active:scale-[0.98]"
                  >
                    Tangani Insiden
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        `Menghubungi ${activeSosIncident.skipper} (${activeSosIncident.skipperPhone})...`
                      )
                    }
                    className="px-4 py-2 rounded-[9px] bg-white/12 hover:bg-white/20 border border-white/15 text-white text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Hubungi Nahkoda
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        "Peringatan zona bahaya 2,4 m disiarkan ke 3 kapal berlayar lain."
                      )
                    }
                    className="px-4 py-2 rounded-[9px] bg-white/12 hover:bg-white/20 border border-white/15 text-white text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Kirim Peringatan ke Kapal Lain
                  </button>
                </div>
              </div>

              {/* Right Mini Map */}
              <div className="relative h-[185px] rounded-[12px] overflow-hidden border border-[#60A5FA]/35 bg-[#05153B] shadow-inner group">
                <LiveMapsCanvas
                  mode="mini"
                  layers={DEFAULT_LAYERS}
                  focusShipId="KM Samudra Jaya"
                />
                <Link
                  href="/live-maps"
                  title="Buka di Live Maps"
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5"
                  >
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ================= HERO BANNER: DALAM PENANGANAN (Tab Penanganan) ================= */}
        {activeTab === "penanganan" && (
          <section
            key="hero-penanganan"
            className="animate-fade-up rounded-[16px] bg-gradient-to-r from-[#082461] via-[#0B3182] to-[#0D3D9E] text-white p-5 shadow-[0_10px_28px_rgba(8,36,97,0.22)] border border-[#1E4BB8]/60"
            style={{ animationDelay: "70ms" }}
          >
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_340px] gap-5 items-center">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#3B82F6]/25 border border-[#93C5FD]/45 text-[#DBEAFE] text-[10.5px] font-bold tracking-wider uppercase">
                    <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse" />
                    DALAM PENANGANAN · HILANG KONTAK
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#061840]/60 border border-white/15 text-[#CBD5E1] text-[11px] font-medium">
                    {handlingIncident.sinceText}
                  </span>
                </div>

                <div>
                  <h2 className="text-[22px] font-bold tracking-tight leading-tight">
                    {handlingIncident.shipName}
                  </h2>
                  <p className="text-[12px] text-[#BFDBFE] mt-0.5">
                    {handlingIncident.skipper} · {handlingIncident.crew} kru ·{" "}
                    {handlingIncident.gtNumber} · {handlingIncident.id}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">Posisi terakhir</p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {handlingIncident.coordinates}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      Mercusuar terakhir
                    </p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {handlingIncident.receivedVia}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">Jenis</p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      Putus sejak 18.52
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      Jarak dari pelabuhan
                    </p>
                    <p className="text-[12.5px] font-bold text-white mt-0.5">
                      {handlingIncident.distanceKm} km
                    </p>
                  </div>
                </div>

                <div className="pt-1">
                  <div className="relative flex items-center justify-between max-w-[600px]">
                    <div className="absolute left-3 right-3 top-2.5 h-[2px] bg-white/15" />
                    <div
                      className="absolute left-3 top-2.5 h-[2px] bg-[#38BDF8]"
                      style={{ width: "31%" }}
                    />
                    {handlingIncident.stepLabels.map((label, idx) => {
                      const stepNum = idx + 1;
                      const done = stepNum < handlingIncident.currentStep;
                      const active = stepNum === handlingIncident.currentStep;
                      return (
                        <div
                          key={label}
                          className="relative z-10 flex flex-col items-center gap-1"
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                              done
                                ? "bg-[#38BDF8] border-[#38BDF8] text-[#041130]"
                                : active
                                  ? "bg-[#0B3182] border-[#38BDF8] text-[#38BDF8]"
                                  : "bg-[#082461] border-white/25 text-transparent"
                            }`}
                          >
                            {done ? "✓" : active ? "•" : ""}
                          </span>
                          <span
                            className={`text-[10.5px] font-semibold ${
                              done || active ? "text-white" : "text-[#93C5FD]/65"
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href={`/sos-insiden/${handlingIncident.id}`}
                    className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_4px_14px_rgba(20,99,255,0.4)] transition-all active:scale-[0.98]"
                  >
                    Buka Insiden
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        `Menghubungi ${handlingIncident.skipper} (${handlingIncident.skipperPhone})...`
                      )
                    }
                    className="px-4 py-2 rounded-[9px] bg-white/12 hover:bg-white/20 border border-white/15 text-white text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Hubungi Nahkoda
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        "Jadwal inspeksi Mercusuar Apung MA-04 ditampilkan di log teknis."
                      )
                    }
                    className="px-4 py-2 rounded-[9px] bg-white/12 hover:bg-white/20 border border-white/15 text-white text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Inspeksi Unit MA-04
                  </button>
                </div>
              </div>

              <div className="relative h-[185px] rounded-[12px] overflow-hidden border border-[#60A5FA]/35 bg-[#05153B] shadow-inner">
                <LiveMapsCanvas
                  mode="mini"
                  layers={DEFAULT_LAYERS}
                  focusBuoyId="MA-04"
                />
                <Link
                  href="/live-maps"
                  title="Buka di Live Maps"
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5"
                  >
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ================= 4 KPI CARDS (Tab Semua & Selesai) ================= */}
        {(activeTab === "semua" || activeTab === "selesai") && (
          <section
            className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5">
              <p className="text-[11.5px] text-[#64748B] font-medium">SOS aktif</p>
              <p className="text-[22px] font-bold text-[#DC2626] mt-1 leading-none">
                1
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-1.5">
                Butuh penanganan sekarang
              </p>
            </div>
            <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5">
              <p className="text-[11.5px] text-[#64748B] font-medium">
                Rata-rata waktu respons
              </p>
              <p className="text-[22px] font-bold text-[#0F172A] mt-1 leading-none">
                4 mnt 20 dtk
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-1.5">
                Turun 40 dtk dari bulan lalu
              </p>
            </div>
            <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5">
              <p className="text-[11.5px] text-[#64748B] font-medium">
                Insiden bulan ini
              </p>
              <p className="text-[22px] font-bold text-[#0F172A] mt-1 leading-none">
                9
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-1.5">
                7 selesai · 1 ditangani · 1 aktif
              </p>
            </div>
            <div className="card-interactive rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3.5">
              <p className="text-[11.5px] text-[#64748B] font-medium">
                Peringatan cuaca terkirim
              </p>
              <p className="text-[22px] font-bold text-[#0F172A] mt-1 leading-none">
                3
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-1.5">
                Ke semua kapal berlayar
              </p>
            </div>
          </section>
        )}

        {/* ================= TABLE CARD: RIWAYAT / INSIDEN YANG TAMPIL ================= */}
        <section
          className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
          style={{ animationDelay: "150ms" }}
        >
          <div className="px-4 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                {activeTab === "semua" || activeTab === "selesai"
                  ? "Riwayat Insiden"
                  : "Insiden yang tampil"}
              </h2>
              {(activeTab === "semua" || activeTab === "selesai") && (
                <p className="text-[11.5px] text-[#64748B]">
                  Semua SOS, hilang kontak, zona bahaya, dan peringatan cuaca
                </p>
              )}
            </div>

            {(activeTab === "semua" || activeTab === "selesai") && (
              <div className="relative w-full sm:w-[230px]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari kapal atau ID insiden"
                  className="w-full pl-8 pr-3 py-1.5 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#0F172A] placeholder:text-[#94A3B8]"
                />
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[10.5px] font-bold tracking-wider uppercase text-[#94A3B8]">
                  <th className="py-2.5 px-4">ID</th>
                  <th className="py-2.5 px-3">Kapal dan Nahkoda</th>
                  <th className="py-2.5 px-3">Jenis</th>
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Lokasi</th>
                  <th className="py-2.5 px-3">Respons</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                {pagedIncidents.map((item) => {
                  const isActiveRow = item.status === "Aktif";
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isActiveRow
                          ? "bg-[#FEF2F2]/75 hover:bg-[#FEE2E2]/60"
                          : "hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <td
                        className={`py-3 px-4 font-bold tabular-nums ${
                          isActiveRow ? "text-[#DC2626]" : "text-[#334155]"
                        }`}
                      >
                        {item.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                            {item.shipCode}
                          </span>
                          <div>
                            <p className="font-bold text-[#0F172A] leading-tight">
                              {item.shipName}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {item.skipper}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${typeBadgeClass(
                            item.type
                          )}`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#334155] tabular-nums">
                        {item.timeText}
                      </td>
                      <td className="py-3 px-3 text-[#334155]">{item.location}</td>
                      <td className="py-3 px-3 text-[#475569] tabular-nums">
                        {item.responseTime}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {isActiveRow ? (
                          <Link
                            href={`/sos-insiden/${item.id}`}
                            className="inline-flex px-3.5 py-1.5 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11.5px] font-semibold transition-all active:scale-[0.97]"
                          >
                            Tangani
                          </Link>
                        ) : (
                          <Link
                            href={`/sos-insiden/${item.id}`}
                            className="inline-flex px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-all active:scale-[0.97]"
                          >
                            Detail
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {pagedIncidents.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-[12.5px] text-[#64748B]"
                    >
                      Tidak ada insiden yang sesuai dengan filter saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer (Tab Semua & Selesai) */}
          {(activeTab === "semua" || activeTab === "selesai") &&
            filteredIncidents.length > 0 && (
              <div className="px-4 py-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11.5px] text-[#64748B]">
                <span>
                  Menampilkan {(safePage - 1) * pageSize + 1}-
                  {Math.min(safePage * pageSize, filteredIncidents.length)} dari{" "}
                  {filteredIncidents.length} insiden
                </span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`w-7 h-7 rounded-[7px] text-[12px] font-semibold transition-colors cursor-pointer ${
                          page === safePage
                            ? "bg-[#1463FF] text-white"
                            : "bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
        </section>

        {/* ================= SARAN TINDAKAN (Tab Aktif) ================= */}
        {activeTab === "aktif" && (
          <section
            className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
            style={{ animationDelay: "180ms" }}
          >
            <h3 className="text-[14px] font-bold text-[#0F172A]">
              Saran Tindakan
            </h3>
            <p className="text-[11.5px] text-[#64748B] mb-3.5">
              Urutan yang disarankan untuk insiden ini
            </p>
            <div className="stagger-grid grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Konfirmasi ke Nahkoda
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    Hubungi Nahkoda Budi dan pastikan kondisi kapal serta kru.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToast("Menghubungi Nahkoda Budi (0812-3456-7890)...")
                  }
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  Hubungi Nahkoda
                </button>
              </div>

              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Kirim bantuan bila perlu
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    Pilih kapal terdekat, Tim SAR, atau patroli pelabuhan.
                  </p>
                </div>
                <Link
                  href={`/sos-insiden/${activeSosIncident.id}/kirim-bantuan`}
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors"
                >
                  Pilih Bantuan
                </Link>
              </div>

              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Peringatkan kapal lain
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    Siarkan zona bahaya 2,4 m ke 3 kapal berlayar lain.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToast(
                      "Peringatan zona bahaya 2,4 m berhasil dikirim ke 3 kapal lain."
                    )
                  }
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  Kirim Peringatan
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ================= YANG SEDANG BERJALAN (Tab Dalam Penanganan) ================= */}
        {activeTab === "penanganan" && (
          <section
            className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
            style={{ animationDelay: "180ms" }}
          >
            <h3 className="text-[14px] font-bold text-[#0F172A]">
              Yang Sedang Berjalan
            </h3>
            <p className="text-[11.5px] text-[#64748B] mb-3.5">
              Rangkuman proses sampai insiden ditutup
            </p>
            <div className="stagger-grid grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Inspeksi MA-04 dijadwalkan
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    Petugas mengecek unit MA-04 di Lepas Pantai Barat.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToast("Tim teknis dijadwalkan tiba di MA-04 pukul 20.00 WIB.")
                  }
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  Lihat Jadwal
                </button>
              </div>

              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Pantau lewat MA-05
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    KM Nusantara bisa muncul lagi saat masuk jangkauan MA-05.
                  </p>
                </div>
                <Link
                  href="/radar-kapal"
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors"
                >
                  Buka Radar
                </Link>
              </div>

              <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h4 className="text-[13px] font-bold text-[#0F172A]">
                      Hubungi Nahkoda Anwar
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                    Telepon langsung jika sinyal darurat belum kembali.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToast("Menghubungi Nahkoda Anwar (0813-7788-2211)...")
                  }
                  className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors cursor-pointer"
                >
                  Hubungi Nahkoda
                </button>
              </div>
            </div>
          </section>
        )}
        </div>
      </div>
    </AdminShell>
  );
}
