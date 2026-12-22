"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  CatchDailyAreaChart,
  CumulativeFinanceChart,
  IncidentZoneMap,
  MonthlyBarChart,
  VoyageZoneMap,
} from "@/components/analytics-charts";
import {
  COST_BREAKDOWN,
  CUMULATIVE_FINANCE_POINTS,
  DAILY_CATCH_POINTS,
  INCIDENT_CATEGORIES_2026,
  INCIDENT_STAT_ROWS,
  LOSS_BREAKDOWN,
  MONTHLY_INCIDENTS_2026,
  MONTHLY_VOYAGES_2026,
  PERIOD_OPTIONS,
  PERIOD_SCALE,
  RESCUERS_SUMMARY,
  SHIP_CATCH_STATS,
  SKIPPERS_ON_DUTY,
  SPECIES_STATS,
  VOYAGE_FINANCE_ROWS,
  VOYAGE_REPORT_COMPLETENESS,
  VOYAGE_STAT_ROWS,
  ZONE_CATCH_STATS,
  ZONE_SUMMARY_ROWS,
  downloadCsv,
  formatJt,
  formatRp,
  type AnalyticsPeriodKey,
  type AnalyticsTabKey,
} from "@/components/analytics-data";
import { findVesselIdByName } from "@/components/vessel-data";

function parseTab(raw: string | null): AnalyticsTabKey {
  if (raw === "keuangan" || raw === "pelayaran" || raw === "insiden") {
    return raw;
  }
  return "tangkapan";
}

function FishBadge({ color }: { color: string }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-5 shrink-0" aria-hidden="true">
      <svg width="22" height="14" viewBox="0 0 24 14" fill="none">
        <path
          d="M2 7C4.8 3 9.5 1.8 14.5 3.6C16.2 4.2 17.6 5.2 18.6 6.2L22.5 3.2V10.8L18.6 7.8C17.6 8.8 16.2 9.8 14.5 10.4C9.5 12.2 4.8 11 2 7Z"
          fill={color}
        />
        <circle cx="7.2" cy="6.2" r="1" fill="#FFFFFF" />
      </svg>
    </span>
  );
}

function BoatBadge() {
  return (
    <span className="inline-flex items-center justify-center w-9 h-7 rounded-[7px] bg-[#EFF6FF] border border-[#DBEAFE] text-[#1668E3] shrink-0">
      <svg width="20" height="14" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11h18l-2 3.5H5L3 11Z" />
        <path d="M7 11V7h6l2 4" />
        <path d="M10 7V3.5" />
      </svg>
    </span>
  );
}

function LaporanStatistikContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = parseTab(searchParams.get("tab"));

  const [period, setPeriod] = useState<AnalyticsPeriodKey>("1b");
  const [voyageFilter, setVoyageFilter] = useState<
    "semua" | "berlayar" | "terjadwal" | "menunggu" | "selesai"
  >("semua");
  const [incidentFilter, setIncidentFilter] = useState<
    "semua" | "berat" | "sedang" | "ringan" | "ditangani"
  >("semua");
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>("INS-0063");
  const [toast, setToast] = useState<string | null>(null);

  const mult = PERIOD_SCALE[period].mult;

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const setTab = (tab: AnalyticsTabKey) => {
    router.push(
      tab === "tangkapan" ? "/laporan-keuangan" : `/laporan-keuangan?tab=${tab}`,
      { scroll: false }
    );
  };

  const filteredVoyages = useMemo(() => {
    if (voyageFilter === "berlayar") {
      return VOYAGE_STAT_ROWS.filter((r) => r.status === "Berlayar");
    }
    if (voyageFilter === "terjadwal") {
      return VOYAGE_STAT_ROWS.filter((r) => r.status === "Terjadwal");
    }
    if (voyageFilter === "menunggu") {
      return VOYAGE_STAT_ROWS.filter((r) => r.status === "Menunggu Izin");
    }
    if (voyageFilter === "selesai") {
      return VOYAGE_STAT_ROWS.filter((r) => r.status === "Selesai");
    }
    return VOYAGE_STAT_ROWS;
  }, [voyageFilter]);

  const filteredIncidents = useMemo(() => {
    if (incidentFilter === "berat") {
      return INCIDENT_STAT_ROWS.filter((r) => r.severity === "Berat");
    }
    if (incidentFilter === "sedang") {
      return INCIDENT_STAT_ROWS.filter((r) => r.severity === "Sedang");
    }
    if (incidentFilter === "ringan") {
      return INCIDENT_STAT_ROWS.filter((r) => r.severity === "Ringan");
    }
    if (incidentFilter === "ditangani") {
      return INCIDENT_STAT_ROWS.filter((r) => r.handled);
    }
    return INCIDENT_STAT_ROWS;
  }, [incidentFilter]);

  const activeIncident = useMemo(
    () =>
      INCIDENT_STAT_ROWS.find((i) => i.id === selectedIncidentId) ??
      INCIDENT_STAT_ROWS[0],
    [selectedIncidentId]
  );

  // Totals Tab 1
  const totalCatchKg = Math.round(1246 * mult);
  const totalCatchValue = Math.round(37708000 * mult);
  const avgCatchPerTrip = Math.round(156 * (period === "7h" ? 0.92 : 1));
  const tripCountLabel = Math.max(3, Math.round(8 * mult));

  // Totals Tab 2
  const finRevTotal = Math.round(37708000 * mult);
  const finCostTotal = Math.round(16100000 * mult);
  const finTaxTotal = Math.round(942700 * mult);
  const finNetTotal = Math.round(20665300 * mult);

  const handleExportExcel = () => {
    if (activeTab === "tangkapan") {
      downloadCsv(
        `statistik-tangkapan-${period}.csv`,
        ["Jenis Ikan", "Berat (kg)", "Porsi (%)", "Harga Acuan (Rp/kg)", "Nilai Estimasi (Rp)", "Vs Bulan Lalu (%)"],
        SPECIES_STATS.map((s) => {
          const kg = Math.round(s.kg * mult);
          return [s.name, kg, s.pct, s.pricePerKg, kg * s.pricePerKg, s.deltaPct];
        })
      );
    } else if (activeTab === "keuangan") {
      downloadCsv(
        `laporan-keuangan-${period}.csv`,
        ["Kapal", "Jadwal", "Laporan", "Tangkapan (kg)", "Pendapatan", "Pajak", "BBM", "Modal", "Pendapatan Bersih", "Status"],
        VOYAGE_FINANCE_ROWS.map((r) => [
          r.vesselName,
          r.scheduleId,
          r.reportId,
          r.catchKg,
          r.revenueRp,
          r.taxRp,
          r.fuelRp,
          r.capitalRp,
          r.netRp,
          r.status,
        ])
      );
    } else if (activeTab === "pelayaran") {
      downloadCsv(
        `statistik-pelayaran-${period}.csv`,
        ["Kapal", "Jadwal", "SIB", "Nahkoda", "Berangkat", "Zona", "Rute", "ETA", "ABK", "BBM (L)", "Jarak", "Status"],
        VOYAGE_STAT_ROWS.map((r) => [
          r.vesselName,
          r.code,
          r.sibCode,
          r.skipper,
          `${r.departDate} ${r.departTime}`,
          `${r.zoneCode} ${r.zoneName}`,
          r.routeLabel,
          r.etaLabel,
          r.crewCount,
          r.fuelL,
          r.distanceLabel,
          r.status,
        ])
      );
    } else {
      downloadCsv(
        `statistik-insiden-${period}.csv`,
        ["ID", "Waktu", "Jenis", "Tingkat", "Kapal", "Zona", "Kru", "Penanganan", "Penyelamat", "Kerugian (Rp)"],
        INCIDENT_STAT_ROWS.map((r) => [
          r.id,
          r.dateTime,
          r.type,
          r.severity,
          r.vesselName,
          `${r.zoneCode} ${r.pointLabel}`,
          r.crewAffected,
          r.actionSummary,
          r.rescuer,
          r.lossRp,
        ])
      );
    }
    triggerToast(`Berkas CSV tab ${activeTab} berhasil diunduh.`);
  };

  const tabs: { key: AnalyticsTabKey; label: string }[] = [
    { key: "tangkapan", label: "Tangkapan" },
    { key: "keuangan", label: "Keuangan" },
    { key: "pelayaran", label: "Pelayaran" },
    { key: "insiden", label: "Insiden" },
  ];

  const pageHeading =
    activeTab === "tangkapan"
      ? "Statistik Tangkapan"
      : activeTab === "keuangan"
      ? "Keuangan"
      : activeTab === "pelayaran"
      ? "Statistik Pelayaran"
      : "Statistik Insiden";

  const pageSubtitle =
    activeTab === "tangkapan"
      ? "Rekap seluruh hasil tangkapan: jenis ikan, kapal, zona, dan nilai estimasi."
      : activeTab === "keuangan"
      ? "Pendapatan dari hasil tangkapan, biaya BBM dan modal operasional, serta laba per pelayaran."
      : activeTab === "pelayaran"
      ? "Jadwal keberangkatan, zona tangkapan, rute, nahkoda, dan rekap armada · Data contoh prototipe."
      : "Rekap insiden kapal: zona kejadian, penanganan, penyelamat, kru, dan kerugian · Data contoh prototipe.";

  return (
    <AdminShell title="Laporan & Statistik" activeHref="/laporan-keuangan">
      <div className="space-y-4">
        {/* Segmented 4 tabs */}
        <div className="rounded-[12px] bg-white border border-[#E5EAF2] p-1 grid grid-cols-2 sm:grid-cols-4 gap-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTab(tab.key)}
                className={`h-[36px] rounded-[9px] text-[12.5px] font-semibold transition-all ${
                  active
                    ? "bg-[#1668E3] text-white shadow-[0_1px_2px_rgba(22,104,227,0.28)]"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-[#0F172A]">
              {pageHeading}
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              {pageSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() =>
                triggerToast(`Data ${pageHeading} diperbarui (${PERIOD_SCALE[period].label}).`)
              }
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors"
            >
              Ekspor Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors"
            >
              Ekspor PDF
            </button>
            <div className="inline-flex items-center rounded-[10px] bg-white border border-[#DCE5F2] p-0.5 h-[36px]">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPeriod(opt.key)}
                  className={`h-[30px] px-2.5 rounded-[8px] text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    period === opt.key
                      ? "bg-[#EFF6FF] text-[#1668E3]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ================= TAB 1: TANGKAPAN ================= */}
        {activeTab === "tangkapan" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M3 16l2.5-4h13L21 16l-3 3H6l-3-3Z" />
                      <path d="M12 5v7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {totalCatchKg.toLocaleString("id-ID")} kg
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Total Tangkapan</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  +12% dari November
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {avgCatchPerTrip} kg
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Rata-rata per Pelayaran</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  {tripCountLabel} pelayaran
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M12 2.6S5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6Z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      Tongkol
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Jenis Dominan</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  31% dari total
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatJt(totalCatchValue)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Nilai Estimasi</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  harga acuan
                </span>
              </div>
            </div>

            {/* Row 2: Daily Area Chart + Species Composition */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Tangkapan Harian
                </h2>
                <p className="text-[12px] text-[#64748B] mb-2">
                  Total berat per hari laporan diterima · 1-12 {PERIOD_SCALE[period].label}
                </p>
                <CatchDailyAreaChart points={DAILY_CATCH_POINTS} multiplier={mult} />
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                  Hari tanpa titik = tidak ada laporan masuk (kapal di laut atau di pelabuhan)
                </p>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Komposisi Jenis Ikan
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3.5">
                  Porsi dari total berat
                </p>
                <div className="space-y-3">
                  {SPECIES_STATS.map((sp) => (
                    <div key={sp.name} className="flex items-center gap-3">
                      <FishBadge color={sp.color} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-bold text-[#0F172A] mb-1">
                          {sp.name}
                        </div>
                        <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${Math.min(100, sp.pct * 3)}%`, backgroundColor: sp.color }}
                          />
                        </div>
                      </div>
                      <div className="text-right shrink-0 w-[64px]">
                        <div className="text-[12px] font-bold text-[#0F172A]">
                          {Math.round(sp.kg * mult).toLocaleString("id-ID")} kg
                        </div>
                        <div className="text-[10.5px] text-[#64748B]">{sp.pct}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 3: Per Kapal + Per Zona + Kualitas Data AI */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,0.82fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Tangkapan per Kapal
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3.5">
                  Urutan berat tertinggi
                </p>
                <div className="space-y-3">
                  {SHIP_CATCH_STATS.map((ship, idx) => {
                    const scaledKg = Math.round(ship.kg * mult);
                    const pct = Math.round((ship.kg / 446) * 100);
                    return (
                      <div key={ship.name} className="flex items-center gap-3">
                        <BoatBadge />
                        <div className="w-[116px] shrink-0">
                          <Link
                            href={`/data-kapal/${encodeURIComponent(findVesselIdByName(ship.name))}`}
                            className="text-[12px] font-bold text-[#0F172A] hover:text-[#1668E3] block truncate"
                          >
                            {ship.name}
                          </Link>
                          <span className="text-[10.5px] text-[#64748B]">{ship.skipper}</span>
                        </div>
                        <div className="flex-1 h-[8px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              idx === 0 ? "bg-[#1668E3]" : "bg-[#93C5FD]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[12px] font-bold text-[#0F172A] w-[58px] text-right shrink-0">
                          {scaledKg.toLocaleString("id-ID")} kg
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Per Zona Tangkap
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3.5">
                  Berdasarkan zona pada jadwal
                </p>
                <div className="space-y-4">
                  {ZONE_CATCH_STATS.map((z) => (
                    <div key={z.zone}>
                      <div className="flex items-center justify-between text-[12px] mb-1">
                        <span className="font-bold text-[#0F172A]">{z.zone}</span>
                        <span className="font-bold text-[#0F172A]">
                          {Math.round(z.kg * mult).toLocaleString("id-ID")} kg
                        </span>
                      </div>
                      <div className="h-[7px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${z.pct * 2.5}%`, backgroundColor: z.color }}
                        />
                      </div>
                      <div className="text-[10.5px] text-[#94A3B8] mt-1">
                        {z.pct}% dari total
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Kualitas Data AI
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3">
                  Dari seluruh foto scan
                </p>
                <div className="text-[32px] font-extrabold text-[#0F172A] tracking-tight leading-none">
                  94,8%
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-1 pb-4 border-b border-[#F1F5F9]">
                  rata-rata kepercayaan
                </div>
                <dl className="mt-3 space-y-2.5 text-[12px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Sesuai input Kru</dt>
                    <dd className="font-bold text-[#0F172A]">29 dari 32 tangki</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Selisih berat</dt>
                    <dd className="font-bold text-[#0F172A]">3 tangki</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">Perlu koreksi</dt>
                    <dd className="font-bold text-[#0F172A]">1 laporan</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Row 4: Rincian Jenis Ikan */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">
                    Rincian Jenis Ikan
                  </h2>
                  <p className="text-[12px] text-[#64748B]">
                    Dasar perhitungan nilai tangkapan
                  </p>
                </div>
                <Link
                  href="/pengaturan?tab=aturan"
                  className="inline-flex items-center h-[34px] px-3.5 rounded-[9px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12px] font-semibold"
                >
                  Atur Harga Acuan
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">JENIS IKAN</th>
                      <th className="py-2.5 px-3">TOTAL BERAT</th>
                      <th className="py-2.5 px-3">PORSI</th>
                      <th className="py-2.5 px-3">HARGA ACUAN</th>
                      <th className="py-2.5 px-3">NILAI ESTIMASI</th>
                      <th className="py-2.5 px-3 text-right">VS NOVEMBER</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {SPECIES_STATS.map((sp) => {
                      const kg = Math.round(sp.kg * mult);
                      return (
                        <tr key={sp.name} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                              <FishBadge color={sp.color} />
                              {sp.name}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-bold text-[#0F172A]">
                            {kg.toLocaleString("id-ID")} kg
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-[82px] h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${Math.min(100, sp.pct * 3)}%`, backgroundColor: sp.color }}
                                />
                              </div>
                              <span className="text-[11px] text-[#64748B]">{sp.pct}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[#475569]">
                            {formatRp(sp.pricePerKg)} / kg
                          </td>
                          <td className="py-3 px-3 font-bold text-[#0F172A]">
                            {formatRp(kg * sp.pricePerKg)}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-bold ${
                              sp.deltaPct >= 0 ? "text-[#1668E3]" : "text-[#475569]"
                            }`}
                          >
                            {sp.deltaPct >= 0 ? `+${sp.deltaPct}%` : `${sp.deltaPct}%`}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-[#F8FAFC] font-bold">
                      <td className="py-3 px-3 text-[#0F172A]">Total</td>
                      <td className="py-3 px-3 text-[#0F172A]">
                        {totalCatchKg.toLocaleString("id-ID")} kg
                      </td>
                      <td className="py-3 px-3" />
                      <td className="py-3 px-3" />
                      <td className="py-3 px-3 text-[#1668E3]">
                        {formatRp(totalCatchValue)}
                      </td>
                      <td className="py-3 px-3" />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: KEUANGAN ================= */}
        {activeTab === "keuangan" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatJt(finRevTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Pendapatan Kotor</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  dari {tripCountLabel} pelayaran
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M12 2.6S5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6Z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatJt(finCostTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Biaya Pelayaran</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  BBM dan modal
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatJt(finTaxTotal, 2)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Pajak dan Retribusi</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  2,5% dari pendapatan
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="m4 17 6-6 4 4 6-8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatJt(finNetTotal)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Laba Bersih</div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#1668E3] whitespace-nowrap">
                  3 pelayaran estimasi
                </span>
              </div>
            </div>

            {/* Row 2: Cumulative Chart + Cost Breakdown */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.62fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      Pendapatan dan Biaya Kumulatif
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Total berjalan per hari · 1-12 {PERIOD_SCALE[period].label} · dalam juta rupiah
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-[2.5px] bg-[#1668E3] rounded" />
                      Pendapatan
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-[2.5px] bg-[#94A3B8] rounded" />
                      Biaya
                    </span>
                  </div>
                </div>
                <CumulativeFinanceChart
                  points={CUMULATIVE_FINANCE_POINTS}
                  multiplier={mult}
                />
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Rincian Biaya
                </h2>
                <p className="text-[12px] text-[#64748B] mb-4">
                  Total {formatJt(finCostTotal)} periode ini
                </p>
                <div className="space-y-4 flex-1">
                  {COST_BREAKDOWN.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-[12px] mb-1">
                        <span className="font-bold text-[#0F172A]">{item.label}</span>
                        <span className="font-bold text-[#0F172A]">
                          {formatJt(Math.round(item.amountRp * mult))}
                        </span>
                      </div>
                      <div className="h-[7px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                      <div className="text-[10.5px] text-[#94A3B8] mt-1">
                        {item.pct}% dari total biaya
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href="/isi-bbm"
                  className="mt-4 block text-center rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] hover:bg-[#DBEAFE]/70 px-3 py-2 text-[11.5px] font-semibold text-[#1668E3] transition-colors"
                >
                  BBM pelabuhan lain tercatat dari halaman Isi BBM
                </Link>
              </div>
            </div>

            {/* Row 3: Perhitungan Hasil per Pelayaran */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">
                    Perhitungan Hasil per Pelayaran
                  </h2>
                  <p className="text-[12px] text-[#64748B]">
                    Pendapatan dikurangi pajak, BBM, dan modal · dihitung di halaman Laporan Tangkapan
                  </p>
                </div>
                <Link
                  href="/pengaturan?tab=aturan"
                  className="inline-flex items-center h-[34px] px-3.5 rounded-[9px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12px] font-semibold"
                >
                  Atur Harga Acuan
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">PELAYARAN</th>
                      <th className="py-2.5 px-3">TANGKAPAN</th>
                      <th className="py-2.5 px-3">PENDAPATAN</th>
                      <th className="py-2.5 px-3">PAJAK</th>
                      <th className="py-2.5 px-3">BBM</th>
                      <th className="py-2.5 px-3">MODAL</th>
                      <th className="py-2.5 px-3">PENDAPATAN BERSIH</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {VOYAGE_FINANCE_ROWS.map((row) => (
                      <tr key={row.reportId} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <BoatBadge />
                            <div>
                              <div className="font-bold text-[#0F172A]">
                                {row.vesselName}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {row.scheduleId} · {row.reportId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-bold text-[#0F172A]">
                          {row.catchKg} kg
                        </td>
                        <td className="py-3 px-3 text-[#334155]">
                          {formatRp(row.revenueRp)}
                        </td>
                        <td className="py-3 px-3 text-[#64748B]">
                          - {formatRp(row.taxRp)}
                        </td>
                        <td className="py-3 px-3 text-[#64748B]">
                          - {formatRp(row.fuelRp)}
                        </td>
                        <td className="py-3 px-3 text-[#64748B]">
                          - {formatRp(row.capitalRp)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-bold ${
                              row.isEstimate ? "text-[#475569]" : "text-[#1668E3]"
                            }`}
                          >
                            {formatRp(row.netRp)}
                          </span>
                          {row.isEstimate && (
                            <span className="ml-1.5 text-[10.5px] text-[#94A3B8]">
                              estimasi
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap ${
                              row.status === "Menunggu verifikasi"
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : row.status === "Perlu koreksi"
                                ? "bg-[#F1F5F9] text-[#0F172A]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            href={`/laporan-tangkapan/${encodeURIComponent(row.reportId)}/perhitungan`}
                            className="inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[11.5px] font-semibold"
                          >
                            {row.actionLabel}
                          </Link>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#F8FAFC] font-bold">
                      <td className="py-3 px-3 text-[#0F172A]">Total</td>
                      <td className="py-3 px-3 text-[#0F172A]">1.246 kg</td>
                      <td className="py-3 px-3 text-[#0F172A]">Rp 37.708.000</td>
                      <td className="py-3 px-3 text-[#475569]">- Rp 942.700</td>
                      <td className="py-3 px-3 text-[#475569]">- Rp 6.900.000</td>
                      <td className="py-3 px-3 text-[#475569]">- Rp 9.200.000</td>
                      <td className="py-3 px-3 text-[#1668E3]">Rp 20.665.300</td>
                      <td colSpan={2} />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: PELAYARAN ================= */}
        {activeTab === "pelayaran" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">4 kapal</div>
                    <div className="text-[11.5px] text-[#64748B]">Berlayar hari ini</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  3 jalan · 1 izin
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="3" y="4" width="18" height="17" rx="2.5" />
                      <path d="M8 2v4M16 2v4M3 9h18" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">24 kali</div>
                    <div className="text-[11.5px] text-[#64748B]">Bulan ini (Des)</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  +9% vs Nov
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">422 kali</div>
                    <div className="text-[11.5px] text-[#64748B]">Tahun ini (2026)</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold">
                  avg 35 / bln
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M3 16l2.5-4h13L21 16l-3 3H6l-3-3Z" />
                      <path d="M12 5v7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">3 kapal</div>
                    <div className="text-[11.5px] text-[#64748B]">Sedang di laut</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  dari 8 aktif
                </span>
              </div>
            </div>

            {/* Row 2: Zone Map + Monthly Voyages Bar Chart */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      Peta Zona Tangkap &amp; Rute Terjadwal
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Pelabuhan Cilacap · jadwal 19-25 Desember 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#0B2D6B]" />Zona A</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#1668E3]" />Zona B</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" />Zona C</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#93C5FD]" />Zona D</span>
                  </div>
                </div>

                <VoyageZoneMap
                  onSelectVessel={(name) =>
                    router.push(`/data-kapal/${encodeURIComponent(findVesselIdByName(name))}`)
                  }
                />

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-[#F1F5F9]">
                  {[
                    { value: "6.480 mil", label: "Jarak tempuh (Des)" },
                    { value: "96 hari", label: "Total hari di laut" },
                    { value: "18.200 L", label: "Konsumsi BBM" },
                    { value: "3,8 hari", label: "Rata-rata durasi" },
                    { value: "92%", label: "Berangkat tepat waktu", blue: true },
                  ].map((m) => (
                    <div key={m.label}>
                      <div className={`text-[16px] font-bold ${m.blue ? "text-[#1668E3]" : "text-[#0F172A]"}`}>
                        {m.value}
                      </div>
                      <div className="text-[11px] text-[#64748B]">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Jumlah Pelayaran per Bulan
                </h2>
                <p className="text-[12px] text-[#64748B] mb-2">
                  Tahun 2026 · total 422 pelayaran (skala 0-50)
                </p>
                <MonthlyBarChart
                  data={MONTHLY_VOYAGES_2026}
                  maxScale={50}
                  ariaLabel="Grafik jumlah pelayaran per bulan 2026"
                />
                <div className="mt-4 rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-2.5 text-[11.5px]">
                  <div className="font-bold text-[#0B2D6B]">
                    Puncak: Oktober (44 pelayaran)
                  </div>
                  <div className="text-[#475569] mt-0.5">
                    Desember berjalan 19 hari · rata-rata 35/bulan
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Schedule Recap Table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">
                    Jadwal &amp; Rekap Pelayaran
                  </h2>
                  <p className="text-[12px] text-[#64748B]">
                    Jam keberangkatan, nahkoda bertugas, zona tangkapan, dan rute per pelayaran
                  </p>
                </div>
                <Link
                  href="/manage-pelayaran/buat"
                  className="inline-flex items-center h-[34px] px-3.5 rounded-[9px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12px] font-semibold"
                >
                  + Tambah Jadwal
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {(
                  [
                    { key: "semua", label: `Semua (${VOYAGE_STAT_ROWS.length})` },
                    { key: "berlayar", label: `Berlayar (${VOYAGE_STAT_ROWS.filter((r) => r.status === "Berlayar").length})` },
                    { key: "terjadwal", label: `Terjadwal (${VOYAGE_STAT_ROWS.filter((r) => r.status === "Terjadwal").length})` },
                    { key: "menunggu", label: `Menunggu Izin (${VOYAGE_STAT_ROWS.filter((r) => r.status === "Menunggu Izin").length})`, dot: true },
                    { key: "selesai", label: `Selesai (${VOYAGE_STAT_ROWS.filter((r) => r.status === "Selesai").length})` },
                  ] as const
                ).map((pill) => {
                  const active = voyageFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setVoyageFilter(pill.key)}
                      className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 ${
                        active
                          ? "bg-[#1668E3] text-white"
                          : "bg-white border border-[#DCE5F2] text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {"dot" in pill && pill.dot && (
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : "bg-[#DC2626]"}`} />
                      )}
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">KAPAL</th>
                      <th className="py-2.5 px-3">NAHKODA</th>
                      <th className="py-2.5 px-3">JAM BERANGKAT</th>
                      <th className="py-2.5 px-3">ZONA &amp; RUTE</th>
                      <th className="py-2.5 px-3">ESTIMASI KEMBALI</th>
                      <th className="py-2.5 px-3">ABK</th>
                      <th className="py-2.5 px-3 text-right">BBM / JARAK</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {filteredVoyages.map((row) => (
                      <tr
                        key={row.code}
                        className={
                          row.status === "Menunggu Izin"
                            ? "bg-[#EFF6FF]/65 ring-1 ring-inset ring-[#3B82F6]"
                            : "hover:bg-[#F8FAFC]"
                        }
                      >
                        <td className="py-3 px-3">
                          <div className="font-bold text-[#0F172A]">{row.vesselName}</div>
                          <div className="text-[11px] text-[#64748B]">
                            {row.code} · {row.sibCode}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[#0F172A]">{row.skipper}</div>
                          <div className="text-[11px] text-[#64748B]">{row.skipperMeta}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-[#0F172A]">{row.departTime}</div>
                          <div className="text-[11px] text-[#64748B]">{row.departDate}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                            <span className="w-5 h-5 rounded-[5px] bg-[#0B2D6B] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {row.zoneCode}
                            </span>
                            {row.zoneName}
                          </div>
                          <div className="text-[11px] text-[#64748B] mt-0.5 pl-7">
                            {row.routeLabel}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[#0F172A]">{row.etaLabel}</div>
                          <div className="text-[11px] text-[#64748B]">{row.durationLabel}</div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#0F172A]">
                          {row.crewCount} org
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="font-bold text-[#0F172A]">
                            {row.fuelL.toLocaleString("id-ID")} L
                          </div>
                          <div className="text-[11px] text-[#64748B]">{row.distanceLabel}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                              row.status === "Menunggu Izin"
                                ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                                : row.status === "Berlayar"
                                ? "bg-[#EFF6FF] border-[#DBEAFE] text-[#1668E3]"
                                : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
                            }`}
                          >
                            {row.status === "Menunggu Izin" && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                            )}
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            href={row.actionHref}
                            className={`inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] text-[11.5px] font-semibold ${
                              row.actionLabel === "Verifikasi"
                                ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                : "bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC]"
                            }`}
                          >
                            {row.actionLabel}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Row 4: 3 summary cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Nahkoda Bertugas Hari Ini
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">
                  Sertifikat, kapal, dan beban pelayaran bulan ini
                </p>
                <div className="space-y-3">
                  {SKIPPERS_ON_DUTY.map((sk) => (
                    <div key={sk.initials} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[11px] font-bold flex items-center justify-center shrink-0">
                          {sk.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[12px] font-bold text-[#0F172A] truncate">
                            {sk.name}
                          </div>
                          <div className="text-[10.5px] text-[#64748B] truncate">
                            {sk.meta}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13px] font-bold text-[#0F172A] leading-tight">
                          {sk.trips}
                        </div>
                        <div className="text-[10px] text-[#94A3B8]">pelayaran</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Ringkasan Zona Tangkapan
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">
                  Jarak, kapal terjadwal, dan tinggi gelombang
                </p>
                <div className="space-y-3">
                  {ZONE_SUMMARY_ROWS.map((z) => (
                    <div key={z.code} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-[6px] bg-[#0B2D6B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {z.code}
                        </span>
                        <div>
                          <div className="text-[12px] font-bold text-[#0F172A]">
                            {z.name}
                          </div>
                          <div className="text-[10.5px] text-[#64748B]">{z.coords}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[12px] font-bold text-[#0F172A]">
                          {z.ships}
                        </div>
                        <div
                          className={`text-[10.5px] inline-flex items-center gap-1 ${
                            z.warn ? "text-[#DC2626] font-semibold" : "text-[#64748B]"
                          }`}
                        >
                          {z.warn && <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />}
                          {z.wave}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Kelengkapan Laporan Pelayaran
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">
                  Dokumen wajib per pelayaran terjadwal
                </p>
                <div className="space-y-2.5">
                  {VOYAGE_REPORT_COMPLETENESS.map((it) => (
                    <div key={it.label}>
                      <div className="flex justify-between text-[11.5px] mb-1">
                        <span className="font-semibold text-[#0F172A]">{it.label}</span>
                        <span className="font-bold text-[#0F172A]">{it.ratio}</span>
                      </div>
                      <div className="h-[5px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1668E3]"
                          style={{ width: `${it.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-[9px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11px] font-semibold text-[#B91C1C]">
                  1 pelayaran perlu verifikasi izin sebelum 13.30 WIB
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: INSIDEN ================= */}
        {activeTab === "insiden" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="m10.3 3.9-8.5 14a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3l-8.5-14a2 2 0 0 0-3.4 0Z" />
                      <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">1 insiden</div>
                    <div className="text-[11.5px] text-[#64748B]">Hari ini (19 Des)</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />1 ditangani
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="3" y="4" width="18" height="17" rx="2.5" />
                      <path d="M8 2v4M16 2v4M3 9h18" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">7 insiden</div>
                    <div className="text-[11.5px] text-[#64748B]">Bulan ini (Des)</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />+4 vs Nov
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">63 insiden</div>
                    <div className="text-[11.5px] text-[#64748B]">Tahun ini (2026)</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold">
                  1,5 / 10 trip
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">Rp 186 jt</div>
                    <div className="text-[11.5px] text-[#64748B]">Kerugian bulan ini</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  Thn Rp 1,42 M
                </span>
              </div>
            </div>

            {/* Row 2: Incident Map + Incident Types */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      Peta Sebaran Insiden per Zona &amp; Titik Rute
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Pelabuhan Cilacap · Insiden 1-19 Desember 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" />Ringan</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#1668E3]" />Sedang</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0B2D6B]" />Berat</span>
                  </div>
                </div>

                <IncidentZoneMap
                  incidents={INCIDENT_STAT_ROWS}
                  selectedId={activeIncident.id}
                  onSelect={(id) => setSelectedIncidentId(id)}
                />

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-[#F1F5F9]">
                  {[
                    { value: "5 orang", label: "Kru luka ringan" },
                    { value: "0 jiwa", label: "Korban jiwa" },
                    { value: "28 menit", label: "Rata-rata respons" },
                    { value: "86%", label: "Insiden selesai", blue: true },
                    { value: "4 dari 7", label: "Klaim asuransi" },
                  ].map((m) => (
                    <div key={m.label}>
                      <div className={`text-[16px] font-bold ${m.blue ? "text-[#1668E3]" : "text-[#0F172A]"}`}>
                        {m.value}
                      </div>
                      <div className="text-[11px] text-[#64748B]">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Jenis Insiden &amp; Penanganan
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3.5">
                  Tahun 2026 · total 63 insiden (19 tertinggi)
                </p>
                <div className="space-y-2.5">
                  {INCIDENT_CATEGORIES_2026.map((cat) => (
                    <div key={cat.label}>
                      <div className="flex items-center justify-between text-[11.5px] mb-1">
                        <span className="font-bold text-[#0F172A]">{cat.label}</span>
                        <span className="font-bold text-[#0F172A]">{cat.count}</span>
                      </div>
                      <div className="h-[5px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            cat.dark ? "bg-[#0B2D6B]" : "bg-[#1668E3]"
                          }`}
                          style={{ width: `${cat.pct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-[#94A3B8] mt-0.5">{cat.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 3: Incident Log Table + Detail Panel */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      Log Insiden Desember 2026
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Zona, titik rute, kru terdampak, penyelamat, dan estimasi kerugian
                    </p>
                  </div>
                  <Link
                    href="/sos-insiden"
                    className="inline-flex items-center h-[34px] px-3.5 rounded-[9px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12px] font-semibold"
                  >
                    + Lapor Insiden
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {(
                    [
                      { key: "semua", label: `Semua (${INCIDENT_STAT_ROWS.length})` },
                      { key: "berat", label: `Berat (${INCIDENT_STAT_ROWS.filter((r) => r.severity === "Berat").length})`, dot: true },
                      { key: "sedang", label: `Sedang (${INCIDENT_STAT_ROWS.filter((r) => r.severity === "Sedang").length})` },
                      { key: "ringan", label: `Ringan (${INCIDENT_STAT_ROWS.filter((r) => r.severity === "Ringan").length})` },
                      { key: "ditangani", label: `Ditangani (${INCIDENT_STAT_ROWS.filter((r) => r.handled).length})`, dot: true },
                    ] as const
                  ).map((pill) => {
                    const active = incidentFilter === pill.key;
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setIncidentFilter(pill.key)}
                        className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 ${
                          active
                            ? "bg-[#1668E3] text-white"
                            : "bg-white border border-[#DCE5F2] text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {"dot" in pill && pill.dot && (
                          <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : "bg-[#DC2626]"}`} />
                        )}
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                        <th className="py-2.5 px-2.5">ID &amp; WAKTU</th>
                        <th className="py-2.5 px-2.5">JENIS &amp; TINGKAT</th>
                        <th className="py-2.5 px-2.5">KAPAL &amp; NAHKODA</th>
                        <th className="py-2.5 px-2.5">ZONA &amp; TITIK</th>
                        <th className="py-2.5 px-2.5">KRU</th>
                        <th className="py-2.5 px-2.5">PENANGANAN &amp; SAR</th>
                        <th className="py-2.5 px-2.5 text-right">KERUGIAN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9] text-[11.5px]">
                      {filteredIncidents.map((row) => {
                        const isSel = activeIncident.id === row.id;
                        return (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedIncidentId(row.id)}
                            className={`cursor-pointer transition-colors ${
                              isSel
                                ? "bg-[#EFF6FF]/75 ring-1 ring-inset ring-[#3B82F6]"
                                : "hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <td className="py-2.5 px-2.5">
                              <div className="font-bold text-[#0F172A]">{row.id}</div>
                              <div className="text-[10.5px] text-[#64748B]">{row.dateTime}</div>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="font-bold text-[#0F172A]">{row.type}</div>
                              <span
                                className={`mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  row.severity === "Berat"
                                    ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                                    : row.severity === "Sedang"
                                    ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#1668E3]"
                                    : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]"
                                }`}
                              >
                                {row.severity === "Berat" && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                                )}
                                {row.severity}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="font-bold text-[#0F172A]">{row.vesselName}</div>
                              <div className="text-[10.5px] text-[#64748B]">{row.skipper}</div>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                                <span className="w-4 h-4 rounded-[4px] bg-[#0B2D6B] text-white text-[9.5px] font-bold flex items-center justify-center">
                                  {row.zoneCode}
                                </span>
                                {row.pointLabel}
                              </div>
                              <div className="text-[10.5px] text-[#64748B] pl-5.5">
                                {row.distanceLabel}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="font-bold text-[#0F172A]">{row.crewAffected}</div>
                              <div className="text-[10.5px] text-[#64748B]">{row.crewNote}</div>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="font-semibold text-[#0F172A]">{row.actionSummary}</div>
                              <div className="text-[10.5px] text-[#64748B]">{row.rescuer}</div>
                            </td>
                            <td className="py-2.5 px-2.5 text-right">
                              <div className="font-bold text-[#1668E3]">
                                {formatJt(row.lossRp, 0)}
                              </div>
                              <div className="text-[10.5px] text-[#64748B]">{row.lossNote}</div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#0F172A]">
                      Detail {activeIncident.id}
                    </h3>
                    <p className="text-[11.5px] text-[#64748B]">
                      {activeIncident.handled
                        ? "Insiden hari ini · sedang ditangani"
                        : `${activeIncident.dateTime} · ${activeIncident.vesselName}`}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1668E3] text-[10.5px] font-bold">
                    {activeIncident.severity}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 py-3 text-[11.5px] border-b border-[#F1F5F9]">
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Jenis Insiden</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.type}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Dilaporkan</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.reportedAt}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Kapal &amp; Jadwal</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.vesselName}</div>
                    <div className="text-[10.5px] text-[#64748B]">{activeIncident.scheduleRef}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Kru di Kapal</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.crewTotal}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Lokasi &amp; Koordinat</div>
                    <div className="font-bold text-[#0F172A]">
                      Zona {activeIncident.zoneCode} · {activeIncident.pointLabel}
                    </div>
                    <div className="text-[10.5px] text-[#64748B]">{activeIncident.coords}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Kondisi Laut</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.seaCondition}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Dugaan Penyebab</div>
                    <div className="font-bold text-[#0F172A]">{activeIncident.cause}</div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8] text-[10.5px]">Estimasi Kerugian</div>
                    <div className="font-bold text-[#1668E3]">
                      {formatJt(activeIncident.lossRp, 0)}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-[12.5px] font-bold text-[#0F172A] mb-2.5">
                    Kronologi Penanganan
                  </div>
                  <div className="space-y-2.5 border-l-2 border-[#DBEAFE] ml-1.5 pl-3.5">
                    {activeIncident.timeline.map((t) => (
                      <div key={`${t.time}-${t.text}`} className="relative text-[11.5px]">
                        <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-[#1668E3] ring-2 ring-white" />
                        <span className="font-bold text-[#0F172A] mr-1.5">{t.time}</span>
                        <span className="text-[#334155]">{t.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-2.5 text-[11.5px]">
                  <div className="font-bold text-[#1E40AF]">
                    Penyelamat: {activeIncident.rescuer}
                  </div>
                  <div className="text-[#475569] mt-0.5">
                    Pembaruan posisi otomatis di menu{" "}
                    <Link href="/sos-insiden" className="text-[#1668E3] font-semibold hover:underline">
                      SOS dan Insiden
                    </Link>
                    .
                  </div>
                </div>
              </div>
            </div>

            {/* Row 4: 3 bottom cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Pihak Penyelamat Terlibat
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3.5">
                  Desember 2026 · rata-rata respons 28 menit
                </p>
                <div className="space-y-3.5 flex-1">
                  {RESCUERS_SUMMARY.map((r) => (
                    <div key={r.name}>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="font-bold text-[#0F172A]">{r.name}</span>
                        <span className="font-bold text-[#1668E3]">{r.count} kasus</span>
                      </div>
                      <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${r.pct}%`, backgroundColor: r.color }}
                        />
                      </div>
                      <div className="text-[10.5px] text-[#94A3B8] mt-1">{r.sub}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11px] font-semibold text-[#1E40AF]">
                  Seluruh 7 kasus tertangani · 0 korban jiwa.
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Rincian Kerugian
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3.5">
                  Total Desember Rp 186 jt · asuransi diajukan 4 dari 7
                </p>
                <div className="space-y-3.5 flex-1">
                  {LOSS_BREAKDOWN.map((l) => (
                    <div key={l.label}>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="font-bold text-[#0F172A]">{l.label}</span>
                        <span className="font-bold text-[#0F172A]">
                          {formatJt(l.amountRp, 0)} ({l.pct}%)
                        </span>
                      </div>
                      <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${l.pct}%`, backgroundColor: l.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-[9px] bg-[#F8FAFC] border border-[#E5EAF2] px-3 py-2 text-[11px] font-semibold text-[#0F172A]">
                  Total Terhitung: Rp 186 jt (4 klaim asuransi aktif)
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Insiden per Bulan
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-2">
                  Tahun 2026 · total 63 insiden (skala 0-10)
                </p>
                <MonthlyBarChart
                  data={MONTHLY_INCIDENTS_2026}
                  maxScale={10}
                  ariaLabel="Grafik insiden per bulan 2026"
                />
                <div className="mt-4 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11px]">
                  <div className="font-bold text-[#0B2D6B]">Puncak: Oktober (8 insiden)</div>
                  <div className="text-[#475569]">Desember naik 4 kasus dari Nov · 19 hari berjalan</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-slide-in-right">
          <div className="flex items-center gap-2.5 rounded-[12px] bg-[#0F172A] text-white px-4 py-2.5 shadow-lg text-[12.5px] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 text-[#94A3B8] hover:text-white text-[14px] leading-none"
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

export default function LaporanKeuanganPage() {
  return (
    <Suspense
      fallback={
        <AdminShell title="Laporan & Statistik" activeHref="/laporan-keuangan">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[13px] text-[#64748B]">
            Memuat Laporan &amp; Statistik...
          </div>
        </AdminShell>
      }
    >
      <LaporanStatistikContent />
    </Suspense>
  );
}
