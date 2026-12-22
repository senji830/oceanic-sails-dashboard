"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";
import {
  LiveMapsCanvas,
  type LiveMapLayers,
} from "@/components/live-maps-canvas";
import {
  DOCKED_SHIPS,
  MAP_BUOYS,
  SAILING_SHIPS,
  WARNING_HISTORY,
} from "@/components/live-maps-data";
import { findVesselIdByName } from "@/components/vessel-data";

type FilterTab = "semua" | "berlayar" | "peringatan" | "pelabuhan";

function SailboatIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
      <path d="M12 4.5v11" />
      <path d="M12 5.5l6.5 7.5H12" />
    </svg>
  );
}

function FullscreenEnterIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 9V4h5" />
      <path d="M20 9V4h-5" />
      <path d="M4 15v5h5" />
      <path d="M20 15v5h-5" />
    </svg>
  );
}

function FullscreenExitIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 4v5H4" />
      <path d="M15 4v5h5" />
      <path d="M9 20v-5H4" />
      <path d="M15 20v-5h5" />
    </svg>
  );
}

function RadarMiniIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <path d="M12 12l5-5" />
    </svg>
  );
}

export default function LiveMapsPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>("semua");
  const [layers, setLayers] = useState<LiveMapLayers>({
    batasWilayah: true,
    zonaBahaya: true,
    rute: true,
    mercusuar: true,
    cuaca: false,
  });
  const [overviewZoom, setOverviewZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fullscreenShipId, setFullscreenShipId] =
    useState<string>("KM Samudra Jaya");
  const [fullscreenZoom, setFullscreenZoom] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [playbackProgress, setPlaybackProgress] = useState<number>(100);
  const [sosStep, setSosStep] = useState<number>(2);
  const [buoyStep, setBuoyStep] = useState<number>(2);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const activeShip =
    SAILING_SHIPS.find((s) => s.id === fullscreenShipId) ?? SAILING_SHIPS[0];

  function showToast(message: string) {
    setActionToast(message);
  }

  useEffect(() => {
    if (!actionToast) return;
    const timer = window.setTimeout(() => setActionToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [actionToast]);

  // ESC key exits fullscreen overlay
  useEffect(() => {
    if (!isFullscreen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsFullscreen(false);
        setIsPlaying(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  // Sync browser fullscreen exit
  useEffect(() => {
    function onFsChange() {
      if (!document.fullscreenElement && isFullscreen) {
        // Keep overlay open unless user explicitly clicked exit, or sync if exited via browser
      }
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [isFullscreen]);

  // Trail playback timer in fullscreen mode
  useEffect(() => {
    if (!isFullscreen || !isPlaying) return;
    const interval = window.setInterval(() => {
      setPlaybackProgress((prev) => {
        const next = prev + 1.2 * playbackSpeed;
        if (next >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return next;
      });
    }, 90);
    return () => window.clearInterval(interval);
  }, [isFullscreen, isPlaying, playbackSpeed]);

  function openFullscreen(shipId?: string) {
    if (shipId) {
      setFullscreenShipId(shipId);
    }
    setFullscreenZoom(1);
    setPlaybackProgress(100);
    setIsPlaying(false);
    setIsFullscreen(true);
    if (typeof document !== "undefined" && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }

  function closeFullscreen() {
    setIsFullscreen(false);
    setIsPlaying(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function toggleLayer(key: keyof LiveMapLayers) {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleTogglePlayback() {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (playbackProgress >= 99) {
        setPlaybackProgress(0);
      }
      setIsPlaying(true);
    }
  }

  function cyclePlaybackSpeed() {
    setPlaybackSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
  }

  const subtitleByTab: Record<FilterTab, string> = {
    semua:
      "Posisi semua kapal di Perairan Selatan Cilacap. Klik kartu atau ikon perbesar untuk melihat satu kapal di layar penuh.",
    berlayar:
      "Posisi semua kapal di Perairan Selatan Cilacap. Klik kartu atau ikon perbesar untuk melihat satu kapal di layar penuh.",
    peringatan:
      "2 peringatan aktif: 1 zona bahaya dengan SOS dan 1 mercusuar apung tanpa update. Tangani dari sini atau buka Radar.",
    pelabuhan:
      "2 kapal bersandar di Pelabuhan Cilacap. Cek kesiapan dan jadwalkan pelayaran berikutnya.",
  };

  const layerButtons: { key: keyof LiveMapLayers; label: string }[] = [
    { key: "batasWilayah", label: "Batas Wilayah" },
    { key: "zonaBahaya", label: "Zona Bahaya" },
    { key: "rute", label: "Rute" },
    { key: "mercusuar", label: "Mercusuar (5/6)" },
    { key: "cuaca", label: "Cuaca" },
  ];

  const zoomKmDisplay = Math.round(20 / fullscreenZoom);

  return (
    <>
      <AdminShell
        title="Live Maps"
        activeHref="/live-maps"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
      >
        <div className="space-y-4">
          {/* Action Feedback Toast */}
          {actionToast && (
            <div className="animate-slide-in-right fixed bottom-5 right-5 z-40 rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-lg border border-white/10 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
              <span>{actionToast}</span>
            </div>
          )}

          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
                Live Maps
              </h1>
              <p className="text-[12.5px] text-[#64748B] mt-1">
                {subtitleByTab[activeTab]}
              </p>
            </div>
            <Link
              href="/radar-kapal"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#DCE4F0] text-[12.5px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <RadarMiniIcon className="w-3.5 h-3.5" />
              <span>Lihat di Radar</span>
            </Link>
          </div>

          {/* Filter Tabs + Layer Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("semua")}
                className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "semua"
                    ? "bg-[#1463FF] text-white shadow-[0_2px_6px_rgba(20,99,255,0.28)]"
                    : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
                }`}
              >
                Semua (6)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("berlayar")}
                className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "berlayar"
                    ? "bg-[#1463FF] text-white shadow-[0_2px_6px_rgba(20,99,255,0.28)]"
                    : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
                }`}
              >
                Berlayar (4)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("peringatan")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "peringatan"
                    ? "bg-[#1463FF] text-white shadow-[0_2px_6px_rgba(20,99,255,0.28)]"
                    : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeTab === "peringatan" ? "bg-[#FCA5A5]" : "bg-[#DC2626]"
                  }`}
                />
                <span>Peringatan (2)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pelabuhan")}
                className={`px-3.5 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "pelabuhan"
                    ? "bg-[#1463FF] text-white shadow-[0_2px_6px_rgba(20,99,255,0.28)]"
                    : "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
                }`}
              >
                Di Pelabuhan (2)
              </button>
            </div>

            {/* Right Layer Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {layerButtons.map((btn) => {
                const active = layers[btn.key];
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => toggleLayer(btn.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#EEF4FF] border-[#C7DCFF] text-[#1D4ED8]"
                        : "bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        active ? "bg-[#1463FF]" : "bg-[#CBD5E1]"
                      }`}
                    />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= TAB: SEMUA & BERLAYAR ================= */}
          <div key={activeTab} className="space-y-4 animate-tab-switch">
          {(activeTab === "semua" || activeTab === "berlayar") && (
            <>
              {/* Main Overview Marine Map Card */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4">
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4"
                      >
                        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                        <circle cx="12" cy="10" r="2.2" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-[14px] font-bold text-[#0F172A] leading-tight">
                        Perairan Selatan Cilacap · WPPNRI 573
                      </h2>
                      <p className="text-[11.5px] text-[#64748B]">
                        Posisi dan jejak 4 kapal berlayar, zona wilayah, zona bahaya, dan jangkauan mercusuar apung
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11.5px] text-[#64748B] font-medium">
                      Jangkauan 50 km · Update 19.18 WIB
                    </span>
                    <button
                      type="button"
                      onClick={() => openFullscreen("KM Samudra Jaya")}
                      title="Buka layar penuh"
                      className="w-7 h-7 rounded-[7px] border border-[#DCE4F0] bg-white text-[#475569] hover:text-[#1463FF] hover:border-[#BFD6FF] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FullscreenEnterIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Danger Alert Banner */}
                <div className="rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] border-l-[3px] border-l-[#DC2626] px-3.5 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-wider uppercase text-[#B91C1C]">
                        PERINGATAN ZONA BAHAYA
                      </p>
                      <p className="text-[12px] text-[#7F1D1D] font-medium truncate">
                        KM Samudra Jaya memasuki zona gelombang 2,4 m · diterima via MA-02 · 19.15 WIB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          "Peringatan gelombang 2,4 m dikirim ke KM Samudra Jaya via MA-02."
                        )
                      }
                      className="px-3 py-1.5 rounded-[7px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                    >
                      Kirim Peringatan ke Kapal
                    </button>
                    <Link
                      href="/sos-insiden"
                      className="px-3 py-1.5 rounded-[7px] bg-white border border-[#FECACA] hover:bg-[#FFF5F5] text-[#B91C1C] text-[11.5px] font-semibold transition-colors"
                    >
                      Buka Pusat SOS →
                    </Link>
                  </div>
                </div>

                {/* Marine Overview Canvas */}
                <div className="relative h-[285px] sm:h-[325px] rounded-[12px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                  <LiveMapsCanvas
                    mode="overview"
                    layers={layers}
                    zoom={overviewZoom}
                    onSelectShip={(shipId) => openFullscreen(shipId)}
                  />

                  {/* Top-left LIVE MAPS Badge */}
                  <div className="absolute top-3 left-3 rounded-[9px] bg-[#061538]/85 backdrop-blur-sm border border-[#3B82F6]/30 px-3 py-1.5 text-white pointer-events-none">
                    <p className="text-[10px] font-bold tracking-wider text-[#E2E8F0]">
                      LIVE MAPS
                    </p>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      4 berlayar · 1 SOS · 1 tanpa sinyal
                    </p>
                  </div>

                  {/* Top-right Zoom Controls */}
                  <div className="absolute top-3 right-3 flex flex-col rounded-[8px] overflow-hidden bg-[#061538]/85 backdrop-blur-sm border border-[#3B82F6]/30">
                    <button
                      type="button"
                      onClick={() =>
                        setOverviewZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))
                      }
                      aria-label="Perbesar peta"
                      className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/10 text-[15px] font-semibold border-b border-white/10 cursor-pointer"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOverviewZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))
                      }
                      aria-label="Perkecil peta"
                      className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/10 text-[15px] font-semibold cursor-pointer"
                    >
                      −
                    </button>
                  </div>

                  {/* Bottom-center Legend */}
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-3.5 rounded-full bg-[#061538]/88 backdrop-blur-sm border border-[#3B82F6]/25 px-3.5 py-1 text-[10.5px] text-[#CBD5E1] whitespace-nowrap pointer-events-none">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white" />
                      Kapal
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                      SOS
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rotate-45 bg-[#60A5FA]" />
                      Mercusuar aktif
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rotate-45 border border-dashed border-[#94A3B8]" />
                      Offline
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t border-dotted border-[#93C5FD]" />
                      Relay sinyal
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t border-dashed border-[#93C5FD]" />
                      Rute rencana
                    </span>
                  </div>

                  {/* Bottom-right Scale */}
                  <div className="absolute bottom-2.5 right-3 flex flex-col items-end pointer-events-none">
                    <div className="flex flex-col items-center">
                      <span className="text-[9.5px] font-semibold text-[#CBD5E1] mb-0.5">
                        20 km
                      </span>
                      <div className="w-14 h-1.5 border-b border-x border-[#93C5FD]/80" />
                    </div>
                    <span className="text-[8.5px] text-[#64748B] mt-1">
                      © peta (penyedia peta nanti)
                    </span>
                  </div>
                </div>

                {/* 4 Summary KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3">
                  <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-[11.5px] text-[#64748B] font-medium">
                      Kapal berlayar
                    </span>
                    <span className="text-[16px] font-bold text-[#0F172A]">4</span>
                  </div>
                  <div className="rounded-[9px] bg-[#FEF2F2]/70 border border-[#FECACA]/70 px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-[11.5px] text-[#64748B] font-medium">
                      SOS aktif
                    </span>
                    <span className="text-[16px] font-bold text-[#DC2626]">1</span>
                  </div>
                  <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-[11.5px] text-[#64748B] font-medium">
                      Dalam jangkauan mercusuar
                    </span>
                    <span className="text-[16px] font-bold text-[#0F172A]">3</span>
                  </div>
                  <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-[11.5px] text-[#64748B] font-medium">
                      Posisi terakhir diketahui
                    </span>
                    <span className="text-[16px] font-bold text-[#0F172A]">1</span>
                  </div>
                </div>
              </section>

              {/* PER KAPAL 2x2 Grid */}
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-bold tracking-wider uppercase text-[#94A3B8]">
                    PER KAPAL
                  </span>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="font-semibold text-[#64748B]">
                    4 Kapal Sedang Berlayar
                  </span>
                </div>

                <div className="stagger-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {SAILING_SHIPS.map((ship) => (
                    <article
                      key={ship.id}
                      className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 flex flex-col gap-3"
                    >
                      {/* Card Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-[9px] flex items-center justify-center shrink-0 ${
                              ship.sos
                                ? "bg-[#FEF2F2] text-[#DC2626]"
                                : ship.offline
                                  ? "bg-[#F1F5F9] text-[#64748B]"
                                  : "bg-[#EEF4FF] text-[#1463FF]"
                            }`}
                          >
                            <SailboatIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                              {ship.name}
                            </h3>
                            <p className="text-[11px] text-[#64748B]">
                              {ship.skipper} · {ship.crew} kru
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            ship.sos
                              ? "bg-[#FEE2E2] text-[#DC2626]"
                              : ship.offline
                                ? "bg-[#F1F5F9] text-[#475569]"
                                : "bg-[#EEF4FF] text-[#1D4ED8]"
                          }`}
                        >
                          {ship.status}
                        </span>
                      </div>

                      {/* Mini-Map Preview */}
                      <div
                        onClick={() => openFullscreen(ship.id)}
                        className="relative h-[136px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66] cursor-pointer group"
                      >
                        <LiveMapsCanvas
                          mode="mini"
                          layers={layers}
                          focusShipId={ship.id}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openFullscreen(ship.id);
                          }}
                          title={`Buka layar penuh ${ship.name}`}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] hover:border-[#1463FF] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <FullscreenEnterIcon className="w-3.5 h-3.5" />
                        </button>
                        {ship.offline && (
                          <div className="absolute bottom-2.5 left-2.5 rounded-[7px] bg-[#061538]/90 border border-white/15 px-2.5 py-1 text-[10px] text-[#CBD5E1]">
                            Posisi terakhir diketahui, 27 menit lalu
                          </div>
                        )}
                      </div>

                      {/* Telemetry Row 1 */}
                      <div className="grid grid-cols-4 gap-2 pt-0.5">
                        <div>
                          <p className="text-[10px] text-[#94A3B8] font-medium">
                            Posisi
                          </p>
                          <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                            {ship.position}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#94A3B8] font-medium">
                            Kecepatan
                          </p>
                          <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                            {ship.speed}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#94A3B8] font-medium">
                            Jarak dari pelabuhan
                          </p>
                          <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                            {ship.distanceKm} km
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#94A3B8] font-medium">
                            Update terakhir
                          </p>
                          <p
                            className={`text-[11.5px] font-bold mt-0.5 ${
                              ship.sos ? "text-[#DC2626]" : "text-[#0F172A]"
                            }`}
                          >
                            {ship.buoyShort}
                          </p>
                        </div>
                      </div>

                      {/* Telemetry Row 2 + Actions */}
                      <div className="flex flex-wrap items-end justify-between gap-3 pt-2 border-t border-[#F1F5F9]">
                        <div className="grid grid-cols-3 gap-4 flex-1 min-w-[230px]">
                          <div>
                            <p className="text-[10px] text-[#94A3B8] font-medium">
                              Status zona
                            </p>
                            <p
                              className={`text-[11.5px] font-bold mt-0.5 ${
                                ship.inDangerZone
                                  ? "text-[#DC2626]"
                                  : "text-[#0F172A]"
                              }`}
                            >
                              {ship.zoneStatus}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8] font-medium">
                              Perkiraan kembali
                            </p>
                            <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                              {ship.etaReturn}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8] font-medium">
                              Nomor GT
                            </p>
                            <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                              {ship.gtNumber}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`/data-kapal/${findVesselIdByName(ship.name)}`}
                            className="px-3 py-1.5 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors"
                          >
                            Detail Kapal
                          </Link>
                          <Link
                            href="/radar-kapal"
                            className="px-3.5 py-1.5 rounded-[7px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors"
                          >
                            Lihat Radar
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Bottom 2-Column Strip (Only on Tab Semua) */}
              {activeTab === "semua" && (
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Di Pelabuhan (2) */}
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                        Di Pelabuhan (2)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("pelabuhan")}
                        className="text-[11.5px] font-semibold text-[#64748B] hover:text-[#1463FF] transition-colors cursor-pointer"
                      >
                        Siap dijadwalkan
                      </button>
                    </div>
                    <div className="divide-y divide-[#F1F5F9]">
                      {DOCKED_SHIPS.map((docked) => (
                        <div
                          key={docked.id}
                          className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 ${
                                docked.ready
                                  ? "bg-[#EEF4FF] text-[#1463FF]"
                                  : "bg-[#F1F5F9] text-[#64748B]"
                              }`}
                            >
                              <SailboatIcon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold text-[#0F172A] truncate">
                                {docked.name}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {docked.ready
                                  ? "Nahkoda Dedi · Bersandar sejak kemarin 18.40"
                                  : "Belum ada nahkoda · penugasan menunggu"}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                              docked.ready
                                ? "bg-[#EEF4FF] text-[#1D4ED8]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {docked.statusLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mercusuar Apung (5/6) */}
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                          Mercusuar Apung (5/6)
                        </h3>
                        <span className="text-[11.5px] font-semibold text-[#DC2626]">
                          1 perlu inspeksi
                        </span>
                      </div>
                      <div className="rounded-[9px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 flex items-start gap-2.5">
                        <span className="w-2.5 h-2.5 rotate-45 border border-dashed border-[#DC2626] mt-1 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[12px] font-bold text-[#0F172A]">
                            MA-04 · Tidak ada update
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            Lepas Pantai Barat · terakhir 18.52 WIB · 1 kapal terdampak (KM Nusantara)
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab("peringatan")}
                        className="px-3 py-1 rounded-[7px] border border-[#DCE4F0] text-[11.5px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] transition-colors cursor-pointer"
                      >
                        Inspeksi Unit MA-04 →
                      </button>
                      <div className="flex items-center gap-2">
                        {MAP_BUOYS.map((b) => (
                          <span
                            key={b.id}
                            title={`${b.id} (${b.active ? "Aktif" : "Offline"})`}
                            className={`w-2.5 h-2.5 rotate-45 ${
                              b.active
                                ? "bg-[#1463FF]"
                                : "border border-dashed border-[#94A3B8] bg-white"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {/* ================= TAB: PERINGATAN (2) ================= */}
          {activeTab === "peringatan" && (
            <>
              {/* Peta Peringatan Card */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-[9px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 8v4" />
                      <path d="M12 16h.01" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A] leading-tight">
                      Peta Peringatan
                    </h2>
                    <p className="text-[11.5px] text-[#64748B]">
                      Posisi kapal dan mercusuar yang butuh perhatian, ditandai nomor sesuai kartu di bawah
                    </p>
                  </div>
                </div>

                <div className="relative h-[265px] sm:h-[295px] rounded-[12px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                  <LiveMapsCanvas
                    mode="overview"
                    layers={layers}
                    showWarningBadges
                    onSelectShip={(shipId) => openFullscreen(shipId)}
                  />
                  <button
                    type="button"
                    onClick={() => openFullscreen("KM Samudra Jaya")}
                    title="Buka layar penuh"
                    className="absolute top-3 right-3 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FullscreenEnterIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              {/* PERINGATAN AKTIF 2-col Cards */}
              <section className="space-y-2.5">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#94A3B8]">
                  PERINGATAN AKTIF
                </p>

                <div className="stagger-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Alert Card 1: SOS Zona Bahaya */}
                  <article className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#DC2626] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <div>
                          <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                            Zona Bahaya · Gelombang 2,4 m
                          </h3>
                          <p className="text-[11px] text-[#64748B]">
                            KM Samudra Jaya · Nahkoda Budi
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[11px] font-semibold">
                        Kritis
                      </span>
                    </div>

                    <div
                      onClick={() => openFullscreen("KM Samudra Jaya")}
                      className="relative h-[132px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66] cursor-pointer"
                    >
                      <LiveMapsCanvas
                        mode="mini"
                        layers={layers}
                        focusShipId="KM Samudra Jaya"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openFullscreen("KM Samudra Jaya");
                        }}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center cursor-pointer"
                      >
                        <FullscreenEnterIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Terdeteksi</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          19.15 WIB
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Diterima via</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          MA-02
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Posisi</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          7°41&apos;S 109°02&apos;E
                        </p>
                      </div>
                    </div>

                    {/* 4-Step Progress Bar */}
                    <div className="pt-1">
                      <div className="relative flex items-center justify-between">
                        <div className="absolute left-3 right-3 top-2.5 h-[2px] bg-[#E2E8F0]" />
                        <div
                          className="absolute left-3 top-2.5 h-[2px] bg-[#1463FF] transition-all"
                          style={{
                            width: `${((sosStep - 1) / 3) * 92}%`,
                          }}
                        />
                        {["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"].map(
                          (label, idx) => {
                            const stepNum = idx + 1;
                            const completed = stepNum < sosStep;
                            const current = stepNum === sosStep;
                            return (
                              <button
                                key={label}
                                type="button"
                                onClick={() => setSosStep(stepNum)}
                                className="relative z-10 flex flex-col items-center gap-1 cursor-pointer"
                              >
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                                    completed
                                      ? "bg-[#1463FF] border-[#1463FF] text-white"
                                      : current
                                        ? "bg-white border-[#1463FF] text-[#1463FF]"
                                        : "bg-white border-[#CBD5E1] text-transparent"
                                  }`}
                                >
                                  {completed ? "✓" : current ? "•" : ""}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold ${
                                    completed || current
                                      ? "text-[#0F172A]"
                                      : "text-[#94A3B8]"
                                  }`}
                                >
                                  {label}
                                </span>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                      <Link
                        href="/radar-kapal"
                        className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline"
                      >
                        Lihat di Radar
                      </Link>
                      <div className="flex items-center gap-2">
                        <Link
                          href="/sos-insiden/INS-0128"
                          className="px-3.5 py-1.5 rounded-[7px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11.5px] font-semibold transition-colors"
                        >
                          Tangani Insiden
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            showToast(
                              "Peringatan cuaca dan instruksi evakuasi dikirim ke KM Samudra Jaya."
                            )
                          }
                          className="px-3 py-1.5 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Kirim Peringatan ke Kapal
                        </button>
                      </div>
                    </div>
                  </article>

                  {/* Alert Card 2: Mercusuar MA-04 Offline */}
                  <article className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#64748B] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                          2
                        </span>
                        <div>
                          <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                            Mercusuar MA-04 · Tidak ada update
                          </h3>
                          <p className="text-[11px] text-[#64748B]">
                            Lepas Pantai Barat · 1 kapal terdampak
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold">
                        Perlu inspeksi
                      </span>
                    </div>

                    <div
                      onClick={() => openFullscreen("KM Nusantara")}
                      className="relative h-[132px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66] cursor-pointer"
                    >
                      <LiveMapsCanvas
                        mode="mini"
                        layers={layers}
                        focusBuoyId="MA-04"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openFullscreen("KM Nusantara");
                        }}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center cursor-pointer"
                      >
                        <FullscreenEnterIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Terakhir update</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          18.52 WIB
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Kapal terdampak</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          KM Nusantara
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#94A3B8]">Posisi kapal</p>
                        <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                          Terakhir diketahui
                        </p>
                      </div>
                    </div>

                    {/* 4-Step Progress Bar */}
                    <div className="pt-1">
                      <div className="relative flex items-center justify-between">
                        <div className="absolute left-3 right-3 top-2.5 h-[2px] bg-[#E2E8F0]" />
                        <div
                          className="absolute left-3 top-2.5 h-[2px] bg-[#1463FF] transition-all"
                          style={{
                            width: `${((buoyStep - 1) / 3) * 92}%`,
                          }}
                        />
                        {["Terdeteksi", "Inspeksi", "Perbaikan", "Aktif lagi"].map(
                          (label, idx) => {
                            const stepNum = idx + 1;
                            const completed = stepNum < buoyStep;
                            const current = stepNum === buoyStep;
                            return (
                              <button
                                key={label}
                                type="button"
                                onClick={() => setBuoyStep(stepNum)}
                                className="relative z-10 flex flex-col items-center gap-1 cursor-pointer"
                              >
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                                    completed
                                      ? "bg-[#1463FF] border-[#1463FF] text-white"
                                      : current
                                        ? "bg-white border-[#1463FF] text-[#1463FF]"
                                        : "bg-white border-[#CBD5E1] text-transparent"
                                  }`}
                                >
                                  {completed ? "✓" : current ? "•" : ""}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold ${
                                    completed || current
                                      ? "text-[#0F172A]"
                                      : "text-[#94A3B8]"
                                  }`}
                                >
                                  {label}
                                </span>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                      <div className="flex items-center gap-3">
                        <Link
                          href="/radar-kapal"
                          className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline"
                        >
                          Lihat di Radar
                        </Link>
                        <Link
                          href="/mercusuar-apung/MA-04"
                          className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline"
                        >
                          Detail Unit MA-04
                        </Link>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setBuoyStep((prev) => Math.min(4, prev + 1));
                            showToast(
                              "Tiket inspeksi unit Mercusuar MA-04 telah diteruskan ke tim teknis."
                            );
                          }}
                          className="px-3.5 py-1.5 rounded-[7px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Inspeksi Unit MA-04
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            showToast(
                              "Menghubungi Nahkoda Anwar (KM Nusantara) melalui radio VHF."
                            )
                          }
                          className="px-3 py-1.5 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Hubungi Nahkoda
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              </section>

              {/* Riwayat Peringatan Hari Ini */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                    Riwayat Peringatan Hari Ini
                  </h3>
                  <span className="text-[11.5px] font-medium text-[#64748B]">
                    4 kejadian
                  </span>
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {WARNING_HISTORY.map((item) => (
                    <div
                      key={`${item.time}-${item.text}`}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.active ? "bg-[#DC2626]" : "bg-[#64748B]"
                          }`}
                        />
                        <span className="text-[11.5px] font-bold text-[#0F172A] tabular-nums shrink-0">
                          {item.time}
                        </span>
                        <span className="text-[12px] text-[#334155] truncate">
                          {item.text}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                          item.active
                            ? "bg-[#FEE2E2] text-[#DC2626]"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {item.active ? "Aktif" : "Selesai"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* ================= TAB: DI PELABUHAN (2) ================= */}
          {activeTab === "pelabuhan" && (
            <>
              {/* Pelabuhan Perikanan Cilacap Map Card */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                      <circle cx="12" cy="10" r="2.2" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A] leading-tight">
                      Pelabuhan Perikanan Cilacap
                    </h2>
                    <p className="text-[11.5px] text-[#64748B]">
                      2 kapal bersandar · Dermaga 2 dan Dermaga 3
                    </p>
                  </div>
                </div>

                <div className="relative h-[250px] sm:h-[280px] rounded-[12px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                  <LiveMapsCanvas mode="dock" layers={layers} />
                  <div className="absolute top-3 left-3 rounded-[9px] bg-[#061538]/85 backdrop-blur-sm border border-[#3B82F6]/30 px-3 py-1.5 text-white pointer-events-none">
                    <p className="text-[10px] font-bold tracking-wider text-[#E2E8F0]">
                      DI PELABUHAN
                    </p>
                    <p className="text-[10.5px] text-[#93C5FD]">
                      2 bersandar · 1 siap berangkat
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openFullscreen("KM Samudra Jaya")}
                    title="Buka layar penuh"
                    className="absolute top-3 right-3 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FullscreenEnterIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              {/* KAPAL DI PELABUHAN 2-Col Readiness Cards */}
              <section className="space-y-2.5">
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#94A3B8]">
                  KAPAL DI PELABUHAN
                </p>

                <div className="stagger-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {DOCKED_SHIPS.map((ship) => {
                    const pct = Math.round(
                      (ship.completedReqs / ship.totalReqs) * 100
                    );
                    return (
                      <article
                        key={ship.id}
                        className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 flex flex-col gap-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-[9px] flex items-center justify-center shrink-0 ${
                                ship.ready
                                  ? "bg-[#EEF4FF] text-[#1463FF]"
                                  : "bg-[#F1F5F9] text-[#64748B]"
                              }`}
                            >
                              <SailboatIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                                {ship.name}
                              </h3>
                              <p className="text-[11px] text-[#64748B]">
                                {ship.skipperText}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              ship.ready
                                ? "bg-[#EEF4FF] text-[#1D4ED8]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {ship.statusLabel}
                          </span>
                        </div>

                        {/* Metadata 2x3 */}
                        <div className="grid grid-cols-3 gap-y-2.5 gap-x-3">
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">Dermaga</p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.pier}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">
                              Bersandar sejak
                            </p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.dockedSince}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">Nomor GT</p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.gtNumber}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">Kru</p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.crewText}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">Dokumen</p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.docStatus}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#94A3B8]">
                              Pelayaran terakhir
                            </p>
                            <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                              {ship.lastVoyage}
                            </p>
                          </div>
                        </div>

                        {/* Kesiapan Berlayar Progress */}
                        <div className="space-y-2 pt-1 border-t border-[#F1F5F9]">
                          <div className="flex items-center justify-between text-[11.5px]">
                            <span className="font-bold text-[#0F172A]">
                              Kesiapan Berlayar
                            </span>
                            <span className="font-semibold text-[#1463FF]">
                              {ship.completedReqs} dari {ship.totalReqs} syarat
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1463FF]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
                            {ship.checklist.map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center gap-2 text-[11.5px]"
                              >
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold shrink-0 ${
                                    item.done
                                      ? "bg-[#1463FF] text-white"
                                      : "border border-[#CBD5E1] bg-white text-transparent"
                                  }`}
                                >
                                  ✓
                                </span>
                                <span
                                  className={
                                    item.done
                                      ? "text-[#334155] font-medium"
                                      : "text-[#94A3B8]"
                                  }
                                >
                                  {item.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                `Menampilkan checklist kesiapan berlayar untuk ${ship.name}.`
                              )
                            }
                            className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            Lihat Kesiapan
                          </button>
                          <div className="flex items-center gap-2">
                            {ship.ready ? (
                              <Link
                                href="/manage-pelayaran/buat"
                                className="px-3.5 py-1.5 rounded-[7px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors"
                              >
                                {ship.primaryActionLabel}
                              </Link>
                            ) : (
                              <Link
                                href="/manajemen-akun/tambah"
                                className="px-3.5 py-1.5 rounded-[7px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-colors"
                              >
                                {ship.primaryActionLabel}
                              </Link>
                            )}
                            <Link
                              href={`/data-kapal/${findVesselIdByName(ship.name)}`}
                              className="px-3 py-1.5 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors"
                            >
                              Detail Kapal
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          )}
          </div>
        </div>
      </AdminShell>

      {/* ================= FULLSCREEN PER-SHIP LIVE MAPS OVERLAY ================= */}
      {isFullscreen && (
        <div className="animate-modal-in fixed inset-0 z-50 bg-[#041130] text-white overflow-hidden select-none">
          {/* Fullscreen Interactive Marine Map */}
          <div className="absolute inset-0">
            <LiveMapsCanvas
              mode="fullscreen"
              layers={layers}
              focusShipId={activeShip.id}
              zoom={fullscreenZoom}
              playbackProgress={playbackProgress}
              onSelectShip={(shipId) => {
                setFullscreenShipId(shipId);
                setPlaybackProgress(100);
                setIsPlaying(false);
              }}
            />
          </div>

          {/* Top HUD Bar */}
          <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-3 pointer-events-none">
            {/* Top-left: Back + Brand + Title */}
            <div className="flex items-center gap-3 pointer-events-auto">
              <button
                type="button"
                onClick={closeFullscreen}
                title="Kembali ke tampilan normal"
                className="w-9 h-9 rounded-[10px] bg-[#071A45]/85 backdrop-blur-md border border-white/15 hover:bg-[#0F2A66] flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <div className="hidden sm:flex items-center gap-2 pr-3 border-r border-white/15">
                <OceanicEmblem white size={32} />
                <OceanicWordmark white width={68} height={30} />
              </div>

              <div>
                <p className="text-[14px] font-bold leading-tight text-white">
                  Live Maps
                </p>
                <p className="text-[11px] text-[#93C5FD]">
                  Layar penuh · {activeShip.gtNumber}
                </p>
              </div>
            </div>

            {/* Top-center: Ship Switcher Pills + Layer Toggles + SOS Pill */}
            <div className="hidden xl:flex flex-col items-center gap-2 pointer-events-auto">
              {/* Row 1: Ship Switcher */}
              <div className="flex items-center gap-1.5 rounded-full bg-[#071A45]/85 backdrop-blur-md border border-white/15 p-1">
                {SAILING_SHIPS.map((ship) => {
                  const isActive = ship.id === activeShip.id;
                  return (
                    <button
                      key={ship.id}
                      type="button"
                      onClick={() => {
                        setFullscreenShipId(ship.id);
                        setPlaybackProgress(100);
                        setIsPlaying(false);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.45)]"
                          : "text-[#CBD5E1] hover:bg-white/10"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ship.sos
                            ? "bg-[#EF4444]"
                            : ship.offline
                              ? "bg-[#94A3B8]"
                              : isActive
                                ? "bg-white"
                                : "bg-[#60A5FA]"
                        }`}
                      />
                      <span>{ship.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Layer Toggles + Red SOS Pill */}
              <div className="flex items-center gap-1.5">
                {layerButtons.map((btn) => {
                  const active = layers[btn.key];
                  return (
                    <button
                      key={btn.key}
                      type="button"
                      onClick={() => toggleLayer(btn.key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0D2C6E]/90 border-[#60A5FA]/45 text-white"
                          : "bg-[#071A45]/75 border-white/10 text-[#94A3B8] hover:text-white"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? "bg-[#60A5FA]" : "bg-[#475569]"
                        }`}
                      />
                      <span>{btn.label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setFullscreenShipId("KM Samudra Jaya");
                    setPlaybackProgress(100);
                    setIsPlaying(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#991B1B]/90 hover:bg-[#B91C1C] border border-[#FCA5A5]/45 text-[#FEE2E2] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FCA5A5]" />
                  <span>
                    {activeShip.sos
                      ? "SOS aktif sejak 19.15 · via MA-02"
                      : "KM Samudra Jaya memasuki zona bahaya 2,4 m"}
                  </span>
                </button>
              </div>
            </div>

            {/* Top-right: LIVE status + Layer icon + Exit Fullscreen */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#071A45]/85 backdrop-blur-md border border-white/15 text-[11.5px] font-semibold text-white">
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeShip.sos ? "bg-[#EF4444]" : "bg-[#38BDF8]"
                  }`}
                />
                <span>LIVE · {activeShip.updateTime}</span>
              </div>

              <button
                type="button"
                onClick={() => toggleLayer("cuaca")}
                title="Toggle lapisan cuaca"
                className={`w-9 h-9 rounded-[10px] backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                  layers.cuaca
                    ? "bg-[#1463FF] border-[#60A5FA] text-white"
                    : "bg-[#071A45]/85 border-white/15 text-white hover:bg-[#0F2A66]"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <polygon points="12 3 3 8 12 13 21 8 12 3" />
                  <polyline points="3 13 12 18 21 13" />
                </svg>
              </button>

              <button
                type="button"
                onClick={closeFullscreen}
                title="Keluar layar penuh"
                className="w-9 h-9 rounded-[10px] bg-[#071A45]/85 backdrop-blur-md border border-white/15 hover:bg-[#0F2A66] flex items-center justify-center transition-colors cursor-pointer"
              >
                <FullscreenExitIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Left Floating Zoom Rail */}
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
            <div className="flex flex-col items-center rounded-[11px] bg-[#071A45]/88 backdrop-blur-md border border-white/15 overflow-hidden w-10">
              <button
                type="button"
                onClick={() =>
                  setFullscreenZoom((z) => Math.min(2, +(z + 0.2).toFixed(2)))
                }
                aria-label="Perbesar"
                className="w-full h-9 flex items-center justify-center text-white hover:bg-white/10 text-[16px] font-semibold cursor-pointer"
              >
                +
              </button>
              <div className="w-full py-2 border-y border-white/10 text-center">
                <p className="text-[7.5px] font-bold tracking-wider text-[#93C5FD]">
                  ZOOM
                </p>
                <p className="text-[12px] font-bold text-white leading-tight">
                  {zoomKmDisplay}
                </p>
                <p className="text-[8.5px] text-[#93C5FD]">km</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFullscreenZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(2)))
                }
                aria-label="Perkecil"
                className="w-full h-9 flex items-center justify-center text-white hover:bg-white/10 text-[16px] font-semibold cursor-pointer"
              >
                −
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFullscreenZoom(1)}
              title="Pusatkan ke kapal"
              className="w-10 h-10 rounded-[11px] bg-[#071A45]/88 backdrop-blur-md border border-white/15 hover:bg-[#0F2A66] flex items-center justify-center text-[#93C5FD] hover:text-white transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              </svg>
            </button>
          </div>

          {/* Right Floating Dark-Glass Telemetry Card */}
          <aside className="absolute top-[74px] right-4 z-20 w-[278px] sm:w-[292px] max-h-[calc(100vh-158px)] overflow-y-auto rounded-[16px] bg-[#071A45]/90 backdrop-blur-md border border-[#3B82F6]/30 p-4 shadow-[0_12px_32px_rgba(2,8,24,0.5)]">
            {/* Ship Header */}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                    activeShip.sos
                      ? "bg-[#14347A] text-[#93C5FD]"
                      : "bg-[#14347A] text-[#93C5FD]"
                  }`}
                >
                  <SailboatIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[14.5px] font-bold text-white leading-tight">
                    {activeShip.name}
                  </h2>
                  <p className="text-[11px] text-[#93C5FD]">
                    {activeShip.skipper} · {activeShip.crew} kru
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                  activeShip.sos
                    ? "bg-[#DC2626] text-white"
                    : activeShip.offline
                      ? "bg-[#334155] text-[#E2E8F0]"
                      : "bg-[#1E3A8A] text-[#BFDBFE] border border-[#3B82F6]/40"
                }`}
              >
                {activeShip.statusBadgeLabel}
              </span>
            </div>

            {/* POSISI SEKARANG */}
            <div className="py-3">
              <p className="text-[9.5px] font-bold tracking-wider uppercase text-[#93C5FD]">
                POSISI SEKARANG
              </p>
              <p className="text-[20px] font-bold text-white tracking-tight mt-0.5">
                {activeShip.position}
              </p>
              <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                {activeShip.receivedNote}
              </p>
            </div>

            {/* 2x3 Metric Tiles */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Kecepatan</p>
                <p className="text-[12px] font-bold text-white mt-0.5">
                  {activeShip.speed}
                </p>
              </div>
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Arah</p>
                <p className="text-[12px] font-bold text-white mt-0.5">
                  {activeShip.heading}
                </p>
              </div>
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Jarak dari pelabuhan</p>
                <p className="text-[12px] font-bold text-white mt-0.5">
                  {activeShip.distanceKm} km
                </p>
              </div>
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Perkiraan kembali</p>
                <p className="text-[12px] font-bold text-white mt-0.5">
                  {activeShip.etaReturn}
                </p>
              </div>
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Mercusuar penerima</p>
                <p className="text-[12px] font-bold text-white mt-0.5">
                  {activeShip.buoyReceiver}
                </p>
              </div>
              <div className="rounded-[9px] bg-[#0B2358]/90 border border-white/8 px-2.5 py-2">
                <p className="text-[9.5px] text-[#93C5FD]">Status zona</p>
                <p
                  className={`text-[12px] font-bold mt-0.5 ${
                    activeShip.inDangerZone ? "text-[#FCA5A5]" : "text-white"
                  }`}
                >
                  {activeShip.inDangerZone ? "Zona bahaya" : activeShip.zoneStatus}
                </p>
              </div>
            </div>

            {/* CUACA DI LOKASI */}
            <div className="mt-3 pt-3 border-t border-white/10">
              <p className="text-[9.5px] font-bold tracking-wider uppercase text-[#93C5FD] mb-2">
                CUACA DI LOKASI
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-[9.5px] text-[#94A3B8]">Gelombang</p>
                  <p className="text-[12px] font-bold text-white mt-0.5">
                    {activeShip.weather.wave}
                  </p>
                </div>
                <div>
                  <p className="text-[9.5px] text-[#94A3B8]">Angin</p>
                  <p className="text-[12px] font-bold text-white mt-0.5">
                    {activeShip.weather.wind}
                  </p>
                </div>
                <div>
                  <p className="text-[9.5px] text-[#94A3B8]">Visibilitas</p>
                  <p className="text-[12px] font-bold text-white mt-0.5">
                    {activeShip.weather.visibility}
                  </p>
                </div>
              </div>
            </div>

            {/* RIWAYAT POSISI */}
            <div className="mt-3 pt-3 border-t border-white/10">
              <p className="text-[9.5px] font-bold tracking-wider uppercase text-[#93C5FD] mb-2.5">
                RIWAYAT POSISI
              </p>
              <div className="relative space-y-2.5 pl-4">
                <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-[1.5px] bg-white/15" />
                {activeShip.history.map((h, idx) => (
                  <div key={`${h.time}-${idx}`} className="relative flex items-start gap-2.5">
                    <span
                      className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 ${
                        idx === 0
                          ? "bg-[#60A5FA] border-white"
                          : "bg-[#071A45] border-[#60A5FA]/70"
                      }`}
                    />
                    <span className="text-[11px] font-bold text-white tabular-nums shrink-0">
                      {h.time}
                    </span>
                    <span className="text-[10.5px] text-[#CBD5E1] leading-snug">
                      {h.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/10">
              {activeShip.sos ? (
                <Link
                  href="/sos-insiden/INS-0128"
                  onClick={closeFullscreen}
                  className="py-2 rounded-[9px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-semibold text-center transition-colors"
                >
                  Tangani Insiden
                </Link>
              ) : (
                <Link
                  href={`/data-kapal/${findVesselIdByName(activeShip.name)}`}
                  onClick={closeFullscreen}
                  className="py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold text-center transition-colors"
                >
                  Detail Kapal
                </Link>
              )}
              <Link
                href="/radar-kapal"
                onClick={closeFullscreen}
                className="py-2 rounded-[9px] bg-[#0B2358] hover:bg-[#133275] border border-white/15 text-white text-[12px] font-semibold text-center transition-colors"
              >
                Lihat di Radar
              </Link>
            </div>
          </aside>

          {/* Bottom Floating Trail Replay & Legend Bar */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-3">
            {/* Speed + Play/Pause + Timeline Slider */}
            <div className="flex items-center gap-2.5 flex-1 min-w-[280px] max-w-[780px]">
              <button
                type="button"
                onClick={cyclePlaybackSpeed}
                title="Kecepatan putar ulang"
                className="w-10 h-11 rounded-[11px] bg-[#071A45]/90 backdrop-blur-md border border-white/15 hover:bg-[#0F2A66] text-[12px] font-bold text-white shrink-0 cursor-pointer"
              >
                {playbackSpeed}x
              </button>

              <div className="flex-1 flex items-center gap-3 rounded-[13px] bg-[#071A45]/90 backdrop-blur-md border border-white/15 px-3.5 py-2">
                <button
                  type="button"
                  onClick={handleTogglePlayback}
                  aria-label={isPlaying ? "Jeda putar ulang" : "Putar ulang jejak"}
                  className="w-8 h-8 rounded-full bg-[#1463FF] hover:bg-[#0F52D6] text-white flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(20,99,255,0.45)] cursor-pointer"
                >
                  {isPlaying ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 ml-0.5">
                      <polygon points="6,4 20,12 6,20" />
                    </svg>
                  )}
                </button>

                <div className="shrink-0 hidden sm:block">
                  <p className="text-[11.5px] font-bold text-white leading-tight">
                    Putar ulang jejak
                  </p>
                  <p className="text-[10px] text-[#93C5FD]">
                    Hari ini 12.00 - {activeShip.updateTime}
                  </p>
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(playbackProgress)}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setPlaybackProgress(Number(e.target.value));
                    }}
                    aria-label="Timeline putar ulang jejak kapal"
                    className="w-full accent-[#1463FF] h-1.5 bg-white/15 rounded-lg cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[9px] text-[#94A3B8] tabular-nums">
                    <span>12.00</span>
                    <span>14.00</span>
                    <span>16.00</span>
                    <span>18.00</span>
                    <span className="text-white font-semibold">
                      {activeShip.updateTime}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Legend + Scale Bar */}
            <div className="hidden lg:flex items-center gap-3">
              <div className="flex items-center gap-3.5 rounded-[11px] bg-[#071A45]/90 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-[11px] text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 border-t-2 border-[#60A5FA]" />
                  Jejak
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 border-t border-dashed border-[#93C5FD]" />
                  Rute rencana
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rotate-45 bg-[#60A5FA]" />
                  Mercusuar
                </span>
              </div>

              <div className="flex flex-col items-center px-1">
                <span className="text-[10px] font-semibold text-[#CBD5E1] mb-0.5">
                  10 km
                </span>
                <div className="w-12 h-1.5 border-b border-x border-[#93C5FD]/80" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
