"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { BuoyIllustration } from "@/components/buoy-illustration";
import {
  BuoyOperationalStatus,
  getBuoysServerSnapshot,
  getBuoysSnapshot,
  subscribeBuoys,
} from "@/components/buoy-data";

type BuoyTabFilter =
  | "Semua"
  | "Aktif"
  | "Tidak Ada Update"
  | "Dalam Perawatan";

function buoyStatusPillClass(status: BuoyOperationalStatus): string {
  switch (status) {
    case "Aktif":
      return "bg-white/95 text-[#1463FF] border border-[#DCE8FF]";
    case "Tidak ada update":
      return "bg-white text-[#475569] border border-[#DCE4F0]";
    case "Dalam perawatan":
      return "bg-white text-[#475569] border border-[#DCE4F0]";
    default:
      return "bg-[#F1F5F9] text-[#475569]";
  }
}

export default function MercusuarApungPage() {
  const buoys = useSyncExternalStore(
    subscribeBuoys,
    getBuoysSnapshot,
    getBuoysServerSnapshot
  );

  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("Semua Zona");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [activeTab, setActiveTab] = useState<BuoyTabFilter>("Semua");
  const [focusedBuoyId, setFocusedBuoyId] = useState<string | null>(null);

  const activeCount = buoys.filter((b) => b.status === "Aktif").length;
  const noUpdateCount = buoys.filter(
    (b) => b.status === "Tidak ada update"
  ).length;
  const maintenanceCount = buoys.filter(
    (b) => b.status === "Dalam perawatan"
  ).length;

  const avgSignal = useMemo(() => {
    const signals = buoys
      .map((b) => b.signalPct)
      .filter((v): v is number => typeof v === "number" && v > 0);
    if (signals.length === 0) return 0;
    return Math.round(signals.reduce((a, b) => a + b, 0) / signals.length);
  }, [buoys]);

  const avgBattery = useMemo(() => {
    const activeSet = buoys.filter((b) => b.status !== "Dalam perawatan");
    if (activeSet.length === 0) return 0;
    return Math.round(
      activeSet.reduce((sum, b) => sum + b.batteryPct, 0) / activeSet.length
    );
  }, [buoys]);

  const connectedShipsTotal = buoys.reduce(
    (sum, b) => sum + b.connectedShipsCount,
    0
  );

  const zoneOptions = useMemo(
    () => ["Semua Zona", ...Array.from(new Set(buoys.map((b) => b.zone)))],
    [buoys]
  );

  const filteredBuoys = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buoys.filter((b) => {
      if (activeTab === "Aktif" && b.status !== "Aktif") return false;
      if (activeTab === "Tidak Ada Update" && b.status !== "Tidak ada update")
        return false;
      if (activeTab === "Dalam Perawatan" && b.status !== "Dalam perawatan")
        return false;
      if (zoneFilter !== "Semua Zona" && b.zone !== zoneFilter) return false;
      if (statusFilter !== "Semua Status" && b.status !== statusFilter)
        return false;
      if (q) {
        const hay = `${b.id} ${b.location} ${b.zone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [buoys, search, zoneFilter, statusFilter, activeTab]);

  const mapVisibleBuoys = buoys.filter(
    (b) => b.status !== "Dalam perawatan" && b.status !== "Belum dipasang"
  );
  const maintenanceBuoys = buoys.filter((b) => b.status === "Dalam perawatan");

  return (
    <AdminShell
      title="Mercusuar Apung"
      activeHref="/mercusuar-apung"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
              Mercusuar Apung
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Data induk mercusuar apung yang menerima sinyal kapal di laut.
              Dasar untuk Radar, Live Maps, dan peringatan.
            </p>
          </div>
          <Link
            href="/mercusuar-apung/tambah"
            className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
          >
            <span>+ Tambah Mercusuar</span>
          </Link>
        </div>

        {/* 4 KPI Cards */}
        <section className="stagger-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[
            {
              value: String(buoys.length),
              label: "Total Mercusuar",
              meta: "unit terpasang",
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
                  <circle cx="12" cy="12" r="1" fill="currentColor" />
                </svg>
              ),
            },
            {
              value: String(activeCount),
              label: "Aktif",
              meta: "menerima sinyal",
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
                  <rect x="4" y="4" width="16" height="16" rx="4" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              ),
            },
            {
              value: String(noUpdateCount),
              label: "Tidak Ada Update",
              meta: "MA-04 · 27 mnt",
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
            {
              value: String(maintenanceCount),
              label: "Dalam Perawatan",
              meta: maintenanceBuoys[0]?.id ?? "MA-06",
              icon: (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="2.5" />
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

        {/* Search + Dropdowns */}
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
              placeholder="Cari ID unit, nama lokasi, atau zona..."
              className="w-full h-[38px] pl-9 pr-3 rounded-[10px] bg-white border border-[#E2E8F0] text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF]"
            />
          </div>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter zona mercusuar"
            className="h-[38px] px-3 pr-7 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] focus:outline-none focus:border-[#1463FF]"
          >
            {zoneOptions.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status mercusuar"
            className="h-[38px] px-3 pr-7 rounded-[10px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155] focus:outline-none focus:border-[#1463FF]"
          >
            <option value="Semua Status">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Tidak ada update">Tidak ada update</option>
            <option value="Dalam perawatan">Dalam perawatan</option>
          </select>
        </section>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "Semua", label: `Semua (${buoys.length})` },
              { key: "Aktif", label: `Aktif (${activeCount})` },
              {
                key: "Tidak Ada Update",
                label: `Tidak Ada Update (${noUpdateCount})`,
              },
              {
                key: "Dalam Perawatan",
                label: `Dalam Perawatan (${maintenanceCount})`,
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

        {/* Interactive Map + Status Jaringan */}
        <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_325px] gap-4 items-stretch">
          {/* Sea Map Container */}
          <div className="relative rounded-[16px] overflow-hidden bg-[#061A4A] border border-[#0F2F78] min-h-[290px] shadow-[0_6px_22px_rgba(6,26,74,0.18)]">
            <svg
              viewBox="0 0 820 310"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full block"
              role="img"
              aria-label="Peta Mercusuar Apung Perairan Cilacap"
            >
              <defs>
                <linearGradient id="buoy-sea-bg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#09276E" />
                  <stop offset="100%" stopColor="#04153E" />
                </linearGradient>
                <radialGradient id="buoy-range-fill" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.03" />
                </radialGradient>
                <radialGradient id="buoy-sos-fill" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0.05" />
                </radialGradient>
              </defs>

              <rect width="820" height="310" fill="url(#buoy-sea-bg)" />

              {/* Subtle grid & coastline */}
              <g stroke="#1E40AF" strokeOpacity="0.24" strokeWidth="1">
                <line x1="0" y1="85" x2="820" y2="85" />
                <line x1="0" y1="165" x2="820" y2="165" />
                <line x1="0" y1="245" x2="820" y2="245" />
                <line x1="205" y1="0" x2="205" y2="310" />
                <line x1="410" y1="0" x2="410" y2="310" />
                <line x1="615" y1="0" x2="615" y2="310" />
              </g>

              {/* Coastline & Pel. Cilacap */}
              <path
                d="M0 44 Q140 16 260 40 T490 28 T710 38 L820 24 L820 0 L0 0 Z"
                fill="#0D3182"
                stroke="#3B82F6"
                strokeOpacity="0.35"
              />
              <path
                d="M210 42 Q265 80 340 46 Z"
                fill="#143D99"
                stroke="#60A5FA"
                strokeOpacity="0.3"
              />
              <circle
                cx="458"
                cy="33"
                r="4.5"
                fill="#E0E7FF"
                stroke="#1463FF"
                strokeWidth="2"
              />
              <rect
                x="468"
                y="21"
                width="64"
                height="18"
                rx="5"
                fill="#071947"
                fillOpacity="0.88"
                stroke="#3B82F6"
                strokeOpacity="0.3"
              />
              <text
                x="500"
                y="33"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="9.5"
                fontWeight="700"
              >
                Pel. Cilacap
              </text>

              {/* Outer Operational Boundary */}
              <path
                d="M52 130 Q180 86 458 46 Q680 96 778 148 L748 250 Q420 296 72 246 Z"
                fill="none"
                stroke="#60A5FA"
                strokeOpacity="0.32"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />

              {/* Sea routes from Pel. Cilacap */}
              <path
                d="M458 36 Q390 88 214 118"
                fill="none"
                stroke="#60A5FA"
                strokeOpacity="0.4"
                strokeWidth="1.3"
              />
              <path
                d="M458 36 Q435 125 385 128 Q350 185 336 214"
                fill="none"
                stroke="#93C5FD"
                strokeOpacity="0.45"
                strokeWidth="1.3"
              />
              <path
                d="M458 36 Q530 110 612 138"
                fill="none"
                stroke="#60A5FA"
                strokeOpacity="0.4"
                strokeWidth="1.3"
              />

              {/* SOS Danger Zone around MA-05 */}
              <ellipse
                cx="336"
                cy="208"
                rx="88"
                ry="38"
                fill="url(#buoy-sos-fill)"
                stroke="#EF4444"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <path
                d="M366 178 L377 196 L355 196 Z"
                fill="#DC2626"
                stroke="#FCA5A5"
                strokeWidth="1.2"
              />
              <text
                x="366"
                y="193"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="8.5"
                fontWeight="800"
              >
                !
              </text>

              {/* Buoy Nodes & Signal Rings */}
              {mapVisibleBuoys.map((b) => {
                const cx = (b.mapPos.x / 100) * 820;
                const cy = (b.mapPos.y / 100) * 310;
                const isActive = b.status === "Aktif";
                const isFocused = focusedBuoyId === b.id;

                return (
                  <g
                    key={b.id}
                    className="cursor-pointer"
                    onClick={() => setFocusedBuoyId(b.id)}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={b.rangeKm >= 30 ? 74 : 60}
                      fill="url(#buoy-range-fill)"
                      stroke={isActive ? "#60A5FA" : "#94A3B8"}
                      strokeOpacity={isFocused ? 0.85 : 0.35}
                      strokeWidth={isFocused ? 1.5 : 1}
                      strokeDasharray="3 4"
                    />
                    {isFocused && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r="14"
                        fill="none"
                        stroke="#93C5FD"
                        strokeWidth="1.5"
                      />
                    )}
                    <polygon
                      points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
                      fill={isActive ? "#3B82F6" : "#64748B"}
                      stroke="#E0E7FF"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={cx + 9}
                      y={cy - 10}
                      width="42"
                      height="17"
                      rx="4"
                      fill="#041232"
                      fillOpacity="0.88"
                      stroke={isActive ? "#3B82F6" : "#64748B"}
                      strokeOpacity="0.45"
                    />
                    <text
                      x={cx + 30}
                      y={cy + 2}
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="9"
                      fontWeight="700"
                    >
                      {b.id}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Top-left floating badge */}
            <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-[9px] bg-[#041234]/85 border border-[#3B82F6]/30 text-white text-[11px] font-bold backdrop-blur-sm">
              Peta Mercusuar Apung · Perairan Cilacap
            </div>

            {/* Quick selected pill */}
            {focusedBuoyId && (
              <Link
                href={`/mercusuar-apung/${focusedBuoyId}`}
                className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11px] font-semibold shadow-md transition-colors"
              >
                Buka Detail {focusedBuoyId} →
              </Link>
            )}

            {/* Bottom Legend */}
            <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-[9px] bg-[#041234]/85 border border-white/10 text-[10.5px] text-[#E2E8F0] backdrop-blur-sm">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                <span>Aktif</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                <span>Tidak ada update</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#60A5FA]" />
                <span>Jangkauan sinyal</span>
              </span>
            </div>

            {maintenanceBuoys.length > 0 && (
              <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-[8px] bg-[#041234]/85 text-[#CBD5E1] text-[10px] border border-white/10">
                {maintenanceBuoys.map((m) => m.id).join(", ")} dalam perawatan,
                tidak tampil di peta
              </div>
            )}
          </div>

          {/* Right: Status Jaringan Card */}
          <aside className="rounded-[16px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Status Jaringan
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                  {activeCount} dari {buoys.length} aktif
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9] text-[12px]">
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#94A3B8]">Rata-rata kekuatan sinyal</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {avgSignal}%
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#94A3B8]">Kapal dalam jangkauan</span>
                  <span className="font-bold text-[#0F172A]">
                    {connectedShipsTotal} dari 4 berlayar
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#94A3B8]">Rata-rata baterai</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {avgBattery}%
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#94A3B8]">Inspeksi berikutnya</span>
                  <span className="font-bold text-[#0F172A]">20 Feb 2027</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-bold text-[#0F172A]">
                  Perlu perhatian
                </p>

                <Link
                  href="/mercusuar-apung/MA-04"
                  className="flex items-start gap-2.5 rounded-[10px] bg-[#FAFBFD] hover:bg-[#F1F6FF] border border-[#E5EAF2] p-2.5 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full border border-[#94A3B8] text-[#475569] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    !
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-[#0F172A] leading-tight">
                      MA-04 tanpa update 27 menit
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      Kapal terakhir terhubung: KM Nusantara
                    </p>
                  </div>
                </Link>

                <Link
                  href="/mercusuar-apung/MA-06"
                  className="flex items-start gap-2.5 rounded-[10px] bg-[#FAFBFD] hover:bg-[#F1F6FF] border border-[#E5EAF2] p-2.5 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full border border-[#94A3B8] text-[#475569] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    !
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-[#0F172A] leading-tight">
                      MA-06 dalam perawatan
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      Dijadwalkan aktif kembali 14 Des
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            <Link
              href="/radar-kapal"
              className="text-[12px] font-semibold text-[#1463FF] hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat di Radar Kapal →</span>
            </Link>
          </aside>
        </section>

        {/* 6 Buoy Cards Grid */}
        <section className="stagger-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBuoys.map((b) => (
            <article
              key={b.id}
              className="card-interactive rounded-[16px] bg-white border border-[#E5EAF2] p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3"
            >
              <div>
                {/* Illustration Banner */}
                <div className="relative rounded-[12px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[128px] flex items-center justify-center">
                  <span
                    className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${buoyStatusPillClass(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                  <span className="absolute top-2.5 right-3 z-10 text-[11px] font-bold text-[#475569] tabular-nums">
                    {b.id}
                  </span>
                  <div className="w-[155px]">
                    <BuoyIllustration active={b.status === "Aktif"} />
                  </div>
                </div>

                {/* Title & Zone */}
                <div className="mt-3">
                  <h2 className="text-[15px] font-bold text-[#0F172A] leading-tight">
                    {b.id} · {b.location}
                  </h2>
                  <p className="text-[11.5px] text-[#64748B] mt-0.5">
                    {b.zone} · {b.distanceFromCoastKm} km dari pantai
                  </p>
                </div>

                {/* 4 Metrics */}
                <div className="grid grid-cols-4 gap-2 mt-3 pt-2.5 border-t border-[#F1F5F9]">
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Jangkauan</p>
                    <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {b.rangeKm} km
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Sinyal</p>
                    <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {b.signalPct ? `${b.signalPct}%` : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Baterai</p>
                    <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {b.batteryPct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Kapal</p>
                    <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {b.connectedShipsCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                <p className="text-[10.5px] text-[#94A3B8]">
                  Update terakhir {b.lastUpdate}
                </p>
                <Link
                  href={`/mercusuar-apung/${b.id}`}
                  className="text-[11.5px] font-semibold text-[#1463FF] hover:underline whitespace-nowrap"
                >
                  Lihat Detail →
                </Link>
              </div>
            </article>
          ))}

          {filteredBuoys.length === 0 && (
            <div className="col-span-full rounded-[14px] bg-white border border-[#E5EAF2] p-10 text-center text-[13px] text-[#64748B]">
              Tidak ada mercusuar apung yang sesuai dengan filter.
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
