"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";
import { findVesselIdByName } from "@/components/vessel-data";

interface BuoyRadarItem {
  id: string;
  location: string;
  active: boolean;
  time: string;
  bars: number;
  shipsCount: string;
  x: number; // % of radar width
  y: number; // % of radar height
}

interface ShipRadarItem {
  name: string;
  skipper: string;
  crew: number;
  position: string;
  distanceKm: number;
  speed: string;
  buoy: string;
  lastContact: string;
  status: "SOS aktif" | "Dalam jangkauan";
  sos: boolean;
  x: number; // % of radar width
  y: number; // % of radar height
  trail: [number, number][];
}

interface RadarEventItem {
  time: string;
  text: string;
  sos?: boolean;
}

const INITIAL_SHIPS: ShipRadarItem[] = [
  {
    name: "KM Samudra Jaya",
    skipper: "Budi",
    crew: 6,
    position: "7°41'S 109°02'E",
    distanceKm: 38,
    speed: "2,1 knot",
    buoy: "MA-02",
    lastContact: "3 mnt lalu",
    status: "SOS aktif",
    sos: true,
    x: 42.5,
    y: 89.5,
    trail: [
      [48, 52],
      [46, 65],
      [44, 78],
      [42.5, 89.5],
    ],
  },
  {
    name: "KM Bahari 07",
    skipper: "Hadi",
    crew: 8,
    position: "7°35'S 108°48'E",
    distanceKm: 24,
    speed: "6,8 knot",
    buoy: "MA-01",
    lastContact: "19.14",
    status: "Dalam jangkauan",
    sos: false,
    x: 29.5,
    y: 28,
    trail: [
      [46, 48],
      [39, 40],
      [34, 34],
      [29.5, 28],
    ],
  },
  {
    name: "KM Mutiara",
    skipper: "Rizal",
    crew: 5,
    position: "7°28'S 109°21'E",
    distanceKm: 47,
    speed: "7,3 knot",
    buoy: "MA-03",
    lastContact: "19.10",
    status: "Dalam jangkauan",
    sos: false,
    x: 79,
    y: 20,
    trail: [
      [53, 47],
      [62, 37],
      [71, 28],
      [79, 20],
    ],
  },
];

const INITIAL_BUOYS: BuoyRadarItem[] = [
  {
    id: "MA-01",
    location: "Pantai Selatan 1",
    active: true,
    time: "19.17",
    bars: 4,
    shipsCount: "1",
    x: 54.5,
    y: 26.5,
  },
  {
    id: "MA-02",
    location: "Pantai Selatan 2",
    active: true,
    time: "19.18",
    bars: 4,
    shipsCount: "1 (SOS)",
    x: 51.5,
    y: 74,
  },
  {
    id: "MA-03",
    location: "Lepas Pantai Timur",
    active: true,
    time: "19.16",
    bars: 3,
    shipsCount: "1",
    x: 66.5,
    y: 12.5,
  },
  {
    id: "MA-04",
    location: "Lepas Pantai Barat",
    active: false,
    time: "18.52",
    bars: 1,
    shipsCount: "0",
    x: 87.5,
    y: 65,
  },
  {
    id: "MA-05",
    location: "Teluk Selatan",
    active: true,
    time: "19.15",
    bars: 4,
    shipsCount: "0",
    x: 26.5,
    y: 84.5,
  },
];

const INITIAL_EVENTS: RadarEventItem[] = [
  {
    time: "19.18",
    text: "SOS diterima dari KM Samudra Jaya via MA-02",
    sos: true,
  },
  {
    time: "19.14",
    text: "KM Bahari 07 kembali masuk jangkauan MA-01",
  },
  {
    time: "19.12",
    text: "MA-04 tidak ada update lebih dari 20 menit",
  },
  {
    time: "19.10",
    text: "KM Mutiara terhubung ke MA-03",
  },
  {
    time: "18.52",
    text: "Sinyal terakhir MA-04 diterima",
  },
  {
    time: "18.30",
    text: "Pemindaian radar dimulai",
  },
];

const SOS_STEPS = ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"] as const;
const RANGE_OPTIONS = [10, 25, 50, 100] as const;

function SailboatIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
      <path d="M12 4.5v11" />
      <path d="M12 5.5l6.5 7.5H12" />
    </svg>
  );
}

export default function RadarKapalPage() {
  const [ships] = useState<ShipRadarItem[]>(INITIAL_SHIPS);
  const [buoys, setBuoys] = useState<BuoyRadarItem[]>(INITIAL_BUOYS);
  const events = INITIAL_EVENTS;

  const [rangeKm, setRangeKm] = useState<(typeof RANGE_OPTIONS)[number]>(50);
  const [layers, setLayers] = useState({
    kapal: true,
    mercusuar: true,
    sos: true,
    jejak: false,
  });
  const [contactTab, setContactTab] = useState<"Semua" | "Kapal" | "Mercusuar">(
    "Semua"
  );
  const [selectedContact, setSelectedContact] = useState<string>("KM Samudra Jaya");
  const [sosStepIdx, setSosStepIdx] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [radarZoom, setRadarZoom] = useState(1);
  const [reloading, setReloading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            buoys?: {
              id: string;
              location: string;
              active: boolean;
              time: string;
              bars: number;
            }[];
          } | null
        ) => {
          if (!active || !data?.ok || !Array.isArray(data.buoys)) return;
          setBuoys((prev) =>
            prev.map((item) => {
              const live = data.buoys?.find((b) => b.id === item.id);
              if (!live) return item;
              return {
                ...item,
                location: live.location,
                active: live.active,
                bars: live.bars,
              };
            })
          );
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Sync ESC / browser fullscreen exit
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    }
    function handleFsChange() {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, [isFullscreen]);

  function flashNotice(text: string) {
    setNotice(text);
    setTimeout(() => {
      setNotice((prev) => (prev === text ? "" : prev));
    }, 3200);
  }

  function enterFullscreen() {
    setIsFullscreen(true);
    if (typeof document !== "undefined" && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreen() {
    setIsFullscreen(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  async function handleReload() {
    setReloading(true);
    try {
      await fetch("/api/dashboard");
      flashNotice("Data radar kapal dan mercusuar apung berhasil diperbarui.");
    } catch {
      flashNotice("Pemindaian radar diperbarui dari data lokal.");
    } finally {
      setTimeout(() => setReloading(false), 350);
    }
  }

  const detectedContacts = useMemo(() => {
    const shipItems = ships.map((s) => ({
      id: s.name,
      name: s.name,
      sub: s.sos ? `SOS · ${s.lastContact}` : `via ${s.buoy} · ${s.lastContact}`,
      type: "Kapal" as const,
      sos: s.sos,
      active: true,
    }));
    const buoyItems = buoys.map((b) => ({
      id: b.id,
      name: `${b.id} ${b.location}`,
      sub: b.active ? `aktif · ${b.time}` : `tidak ada update · ${b.time}`,
      type: "Mercusuar" as const,
      sos: false,
      active: b.active,
    }));
    const all = [...shipItems, ...buoyItems];
    if (contactTab === "Kapal") return all.filter((c) => c.type === "Kapal");
    if (contactTab === "Mercusuar") return all.filter((c) => c.type === "Mercusuar");
    return all;
  }, [ships, buoys, contactTab]);

  const ringStepKm = Math.max(2, Math.round(rangeKm / 5));

  function renderRadarCanvas(fullscreenMode: boolean) {
    const scaleStyle = fullscreenMode
      ? { transform: `scale(${radarZoom})`, transition: "transform 220ms ease" }
      : undefined;

    return (
      <div
        className={`relative w-full h-full overflow-hidden select-none ${
          fullscreenMode ? "bg-[#051436]" : "bg-[#061844] rounded-[12px]"
        }`}
      >
        {/* Base Radar Reticle Layer */}
        <div className="absolute inset-0" style={scaleStyle}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ui/Radar.png"
            alt="Tampilan Radar Kapal"
            className={`w-full h-full pointer-events-none opacity-95 ${
              fullscreenMode ? "object-contain" : "object-cover"
            }`}
          />

          {/* Subtle Sweep Sector & Line */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-[72%] aspect-square rounded-full relative animate-radar-sweep">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "conic-gradient(from 0deg, rgba(56,189,248,0.22) 0deg, rgba(56,189,248,0.03) 42deg, transparent 58deg, transparent 360deg)",
                }}
              />
              <div className="absolute left-1/2 top-0 bottom-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-t from-[#E0F2FE] via-[#7DD3FC] to-transparent" />
            </div>
          </div>

          {/* Optional Trail Lines (Jejak) */}
          {layers.jejak && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {ships.map((s) => (
                <polyline
                  key={s.name}
                  points={s.trail.map(([x, y]) => `${x},${y}`).join(" ")}
                  fill="none"
                  stroke={s.sos ? "#F87171" : "#60A5FA"}
                  strokeWidth="0.45"
                  strokeDasharray="1.5 1.2"
                  opacity="0.85"
                />
              ))}
            </svg>
          )}

          {/* Center Port Marker: Pel. Cilacap */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-2 pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-white ring-4 ring-white/25" />
            <span className="px-2 py-0.5 rounded bg-[#071D4E]/90 border border-white/15 text-[10.5px] font-semibold text-white whitespace-nowrap">
              Pel. Cilacap
            </span>
          </div>

          {/* Buoy Markers */}
          {layers.mercusuar &&
            buoys.map((b) => {
              const isSelected = selectedContact === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedContact(b.id)}
                  style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1.5 group"
                >
                  <span
                    className={`w-2.5 h-2.5 rotate-45 rounded-[2px] transition-transform group-hover:scale-125 ${
                      b.active
                        ? "bg-[#93C5FD] ring-4 ring-[#60A5FA]/25"
                        : "border border-dashed border-[#94A3B8] bg-[#071D4E]"
                    } ${isSelected ? "scale-125 ring-[#38BDF8]/60" : ""}`}
                  />
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                      b.active
                        ? "bg-[#071D4E]/85 text-[#DBEAFE]"
                        : "bg-[#071D4E]/75 text-[#94A3B8]"
                    } ${isSelected ? "ring-1 ring-[#38BDF8]" : ""}`}
                  >
                    {b.id}
                  </span>
                </button>
              );
            })}

          {/* Ship Markers */}
          {ships.map((s) => {
            if (s.sos && !layers.sos) return null;
            if (!s.sos && !layers.kapal) return null;
            const isSelected = selectedContact === s.name;
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => setSelectedContact(s.name)}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-2 group"
              >
                {s.sos ? (
                  <>
                    <span className="relative flex items-center justify-center w-6 h-6">
                      <span className="absolute inset-0 rounded-full bg-[#EF4444]/40 animate-sos-pulse" />
                      <span className="relative w-3 h-3 rounded-full bg-[#DC2626] border-2 border-white shadow" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#DC2626] text-white text-[10.5px] font-bold shadow-md whitespace-nowrap">
                      SOS · {s.name}
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      className={`w-3 h-3 rounded-full bg-white ring-4 ring-[#60A5FA]/35 transition-transform group-hover:scale-125 ${
                        isSelected ? "ring-[#38BDF8]/80 scale-125" : ""
                      }`}
                    />
                    <span
                      className={`px-2 py-0.5 rounded-full bg-[#071D4E]/90 border text-[10.5px] font-semibold text-white whitespace-nowrap ${
                        isSelected ? "border-[#38BDF8]" : "border-white/20"
                      }`}
                    >
                      {s.name}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* NORMAL MODE OVERLAYS */}
        {!fullscreenMode && (
          <>
            {/* Top-left title overlay */}
            <div className="absolute top-3 left-3 z-20 rounded-[10px] bg-[#071A47]/80 border border-white/10 px-3 py-2 backdrop-blur-xs pointer-events-none">
              <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#DBEAFE]">
                RADAR KAPAL
              </p>
              <p className="text-[10px] text-[#93C5FD]">
                Cincin tiap {ringStepKm} km · arah utara di atas
              </p>
            </div>

            {/* Top-right: Fullscreen button RIGHT NEXT TO Compass */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={enterFullscreen}
                title="Tampilkan layar penuh"
                aria-label="Tampilkan radar layar penuh"
                className="w-8 h-8 rounded-[9px] bg-[#071A47]/85 hover:bg-[#1668E3] border border-white/15 text-white inline-flex items-center justify-center transition-colors backdrop-blur-xs shadow-sm"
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
                  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              </button>

              {/* Compass Dial */}
              <div
                title="Utara di atas"
                className="w-9 h-9 rounded-full bg-[#071A47]/85 border border-white/15 flex flex-col items-center justify-center relative backdrop-blur-xs"
              >
                <span className="text-[8px] font-bold text-[#93C5FD] leading-none mb-0.5">
                  U
                </span>
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L10.2 8H5.8L8 1Z" fill="#EF4444" />
                  <path d="M8 15L5.8 8H10.2L8 15Z" fill="#94A3B8" />
                </svg>
              </div>
            </div>

            {/* Bottom-left Legend Pill */}
            <div className="absolute bottom-3 left-3 z-20 rounded-full bg-[#071A47]/85 border border-white/10 px-3 py-1.5 flex flex-wrap items-center gap-3 text-[10px] text-[#DBEAFE] backdrop-blur-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white" />
                <span>Kapal</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                <span>SOS</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rotate-45 bg-[#93C5FD] rounded-[1px]" />
                <span>Mercusuar apung</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                <span className="w-2 h-2 rotate-45 border border-dashed border-[#94A3B8]" />
                <span>Tidak ada update</span>
              </span>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <AdminShell
        title="Radar Kapal"
        dateTimeText="Selasa, 8 Desember 2026 · 19.18"
        activeHref="/radar-kapal"
      >
        <div className="space-y-4">
          {/* Page Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
                Radar Kapal
              </h2>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Pantau posisi kapal, sinyal mercusuar apung, dan SOS secara langsung.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleReload()}
                className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{reloading ? "Memuat..." : "Muat ulang"}</span>
                <svg
                  className={`w-3.5 h-3.5 ${reloading ? "animate-spin" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                  <polyline points="21 3 21 9 15 9" />
                </svg>
              </button>

              <span className="h-[34px] px-3.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1668E3] text-[11px] font-bold tracking-wide inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1668E3] animate-pulse" />
                <span>MEMINDAI</span>
              </span>
            </div>
          </div>

          {notice && (
            <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 text-[12px] font-medium text-[#1E40AF]">
              {notice}
            </div>
          )}

          {/* Top 2-Column Grid: Radar Langsung + Right SOS & Kontak Terdeteksi */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_316px] gap-4 items-stretch">
            {/* LEFT: Radar Langsung Card */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col gap-3">
              {/* Card Top Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[14px] font-bold text-[#0F172A] mr-1">
                    Radar Langsung
                  </h3>
                  {(
                    [
                      { key: "kapal", label: "Kapal" },
                      { key: "mercusuar", label: "Mercusuar" },
                      { key: "sos", label: "SOS" },
                      { key: "jejak", label: "Jejak" },
                    ] as const
                  ).map((chip) => {
                    const active = layers[chip.key];
                    return (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() =>
                          setLayers((prev) => ({
                            ...prev,
                            [chip.key]: !prev[chip.key],
                          }))
                        }
                        className={`h-[26px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                          active
                            ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#1668E3]"
                            : "bg-white border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? "bg-[#1668E3]" : "bg-[#CBD5E1]"
                          }`}
                        />
                        <span>{chip.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#94A3B8] mr-1">
                    Jangkauan:
                  </span>
                  {RANGE_OPTIONS.map((r) => {
                    const active = rangeKm === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRangeKm(r)}
                        className={`h-[26px] px-2.5 rounded-full text-[11px] font-semibold transition-colors ${
                          active
                            ? "bg-[#1668E3] text-white"
                            : "bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {r} km
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Radar Canvas */}
              <div className="h-[380px] sm:h-[420px] w-full">
                {renderRadarCanvas(false)}
              </div>

              {/* 4 Radar Summary Strip Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "SOS aktif", val: "1", cls: "text-[#DC2626]" },
                  { label: "Kapal terpantau", val: "3", cls: "text-[#0F172A]" },
                  { label: "Mercusuar aktif", val: "5/6", cls: "text-[#0F172A]" },
                  { label: "Update terakhir", val: "19.18", cls: "text-[#0F172A]" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="text-[11px] text-[#64748B]">{s.label}</span>
                    <span className={`text-[14px] font-bold tabular-nums ${s.cls}`}>
                      {s.val}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* RIGHT COLUMN: SOS Alert Card + Kontak Terdeteksi */}
            <div className="flex flex-col gap-4">
              {/* SOS Alert Card */}
              <section className="rounded-[14px] bg-white border border-[#FECACA] border-l-4 border-l-[#DC2626] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold tracking-wide">
                    SOS AKTIF · 1 SINYAL
                  </span>
                  <span className="text-[11px] text-[#94A3B8] tabular-nums">
                    19.18
                  </span>
                </div>

                <div>
                  <h3 className="text-[16px] font-bold text-[#0F172A] leading-tight">
                    KM Samudra Jaya
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mt-0.5">
                    Nahkoda Budi · 6 kru · Perairan Selatan Cilacap
                  </p>
                </div>

                <div className="space-y-1.5 text-[11.5px] pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Posisi</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      7°41&apos;S 109°02&apos;E
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Diterima via</span>
                    <span className="font-bold text-[#0F172A]">
                      Mercusuar MA-02
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Jarak dari pelabuhan</span>
                    <span className="font-bold text-[#0F172A]">38 km</span>
                  </div>
                </div>

                {/* 4-Step SOS Progress */}
                <div className="pt-2">
                  <div className="relative flex items-center justify-between">
                    <span
                      aria-hidden="true"
                      className="absolute left-3 right-3 top-[7px] h-[1.5px] bg-[#E2E8F0]"
                    />
                    {SOS_STEPS.map((step, idx) => {
                      const done = idx <= sosStepIdx;
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => setSosStepIdx(idx)}
                          className="relative z-10 flex flex-col items-center gap-1"
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${
                              done
                                ? "bg-[#DC2626] border-[#DC2626] text-white"
                                : "bg-white border-[#CBD5E1]"
                            }`}
                          >
                            {done && (
                              <svg
                                className="w-2 h-2"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </span>
                          <span
                            className={`text-[9.5px] font-semibold ${
                              done ? "text-[#DC2626]" : "text-[#94A3B8]"
                            }`}
                          >
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/sos-insiden/INS-0128"
                    className="h-[34px] rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11.5px] font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Tangani Insiden
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      flashNotice("Menghubungi Nahkoda Budi (0812-3456-7801)...")
                    }
                    className="h-[34px] rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                  >
                    Hubungi Nahkoda
                  </button>
                </div>
              </section>

              {/* Kontak Terdeteksi Card */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-[#0F172A]">
                    Kontak Terdeteksi
                  </h3>
                  <span className="text-[11.5px] font-bold text-[#64748B] tabular-nums">
                    {detectedContacts.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(["Semua", "Kapal", "Mercusuar"] as const).map((tab) => {
                    const active = contactTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setContactTab(tab)}
                        className={`h-[24px] px-2.5 rounded-full text-[10.5px] font-semibold transition-colors ${
                          active
                            ? "bg-[#1668E3] text-white"
                            : "bg-white border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <ul className="divide-y divide-[#F1F5F9] text-[11.5px] flex-1 overflow-y-auto">
                  {detectedContacts.map((c) => {
                    const selected = selectedContact === c.id;
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedContact(c.id)}
                          className={`w-full py-2 px-1.5 rounded-[7px] flex items-center justify-between gap-2 text-left transition-colors ${
                            selected ? "bg-[#EFF6FF]" : "hover:bg-[#FAFBFD]"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            {c.type === "Kapal" ? (
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  c.sos
                                    ? "bg-[#DC2626]"
                                    : "border-2 border-[#1668E3] bg-white"
                                }`}
                              />
                            ) : (
                              <span
                                className={`w-2 h-2 rotate-45 rounded-[1px] shrink-0 ${
                                  c.active
                                    ? "bg-[#1668E3]"
                                    : "border border-dashed border-[#94A3B8]"
                                }`}
                              />
                            )}
                            <span
                              className={`truncate font-semibold ${
                                c.sos ? "text-[#DC2626]" : "text-[#0F172A]"
                              }`}
                            >
                              {c.name}
                            </span>
                          </span>
                          <span
                            className={`text-[10px] shrink-0 tabular-nums ${
                              c.sos ? "text-[#DC2626] font-semibold" : "text-[#94A3B8]"
                            }`}
                          >
                            {c.sub}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          </div>

          {/* Middle Card: Kapal Terpantau */}
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[9px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
                  <SailboatIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                    Kapal Terpantau
                  </h3>
                  <p className="text-[11px] text-[#94A3B8]">
                    Posisi dan status koneksi tiap kapal yang sedang berlayar
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                  {ships.length} kapal
                </span>
                <Link
                  href="/live-maps"
                  className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                >
                  Buka Live Maps
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2 pr-3">KAPAL</th>
                    <th className="py-2 px-3">NAHKODA · KRU</th>
                    <th className="py-2 px-3">POSISI</th>
                    <th className="py-2 px-3">JARAK</th>
                    <th className="py-2 px-3">KECEPATAN</th>
                    <th className="py-2 px-3">MERCUSUAR</th>
                    <th className="py-2 px-3">KONTAK TERAKHIR</th>
                    <th className="py-2 px-3">STATUS</th>
                    <th className="py-2 pl-3 text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                  {ships.map((s) => (
                    <tr key={s.name} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 pr-3 font-bold text-[#0F172A] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <SailboatIcon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              s.sos ? "text-[#DC2626]" : "text-[#1668E3]"
                            }`}
                          />
                          <span>{s.name}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#475569] whitespace-nowrap">
                        {s.skipper} · {s.crew} kru
                      </td>
                      <td className="py-3 px-3 text-[#475569] tabular-nums whitespace-nowrap">
                        {s.position}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A] whitespace-nowrap">
                        {s.distanceKm} km
                      </td>
                      <td className="py-3 px-3 text-[#475569] whitespace-nowrap">
                        {s.speed}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A] whitespace-nowrap">
                        {s.buoy}
                      </td>
                      <td className="py-3 px-3 text-[#64748B] tabular-nums whitespace-nowrap">
                        {s.lastContact}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            s.sos
                              ? "bg-[#FEE2E2] text-[#DC2626]"
                              : "bg-[#EFF6FF] text-[#1668E3]"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {s.sos && (
                            <Link
                              href="/sos-insiden/INS-0128"
                              className="h-[28px] px-3 rounded-[7px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold inline-flex items-center transition-colors"
                            >
                              Tangani
                            </Link>
                          )}
                          <Link
                            href={`/data-kapal/${findVesselIdByName(s.name)}`}
                            className="h-[28px] px-3 rounded-[7px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[11px] font-semibold inline-flex items-center transition-colors"
                          >
                            Detail Kapal
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottom 2-Column Row: Status Mercusuar Apung + Riwayat Kejadian Radar */}
          <div className="grid grid-cols-1 xl:grid-cols-[54fr_46fr] gap-4">
            {/* Status Mercusuar Apung */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-[9px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="4.5" />
                      <path d="M12 12l5-5" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                      Status Mercusuar Apung
                    </h3>
                    <p className="text-[11px] text-[#94A3B8]">
                      Kondisi sinyal dan kapal yang berada dalam area tiap mercusuar
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                    5 dari 6 aktif
                  </span>
                  <Link
                    href="/mercusuar-apung"
                    className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Kelola
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      <th className="py-2 pr-3">MERCUSUAR</th>
                      <th className="py-2 px-3">SINYAL</th>
                      <th className="py-2 px-3">KAPAL</th>
                      <th className="py-2 px-3">STATUS</th>
                      <th className="py-2 pl-3 text-right">UPDATE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {buoys.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-2.5 h-2.5 rotate-45 rounded-[2px] shrink-0 ${
                                b.active
                                  ? "bg-[#1668E3]"
                                  : "border-2 border-[#94A3B8] bg-white"
                              }`}
                            />
                            <div>
                              <Link
                                href={`/mercusuar-apung/${b.id}`}
                                className="font-bold text-[#0F172A] hover:text-[#1668E3] leading-tight transition-colors"
                              >
                                {b.id}
                              </Link>
                              <p className="text-[10.5px] text-[#94A3B8]">
                                {b.location}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-end gap-[2px] h-3.5">
                            {[1, 2, 3, 4].map((lvl) => (
                              <span
                                key={lvl}
                                className={`w-[2.5px] rounded-full ${
                                  b.active && lvl <= b.bars
                                    ? "bg-[#1668E3]"
                                    : "bg-[#CBD5E1]"
                                }`}
                                style={{ height: `${lvl * 3 + 2}px` }}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                          {b.shipsCount}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              b.active
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : "bg-[#F1F5F9] text-[#64748B]"
                            }`}
                          >
                            {b.active ? "Aktif" : "Tidak ada update"}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right text-[#94A3B8] tabular-nums">
                          {b.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Riwayat Kejadian Radar */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-[9px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    >
                      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                      Riwayat Kejadian Radar
                    </h3>
                    <p className="text-[11px] text-[#94A3B8]">
                      Kejadian sinyal, SOS, dan perubahan status hari ini
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                    {events.length} kejadian
                  </span>
                  <Link
                    href="/dashboard#aktivitas"
                    className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Lihat Semua
                  </Link>
                </div>
              </div>

              <ul className="space-y-3.5 pt-1 relative">
                {events.slice(0, 6).map((ev, idx, arr) => (
                  <li
                    key={`${ev.time}-${ev.text}-${idx}`}
                    className="flex items-start gap-3 text-[12px] relative"
                  >
                    <span className="w-10 text-[11px] text-[#94A3B8] tabular-nums shrink-0 pt-0.5">
                      {ev.time}
                    </span>
                    <div className="relative flex flex-col items-center pt-1.5">
                      {idx < arr.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute top-3 bottom-[-22px] w-[1.5px] bg-[#E2E8F0]"
                        />
                      )}
                      <span
                        className={`w-2 h-2 rounded-full relative z-10 ${
                          ev.sos ? "bg-[#DC2626]" : "bg-[#1668E3]"
                        }`}
                      />
                    </div>
                    <p
                      className={`leading-snug ${
                        ev.sos
                          ? "font-bold text-[#DC2626]"
                          : "font-medium text-[#334155]"
                      }`}
                    >
                      {ev.text}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </AdminShell>

      {/* ==================================================================
          FULLSCREEN RADAR COMMAND OVERLAY
          ================================================================== */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Radar Kapal Mode Layar Penuh"
          className="animate-modal-in fixed inset-0 z-50 bg-[#051436] text-white overflow-hidden"
        >
          {/* Full-bleed Radar Canvas */}
          <div className="absolute inset-0">{renderRadarCanvas(true)}</div>

          {/* TOP FLOATING HUD BAR */}
          <header className="absolute top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
            {/* Top-left: Back + Brand + Title */}
            <div className="flex items-center gap-3 pointer-events-auto">
              <button
                type="button"
                onClick={exitFullscreen}
                aria-label="Keluar dari layar penuh"
                className="w-9 h-9 rounded-[10px] bg-[#071A47]/85 hover:bg-[#1668E3] border border-white/15 text-white inline-flex items-center justify-center backdrop-blur-md transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div className="flex items-center gap-2">
                <OceanicEmblem size={28} white />
                <OceanicWordmark width={76} height={30} white />
              </div>

              <div className="pl-2 border-l border-white/15">
                <p className="text-[14px] font-bold leading-tight text-white">
                  Radar Kapal
                </p>
                <p className="text-[10.5px] text-[#93C5FD]">
                  Mode layar penuh · Perairan Cilacap
                </p>
              </div>
            </div>

            {/* Top-right: Timestamp + MEMINDAI + Range Pills + Exit Fullscreen */}
            <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
              <span className="hidden md:inline text-[11.5px] text-[#93C5FD] mr-1">
                Selasa, 8 Des 2026 · 19.18
              </span>

              <span className="h-8 px-3 rounded-full bg-[#071A47]/85 border border-white/15 text-[#DBEAFE] text-[10.5px] font-bold tracking-wide inline-flex items-center gap-1.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
                <span>MEMINDAI</span>
              </span>

              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#071A47]/85 border border-white/15 backdrop-blur-md">
                {RANGE_OPTIONS.map((r) => {
                  const active = rangeKm === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRangeKm(r)}
                      className={`h-6 px-2.5 rounded-full text-[10.5px] font-semibold transition-colors ${
                        active
                          ? "bg-[#1668E3] text-white"
                          : "text-[#CBD5E1] hover:text-white"
                      }`}
                    >
                      {r} km
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={exitFullscreen}
                title="Keluar layar penuh (ESC)"
                aria-label="Keluar layar penuh"
                className="w-9 h-9 rounded-[10px] bg-[#071A47]/85 hover:bg-[#1668E3] border border-white/15 text-white inline-flex items-center justify-center backdrop-blur-md transition-colors"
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
                  <path d="M4 14h6v6" />
                  <path d="M20 10h-6V4" />
                  <path d="m14 10 7-7" />
                  <path d="m3 21 7-7" />
                </svg>
              </button>
            </div>
          </header>

          {/* LEFT FLOATING ZOOM & LAYER TOOLBAR */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2">
            <div className="rounded-[12px] bg-[#071A47]/85 border border-white/15 p-1.5 flex flex-col items-center gap-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setRadarZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                aria-label="Perbesar radar"
                className="w-7 h-7 rounded-[7px] hover:bg-white/15 text-white text-[15px] font-bold inline-flex items-center justify-center"
              >
                +
              </button>
              <div className="py-1 text-center leading-tight">
                <p className="text-[7.5px] uppercase tracking-wider text-[#93C5FD]">
                  ZOOM
                </p>
                <p className="text-[11px] font-bold text-white">{rangeKm}</p>
                <p className="text-[8.5px] text-[#93C5FD]">km</p>
              </div>
              <button
                type="button"
                onClick={() => setRadarZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                aria-label="Perkecil radar"
                className="w-7 h-7 rounded-[7px] hover:bg-white/15 text-white text-[15px] font-bold inline-flex items-center justify-center"
              >
                -
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRadarZoom(1)}
              title="Pusatkan radar"
              aria-label="Pusatkan radar"
              className="w-9 h-9 rounded-[10px] bg-[#071A47]/85 hover:bg-white/15 border border-white/15 text-white inline-flex items-center justify-center backdrop-blur-md"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() =>
                setLayers((prev) => ({ ...prev, jejak: !prev.jejak }))
              }
              title="Tampilkan / sembunyikan jejak kapal"
              aria-label="Toggle layer jejak"
              className={`w-9 h-9 rounded-[10px] border inline-flex items-center justify-center backdrop-blur-md transition-colors ${
                layers.jejak
                  ? "bg-[#1668E3] border-[#60A5FA] text-white"
                  : "bg-[#071A47]/85 hover:bg-white/15 border-white/15 text-white"
              }`}
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 12 12 17 22 12" />
                <polyline points="2 17 12 22 22 17" />
              </svg>
            </button>
          </div>

          {/* RIGHT FLOATING GLASS OVERLAY COLUMN */}
          <aside className="hidden lg:flex flex-col gap-3 absolute top-16 right-4 bottom-20 w-[296px] z-30">
            {/* Dark Glass SOS Card */}
            <div className="rounded-[14px] bg-[#071A47]/85 border border-white/15 border-l-4 border-l-[#EF4444] p-4 backdrop-blur-md space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[9.5px] font-bold tracking-wide">
                  SOS AKTIF · 1 SINYAL
                </span>
                <span className="text-[10.5px] text-[#93C5FD] tabular-nums">
                  19.18
                </span>
              </div>

              <div>
                <h3 className="text-[15px] font-bold text-white leading-tight">
                  KM Samudra Jaya
                </h3>
                <p className="text-[11px] text-[#93C5FD]">
                  Nahkoda Budi · 6 kru
                </p>
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#93C5FD]">Posisi</span>
                  <span className="font-bold text-white tabular-nums">
                    7°41&apos;S 109°02&apos;E
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#93C5FD]">Diterima via</span>
                  <span className="font-bold text-white">Mercusuar MA-02</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#93C5FD]">Jarak dari pelabuhan</span>
                  <span className="font-bold text-white">38 km</span>
                </div>
              </div>

              <div className="pt-1.5 relative flex items-center justify-between">
                <span
                  aria-hidden="true"
                  className="absolute left-3 right-3 top-[12px] h-[1px] bg-white/20"
                />
                {SOS_STEPS.map((step, idx) => {
                  const done = idx <= sosStepIdx;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setSosStepIdx(idx)}
                      className="relative z-10 flex flex-col items-center gap-1"
                    >
                      <span
                        className={`w-3 h-3 rounded-full border ${
                          done
                            ? "bg-[#EF4444] border-[#EF4444]"
                            : "bg-[#071A47] border-white/40"
                        }`}
                      />
                      <span
                        className={`text-[9px] font-semibold ${
                          done ? "text-[#FCA5A5]" : "text-white/55"
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dark Glass Kontak Terdeteksi */}
            <div className="rounded-[14px] bg-[#071A47]/85 border border-white/15 p-4 backdrop-blur-md flex-1 min-h-0 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-bold text-white">
                  Kontak Terdeteksi
                </h3>
                <span className="text-[11px] font-bold text-[#93C5FD]">
                  {detectedContacts.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(["Semua", "Kapal", "Mercusuar"] as const).map((tab) => {
                  const active = contactTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setContactTab(tab)}
                      className={`h-[24px] px-2.5 rounded-full text-[10px] font-semibold transition-colors ${
                        active
                          ? "bg-[#1668E3] text-white"
                          : "bg-white/10 text-[#CBD5E1] hover:bg-white/15"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <ul className="divide-y divide-white/10 text-[11px] flex-1 overflow-y-auto pr-1">
                {detectedContacts.map((c) => {
                  const selected = selectedContact === c.id;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedContact(c.id)}
                        className={`w-full py-2 px-1.5 rounded-[7px] flex items-start gap-2 text-left transition-colors ${
                          selected ? "bg-white/15" : "hover:bg-white/10"
                        }`}
                      >
                        {c.type === "Kapal" ? (
                          <span
                            className={`w-2 h-2 rounded-full mt-1 shrink-0 ${
                              c.sos ? "bg-[#EF4444]" : "bg-white"
                            }`}
                          />
                        ) : (
                          <span
                            className={`w-2 h-2 rotate-45 mt-1 shrink-0 ${
                              c.active
                                ? "bg-[#60A5FA]"
                                : "border border-dashed border-white/50"
                            }`}
                          />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`font-semibold truncate ${
                              c.sos ? "text-[#FCA5A5]" : "text-white"
                            }`}
                          >
                            {c.name}
                          </p>
                          <p className="text-[9.5px] text-white/60 truncate">
                            {c.sub}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Bottom Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/sos-insiden/INS-0128"
                onClick={() => setIsFullscreen(false)}
                className="h-9 rounded-[9px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11.5px] font-semibold inline-flex items-center justify-center transition-colors"
              >
                Tangani Insiden
              </Link>
              <button
                type="button"
                onClick={() =>
                  flashNotice("Menghubungi Nahkoda Budi (0812-3456-7801)...")
                }
                className="h-9 rounded-[9px] bg-[#071A47]/85 hover:bg-white/15 border border-white/20 text-white text-[11.5px] font-semibold backdrop-blur-md transition-colors"
              >
                Hubungi Nahkoda
              </button>
            </div>
          </aside>

          {/* BOTTOM FLOATING HUD BAR */}
          <footer className="absolute bottom-4 left-4 right-4 z-30 flex flex-wrap items-end justify-between gap-3 pointer-events-none">
            {/* Left Legend + Scale Bar */}
            <div className="flex flex-wrap items-center gap-4 pointer-events-auto">
              <div className="rounded-[10px] bg-[#071A47]/85 border border-white/15 px-3.5 py-2 flex flex-wrap items-center gap-3.5 text-[10.5px] text-[#DBEAFE] backdrop-blur-md">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>Kapal</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  <span>SOS</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rotate-45 bg-[#60A5FA]" />
                  <span>Mercusuar apung</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/60">
                  <span className="w-2 h-2 rotate-45 border border-dashed border-white/50" />
                  <span>Tidak ada update</span>
                </span>
              </div>

              <div className="hidden sm:flex flex-col items-center text-[10px] text-[#DBEAFE]">
                <span>{ringStepKm} km</span>
                <div className="w-16 h-1.5 border-b border-l border-r border-white/70 mt-0.5" />
              </div>
            </div>

            {/* Center Coordinates Pill */}
            <div className="hidden xl:flex rounded-[10px] bg-[#071A47]/85 border border-white/15 px-4 py-2 text-[10.5px] text-[#93C5FD] tabular-nums backdrop-blur-md">
              7°43&apos;S 109°00&apos;E · Skala 1:{rangeKm} km
            </div>

            {/* Right 4 Dark Glass KPI Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pointer-events-auto">
              {[
                { label: "SOS aktif", val: "1", cls: "text-[#F87171]" },
                { label: "Kapal terpantau", val: "3", cls: "text-white" },
                { label: "Mercusuar aktif", val: "5/6", cls: "text-white" },
                { label: "Update terakhir", val: "19.18", cls: "text-white" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[10px] bg-[#071A47]/85 border border-white/15 px-3 py-1.5 min-w-[92px] backdrop-blur-md"
                >
                  <p className="text-[9.5px] text-[#93C5FD]">{s.label}</p>
                  <p className={`text-[13.5px] font-bold tabular-nums ${s.cls}`}>
                    {s.val}
                  </p>
                </div>
              ))}
            </div>
          </footer>
        </div>
      )}
    </>
  );
}
