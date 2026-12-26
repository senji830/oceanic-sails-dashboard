"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { BuoyIllustration } from "@/components/buoy-illustration";
import {
  addBuoyInspection,
  findBuoyById,
  formatDecimalComma,
  getBuoysServerSnapshot,
  getBuoysSnapshot,
  subscribeBuoys,
} from "@/components/buoy-data";

type BuoyDetailTab =
  | "ringkasan"
  | "spesifikasi"
  | "kapal"
  | "sinyal"
  | "inspeksi";

type SignalRange = "24 jam" | "7 hari" | "30 hari";

function SignalAreaChart({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  const width = 620;
  const height = 148;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 24;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = useMemo(() => {
    const safeValues = values.length > 1 ? values : [0, 0];
    return safeValues.map((val, idx) => {
      const clamped = Math.max(70, Math.min(100, val || 70));
      const x = padLeft + (idx / (safeValues.length - 1)) * plotW;
      const y = padTop + ((100 - clamped) / 30) * plotH;
      return { x, y, val };
    });
  }, [values, plotW, plotH]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = points[i - 1];
        const midX = (prev.x + p.x) / 2;
        return `C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(" ");
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x} ${padTop + plotH} L ${first.x} ${
      padTop + plotH
    } Z`;
  }, [linePath, points, plotH]);

  const lastPoint = points[points.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
      <defs>
        <linearGradient id="buoy-signal-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1463FF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1463FF" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {[100, 90, 80, 70].map((tick) => {
        const y = padTop + ((100 - tick) / 30) * plotH;
        return (
          <g key={tick}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 3}
              textAnchor="end"
              fill="#94A3B8"
              fontSize="9"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill="url(#buoy-signal-fill)" />
      <path
        d={linePath}
        fill="none"
        stroke="#1463FF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {lastPoint && (
        <circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="4"
          fill="#1463FF"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      )}

      {labels.map((lbl, idx) => {
        const x =
          padLeft +
          (idx / Math.max(1, labels.length - 1)) * (width - padLeft - padRight);
        return (
          <text
            key={lbl}
            x={x}
            y={height - 6}
            textAnchor={
              idx === 0
                ? "start"
                : idx === labels.length - 1
                  ? "end"
                  : "middle"
            }
            fill="#94A3B8"
            fontSize="9"
          >
            {lbl}
          </text>
        );
      })}
    </svg>
  );
}

function BuoyDetailContent() {
  const params = useParams<{ id: string }>();
  const buoys = useSyncExternalStore(
    subscribeBuoys,
    getBuoysSnapshot,
    getBuoysServerSnapshot
  );
  const buoy = findBuoyById(params?.id ?? "MA-02", buoys);

  const [activeTab, setActiveTab] = useState<BuoyDetailTab>("ringkasan");
  const [signalRange, setSignalRange] = useState<SignalRange>("24 jam");
  const [showInspectModal, setShowInspectModal] = useState(false);
  const [inspDate, setInspDate] = useState("2027-02-20");
  const [inspNote, setInspNote] = useState(
    "Pembersihan panel surya & kalibrasi transceiver 433 MHz"
  );
  const [inspTech, setInspTech] = useState("Tim Teknis Pelabuhan");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleSaveInspection(e: React.FormEvent) {
    e.preventDefault();
    const formattedDate = inspDate || "20 Feb 2027";
    addBuoyInspection(
      buoy.id,
      {
        id: `insp-${buoy.inspectionLogs.length + 1}-${formattedDate}`,
        title: "Jadwal inspeksi baru",
        note: `${inspTech} · ${inspNote}`,
        date: formattedDate,
        tone: "primary",
      },
      formattedDate
    );
    setShowInspectModal(false);
    showToast(`Inspeksi untuk ${buoy.id} dijadwalkan pada ${formattedDate}.`);
  }

  const tabs: { key: BuoyDetailTab; label: string }[] = [
    { key: "ringkasan", label: "Ringkasan" },
    { key: "spesifikasi", label: "Spesifikasi" },
    { key: "kapal", label: "Kapal Terhubung" },
    { key: "sinyal", label: "Riwayat Sinyal" },
    { key: "inspeksi", label: "Inspeksi dan Perawatan" },
  ];

  const identityRows = [
    { label: "ID unit", value: buoy.id },
    { label: "Nama lokasi", value: buoy.location },
    { label: "Zona", value: buoy.zone },
    { label: "Jarak dari pantai", value: `${buoy.distanceFromCoastKm} km` },
    { label: "Kedalaman perairan", value: `${buoy.waterDepthM} m` },
    { label: "Tanggal pasang", value: buoy.installedDate },
    { label: "Pemasok", value: buoy.supplier },
    { label: "Status", value: buoy.status },
  ];

  const commRows = [
    { label: "Perangkat", value: buoy.communication.deviceType },
    { label: "Frekuensi", value: `${buoy.communication.frequencyMhz} MHz` },
    { label: "Daya pancar", value: `${buoy.communication.txPowerW} W` },
    { label: "Antena", value: buoy.communication.antenna },
    { label: "Radius jangkauan", value: `${buoy.rangeKm} km` },
    { label: "Firmware", value: buoy.communication.firmware },
    { label: "Penerusan data", value: buoy.communication.backhaul },
    { label: "Antrean data", value: buoy.communication.queueLimit },
  ];

  const powerPhysicalRows = [
    {
      label: "Panel surya",
      value: `${buoy.powerAndPhysical.solarCount} × ${buoy.powerAndPhysical.solarPanelW} W`,
    },
    { label: "Baterai", value: `12 V · ${buoy.powerAndPhysical.batteryAh} Ah` },
    { label: "Lampu navigasi", value: buoy.powerAndPhysical.navLamp },
    {
      label: "Tinggi tiang",
      value: `${formatDecimalComma(buoy.powerAndPhysical.mastHeightM)} m`,
    },
    {
      label: "Diameter pelampung",
      value: `${formatDecimalComma(buoy.powerAndPhysical.buoyDiameterM)} m`,
    },
    { label: "Material", value: buoy.powerAndPhysical.material },
    { label: "Jangkar", value: buoy.powerAndPhysical.anchor },
    { label: "Berat", value: `${buoy.powerAndPhysical.weightKg} kg` },
  ];

  const chartSeries =
    signalRange === "24 jam"
      ? {
          values: buoy.signalHistory24h,
          labels: ["00.00", "04.00", "08.00", "12.00", "16.00", "20.00", "Sekarang"],
        }
      : signalRange === "7 hari"
        ? {
            values: buoy.signalHistory7d,
            labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
          }
        : {
            values: buoy.signalHistory30d,
            labels: ["Mg 1", "Mg 2", "Mg 3", "Mg 4", "Mg 5", "Sekarang"],
          };

  return (
    <AdminShell
      title="Mercusuar Apung"
      activeHref="/mercusuar-apung"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/mercusuar-apung"
              title="Kembali ke Mercusuar Apung"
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
                Mercusuar Apung / {buoy.id}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {buoy.id} · {buoy.location}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    buoy.status === "Aktif"
                      ? "bg-[#EEF4FF] text-[#1463FF]"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {buoy.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowInspectModal(true)}
              className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer transition-colors"
            >
              + Jadwalkan Inspeksi
            </button>
            <Link
              href={`/mercusuar-apung/${buoy.id}/edit`}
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
              <span>Edit Mercusuar</span>
            </Link>
          </div>
        </div>

        {/* Hero Summary Card */}
        <section className="rounded-[16px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-5 items-center">
          <div className="relative rounded-[12px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[148px] flex items-center justify-center">
            <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1463FF] border border-[#D8E7FF] text-[10.5px] font-semibold">
                {buoy.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#475569] border border-[#DCE4F0] text-[10.5px] font-semibold">
                {buoy.signalBadge}
              </span>
            </div>
            <div className="w-[180px]">
              <BuoyIllustration active={buoy.status === "Aktif"} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
              <svg
                className="w-3.5 h-3.5 text-[#1463FF] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>
                Mercusuar apung · {buoy.zone} Cilacap ·{" "}
                {buoy.distanceFromCoastKm} km dari pantai
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: "ID Unit", value: buoy.id },
                { label: "Nomor Seri", value: buoy.serialNumber },
                { label: "Koordinat", value: buoy.coords },
                { label: "Tanggal Pasang", value: buoy.installedDate },
                { label: "Pemasok", value: buoy.supplier },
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
                { label: "Jangkauan", value: `${buoy.rangeKm} km` },
                {
                  label: "Kekuatan sinyal",
                  value: buoy.signalPct ? `${buoy.signalPct}%` : "-",
                },
                { label: "Baterai", value: `${buoy.batteryPct}%` },
                {
                  label: "Panel surya",
                  value:
                    buoy.powerAndPhysical.solarChargingW > 0
                      ? "Normal"
                      : "Siaga",
                },
                {
                  label: "Kapal terhubung",
                  value: String(buoy.connectedShipsCount),
                },
                { label: "Uptime 30 hari", value: buoy.uptime30d },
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

        {/* 5 Tab Pills */}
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

        {/* TAB 1: RINGKASAN */}
        {activeTab === "ringkasan" && (
          <div
            key="tab-ringkasan"
            className="animate-tab-switch grid grid-cols-1 xl:grid-cols-[minmax(0,1.82fr)_325px] gap-4 items-start"
          >
            {/* LEFT COLUMN */}
            <div className="space-y-4">
              {/* Spesifikasi Unit 3 columns */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Spesifikasi Unit
                </h2>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Data induk unit, dasar untuk pemantauan dan perawatan
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                  {[
                    { heading: "IDENTITAS", rows: identityRows },
                    { heading: "PERANGKAT KOMUNIKASI", rows: commRows },
                    { heading: "DAYA DAN FISIK", rows: powerPhysicalRows },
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

              {/* Kapal Dalam Jangkauan */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[14px] font-bold text-[#0F172A]">
                    Kapal Dalam Jangkauan
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                    {buoy.connectedShips.length} kapal
                  </span>
                </div>

                {buoy.connectedShips.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                          <th className="py-2 pr-3">KAPAL</th>
                          <th className="py-2 px-3">STATUS</th>
                          <th className="py-2 px-3">JARAK</th>
                          <th className="py-2 px-3">KEKUATAN SINYAL</th>
                          <th className="py-2 pl-3 text-right">
                            KONTAK TERAKHIR
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                        {buoy.connectedShips.map((ship) => (
                          <tr
                            key={ship.regId}
                            className="hover:bg-[#FAFBFD] transition-colors"
                          >
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <Link
                                href={`/data-kapal/${ship.regId}`}
                                className="font-bold text-[#0F172A] hover:text-[#1463FF] block leading-tight"
                              >
                                {ship.name}
                              </Link>
                              <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                                {ship.regId}
                              </span>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {ship.status === "Berlayar · SOS" ? (
                                <Link
                                  href="/sos-insiden/INS-0128"
                                  className="inline-flex px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10.5px] font-semibold hover:underline"
                                >
                                  {ship.status}
                                </Link>
                              ) : (
                                <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                                  {ship.status}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 font-bold text-[#0F172A] whitespace-nowrap tabular-nums">
                              {ship.distanceKm} km
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <div className="w-20 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#1463FF]"
                                    style={{ width: `${ship.signalPct}%` }}
                                  />
                                </div>
                                <span className="font-bold text-[#0F172A] tabular-nums">
                                  {ship.signalPct}%
                                </span>
                              </div>
                            </td>
                            <td className="py-3 pl-3 text-right text-[#64748B] whitespace-nowrap">
                              {ship.lastContact}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-[10px] bg-[#FAFBFD] border border-[#F1F5F9] p-4 text-[12px] text-[#64748B]">
                    Saat ini belum ada kapal aktif dalam radius{" "}
                    {buoy.rangeKm} km unit {buoy.id}.
                  </div>
                )}
              </section>

              {/* Kekuatan Sinyal 24 Jam */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Kekuatan Sinyal {signalRange}
                    </h2>
                    <p className="text-[11px] text-[#94A3B8]">
                      Rata-rata sinyal yang diterima unit dari kapal dalam
                      jangkauan
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 p-1 rounded-[9px] bg-[#F8FAFC] border border-[#E5EAF2]">
                    {(["24 jam", "7 hari", "30 hari"] as const).map((r) => {
                      const active = signalRange === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setSignalRange(r)}
                          className={`px-3 py-1 rounded-[7px] text-[11px] font-semibold cursor-pointer transition-colors ${
                            active
                              ? "bg-[#1463FF] text-white"
                              : "text-[#64748B] hover:text-[#0F172A]"
                          }`}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SignalAreaChart
                  values={chartSeries.values}
                  labels={chartSeries.labels}
                />
              </section>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-4">
              {/* Lokasi dan Jangkauan */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Lokasi dan Jangkauan
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                    Radius {buoy.rangeKm} km
                  </span>
                </div>

                <Link
                  href="/live-maps"
                  className="block relative rounded-[12px] overflow-hidden h-[116px] bg-[#071D52] border border-[#10307A]"
                >
                  <svg
                    viewBox="0 0 320 120"
                    className="w-full h-full"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <rect width="320" height="120" fill="#071D52" />
                    <path
                      d="M0 14 Q70 6 140 20 T260 15 L320 10 L320 0 L0 0 Z"
                      fill="#0D2F7A"
                    />
                    <text
                      x="186"
                      y="13"
                      fill="#93C5FD"
                      fontSize="8.5"
                      fontWeight="600"
                    >
                      Pel. Cilacap
                    </text>
                    <circle
                      cx="154"
                      cy="62"
                      r="36"
                      fill="#1463FF"
                      fillOpacity="0.18"
                      stroke="#60A5FA"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx="154"
                      cy="62"
                      r="5.5"
                      fill="#1463FF"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  </svg>
                </Link>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Koordinat</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {buoy.coords}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Zona</span>
                    <span className="font-bold text-[#0F172A]">{buoy.zone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Kapal terhubung</span>
                    <span className="font-bold text-[#0F172A]">
                      {buoy.connectedShipsCount} kapal
                    </span>
                  </div>
                </div>
              </section>

              {/* Daya dan Baterai */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Daya dan Baterai
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                    {buoy.batteryPct >= 60 ? "Normal" : "Perhatian"}
                  </span>
                </div>

                <div className="space-y-2 text-[11.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#94A3B8]">Baterai</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1463FF]"
                          style={{ width: `${buoy.batteryPct}%` }}
                        />
                      </div>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {buoy.batteryPct}%
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Panel surya</span>
                    <span className="font-bold text-[#0F172A]">
                      {buoy.powerAndPhysical.solarChargingW > 0
                        ? `Mengisi · ${buoy.powerAndPhysical.solarChargingW} W`
                        : "Siaga"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Tegangan</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {buoy.powerAndPhysical.batteryVoltage}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Suhu unit</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {buoy.powerAndPhysical.unitTempC}°C
                    </span>
                  </div>
                </div>
              </section>

              {/* Inspeksi dan Perawatan */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Inspeksi dan Perawatan
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("inspeksi")}
                    className="text-[11.5px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                  >
                    Lihat semua →
                  </button>
                </div>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Inspeksi terakhir</span>
                    <span className="font-bold text-[#0F172A]">
                      {buoy.maintenance.lastInspection}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Inspeksi berikutnya</span>
                    <span className="font-bold text-[#0F172A]">
                      {buoy.maintenance.nextInspection}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                    {buoy.maintenance.scheduleStatus}
                  </span>
                </div>

                <ul className="space-y-3 pt-1">
                  {buoy.inspectionLogs.slice(0, 4).map((log, idx) => (
                    <li
                      key={log.id}
                      className="flex items-start justify-between gap-2 text-[11px]"
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            idx === 0 ? "bg-[#1463FF]" : "bg-[#CBD5E1]"
                          }`}
                        />
                        <div>
                          <p className="font-bold text-[#0F172A] leading-tight">
                            {log.title}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">
                            {log.note}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#94A3B8] whitespace-nowrap">
                        {log.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: SPESIFIKASI */}
        {activeTab === "spesifikasi" && (
          <section
            key="tab-spesifikasi"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <h2 className="text-[15px] font-bold text-[#0F172A] mb-4">
              Spesifikasi Teknis Lengkap · {buoy.id} ({buoy.location})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { heading: "IDENTITAS", rows: identityRows },
                { heading: "PERANGKAT KOMUNIKASI", rows: commRows },
                { heading: "DAYA DAN FISIK", rows: powerPhysicalRows },
              ].map((group) => (
                <div key={group.heading}>
                  <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#1463FF] mb-2.5">
                    {group.heading}
                  </p>
                  <div className="divide-y divide-[#F1F5F9]">
                    {group.rows.map((r) => (
                      <div
                        key={r.label}
                        className="py-2 flex items-center justify-between text-[12px]"
                      >
                        <span className="text-[#64748B]">{r.label}</span>
                        <span className="font-bold text-[#0F172A]">
                          {r.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: KAPAL TERHUBUNG */}
        {activeTab === "kapal" && (
          <section
            key="tab-kapal"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Kapal Terhubung ke {buoy.id}
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Daftar kapal dalam radius jangkauan {buoy.rangeKm} km.
                </p>
              </div>
              <Link
                href="/radar-kapal"
                className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold"
              >
                Buka Radar Kapal
              </Link>
            </div>
            {buoy.connectedShips.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {buoy.connectedShips.map((ship) => (
                  <div
                    key={ship.regId}
                    className="rounded-[12px] border border-[#E5EAF2] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[13.5px] font-bold text-[#0F172A]">
                        {ship.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {ship.regId} · Jarak {ship.distanceKm} km · Sinyal{" "}
                        {ship.signalPct}%
                      </p>
                    </div>
                    <Link
                      href={`/data-kapal/${ship.regId}`}
                      className="px-3 py-1.5 rounded-[8px] border border-[#DCE4F0] text-[11.5px] font-semibold text-[#1463FF] hover:bg-[#EEF4FF]"
                    >
                      Detail Kapal
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12.5px] text-[#64748B]">
                Belum ada kapal dalam jangkauan mercusuar ini.
              </p>
            )}
          </section>
        )}

        {/* TAB 4: RIWAYAT SINYAL */}
        {activeTab === "sinyal" && (
          <section
            key="tab-sinyal"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Riwayat Kekuatan Sinyal · {buoy.id}
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Uptime 30 hari: {buoy.uptime30d} · Update terakhir:{" "}
                  {buoy.lastUpdate}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-[9px] bg-[#F8FAFC] border border-[#E5EAF2]">
                {(["24 jam", "7 hari", "30 hari"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSignalRange(r)}
                    className={`px-3 py-1 rounded-[7px] text-[11px] font-semibold cursor-pointer ${
                      signalRange === r
                        ? "bg-[#1463FF] text-white"
                        : "text-[#64748B]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <SignalAreaChart
              values={chartSeries.values}
              labels={chartSeries.labels}
            />
          </section>
        )}

        {/* TAB 5: INSPEKSI DAN PERAWATAN */}
        {activeTab === "inspeksi" && (
          <section
            key="tab-inspeksi"
            className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Riwayat Inspeksi &amp; Pemeliharaan · {buoy.id}
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Interval {buoy.maintenance.interval} · Penanggung jawab:{" "}
                  {buoy.maintenance.technician}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInspectModal(true)}
                className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold cursor-pointer"
              >
                + Jadwalkan Inspeksi
              </button>
            </div>
            <ul className="divide-y divide-[#F1F5F9]">
              {buoy.inspectionLogs.map((log) => (
                <li
                  key={log.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#0F172A]">
                      {log.title}
                    </p>
                    <p className="text-[11.5px] text-[#64748B]">{log.note}</p>
                  </div>
                  <span className="text-[11.5px] font-semibold text-[#475569] whitespace-nowrap">
                    {log.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* MODAL JADWALKAN INSPEKSI */}
        {showInspectModal && (
          <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveInspection}
              className="animate-modal-in w-full max-w-[420px] rounded-[16px] bg-white border border-[#E5EAF2] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F172A]">
                    Jadwalkan Inspeksi · {buoy.id}
                  </h3>
                  <p className="text-[11.5px] text-[#64748B]">
                    {buoy.location} · {buoy.zone} · {buoy.distanceFromCoastKm} km dari pantai
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInspectModal(false)}
                  className="text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10.5px] text-[#64748B]">Kondisi Unit Saat Ini</p>
                  <p className="text-[11.5px] font-bold text-[#0F172A] truncate">
                    Baterai {buoy.batteryPct}% · Panel {buoy.powerAndPhysical.solarChargingW} W · Inspeksi: {buoy.maintenance.lastInspection}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                    buoy.batteryPct >= 60
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-[#FEF3C7] text-[#B45309]"
                  }`}
                >
                  {buoy.batteryPct >= 60 ? "Normal" : "Perhatian"}
                </span>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                    Tanggal Inspeksi
                  </label>
                  <input
                    type="date"
                    value={inspDate}
                    onChange={(e) => setInspDate(e.target.value)}
                    className="w-full h-[36px] px-3 rounded-[9px] border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                    Penanggung Jawab
                  </label>
                  <input
                    type="text"
                    value={inspTech}
                    onChange={(e) => setInspTech(e.target.value)}
                    className="w-full h-[36px] px-3 rounded-[9px] border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                    Catatan Pekerjaan
                  </label>
                  <textarea
                    rows={3}
                    value={inspNote}
                    onChange={(e) => setInspNote(e.target.value)}
                    className="w-full p-2.5 rounded-[9px] border border-[#DCE4F0] text-[12px] text-[#0F172A] resize-none"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowInspectModal(false)}
                  className="px-3.5 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold cursor-pointer"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function BuoyDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Mercusuar Apung"
          activeHref="/mercusuar-apung"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail mercusuar apung...
          </div>
        </AdminShell>
      }
    >
      <BuoyDetailContent />
    </Suspense>
  );
}
