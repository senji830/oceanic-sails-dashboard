"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  FUEL_PRICE_LIMIT,
  HISTORICAL_APPROVED_BATCH,
  REASON_STATS_INITIAL,
  REJECTION_TOP_REASONS,
  SPBN_STATIONS,
  VESSEL_TANK_LEVELS,
  addManualFuelRecord,
  approveFuelRecord,
  downloadFuelCsv,
  formatFuelJt,
  formatFuelL,
  formatFuelRp,
  getFuelServerSnapshot,
  getFuelSnapshot,
  markFuelDisbursed,
  rejectFuelRecord,
  requestFuelClarification,
  resubmitFuelRecord,
  subscribeFuelStore,
  type FuelPeriodKey,
  type FuelReasonCategory,
  type FuelRecord,
  type FuelTabKey,
} from "@/components/fuel-data";
import { FuelSpbnMap } from "@/components/fuel-spbn-map";
import {
  FuelProofCards,
  FuelReimburseStepper,
  FuelStatusBadge,
  FuelToast,
} from "@/components/fuel-ui";
import { findVesselIdByName } from "@/components/vessel-data";

const PERIOD_OPTIONS: { key: FuelPeriodKey; label: string }[] = [
  { key: "hari-ini", label: "Hari ini" },
  { key: "7-hari", label: "7 Hari" },
  { key: "des-2026", label: "Des 2026" },
  { key: "2026", label: "2026" },
];

const VESSEL_NAME_CHOICES = [
  "KM Nusantara",
  "KM Bahari 07",
  "KM Samudra Jaya",
  "KM Mutiara",
  "KM Laut Biru",
  "KM Cahaya Bahari",
  "KM Karya Mina",
  "KM Mina Sejati",
];

function parseTab(raw: string | null): FuelTabKey {
  if (
    raw === "menunggu" ||
    raw === "disetujui" ||
    raw === "klarifikasi" ||
    raw === "reimburse"
  ) {
    return raw;
  }
  return "semua";
}

function IsiBbmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = parseTab(searchParams.get("tab"));

  const { records, recap } = useSyncExternalStore(
    subscribeFuelStore,
    getFuelSnapshot,
    getFuelServerSnapshot
  );

  const [period, setPeriod] = useState<FuelPeriodKey>("des-2026");
  const [selectedStation, setSelectedStation] = useState<string>("SPBN PPS Cilacap");
  const [overviewFilter, setOverviewFilter] = useState<
    "semua" | "menunggu" | "disetujui" | "klarifikasi" | "ditolak"
  >("semua");
  const [pendingFilter, setPendingFilter] = useState<"semua" | "lengkap" | "kurang">(
    "semua"
  );
  const [pendingQuery, setPendingQuery] = useState("");
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [stationFilter, setStationFilter] = useState("semua");
  const [reimburseFilter, setReimburseFilter] = useState<
    "semua" | "belum" | "cair" | "ditolak"
  >("semua");

  const [selectedId, setSelectedId] = useState<string>("BBM-0149");
  const [selectedApprovedId, setSelectedApprovedId] = useState<string>("BBM-0141");
  const [selectedRejectedId, setSelectedRejectedId] = useState<string>("BBM-0138");
  const [reviewNote, setReviewNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [showManualModal, setShowManualModal] = useState(false);

  // Manual entry form state
  const [manualVessel, setManualVessel] = useState("KM Nusantara");
  const [manualSkipper, setManualSkipper] = useState("Hendra Wijaya");
  const [manualStation, setManualStation] = useState("SPBN PPS Cilacap");
  const [manualReason, setManualReason] =
    useState<FuelReasonCategory>("Persiapan pelayaran");
  const [manualReasonSub, setManualReasonSub] = useState("");
  const [manualVolume, setManualVolume] = useState("800");
  const [manualPrice, setManualPrice] = useState("12000");
  const [manualAccount, setManualAccount] = useState("Rekening nahkoda ···· 4821");

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const setTab = (tab: FuelTabKey) => {
    router.push(tab === "semua" ? "/isi-bbm" : `/isi-bbm?tab=${tab}`, {
      scroll: false,
    });
  };

  const pendingRecords = useMemo(
    () => records.filter((r) => r.status === "Menunggu verifikasi"),
    [records]
  );
  const approvedRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          r.status === "Disetujui" ||
          r.status === "Antre cair" ||
          r.status === "Siap diambil" ||
          r.status === "Sudah cair"
      ),
    [records]
  );
  const waitingDisburseRecords = useMemo(
    () =>
      records.filter(
        (r) => r.status === "Antre cair" || r.status === "Siap diambil"
      ),
    [records]
  );
  const clarificationRecords = useMemo(
    () =>
      records.filter(
        (r) => r.status === "Perlu klarifikasi" || r.status === "Ditolak"
      ),
    [records]
  );
  const rejectedOnly = useMemo(
    () => records.filter((r) => r.status === "Ditolak"),
    [records]
  );
  const clarifyOnly = useMemo(
    () => records.filter((r) => r.status === "Perlu klarifikasi"),
    [records]
  );

  // Totals combining live records + historical batch
  const totalPendingRp = useMemo(
    () => pendingRecords.reduce((acc, r) => acc + r.volumeL * r.pricePerL, 0),
    [pendingRecords]
  );
  const totalPendingVol = useMemo(
    () => pendingRecords.reduce((acc, r) => acc + r.volumeL, 0),
    [pendingRecords]
  );
  const totalWaitingDisburseRp = useMemo(
    () =>
      waitingDisburseRecords.reduce((acc, r) => acc + r.volumeL * r.pricePerL, 0),
    [waitingDisburseRecords]
  );
  const totalPaidRp = useMemo(() => {
    const paidLive = approvedRecords
      .filter((r) => r.status === "Sudah cair")
      .reduce((acc, r) => acc + r.volumeL * r.pricePerL, 0);
    return paidLive + HISTORICAL_APPROVED_BATCH.amountRp;
  }, [approvedRecords]);
  const totalApprovedCount = approvedRecords.length + HISTORICAL_APPROVED_BATCH.count;
  const totalApprovedVol = useMemo(
    () =>
      approvedRecords.reduce((acc, r) => acc + r.volumeL, 0) +
      HISTORICAL_APPROVED_BATCH.volumeL,
    [approvedRecords]
  );
  const totalApprovedRp = totalPaidRp + totalWaitingDisburseRp;
  const totalRejectedRp = useMemo(
    () =>
      clarificationRecords.reduce((acc, r) => acc + r.volumeL * r.pricePerL, 0),
    [clarificationRecords]
  );
  const totalRejectedVol = useMemo(
    () => clarificationRecords.reduce((acc, r) => acc + r.volumeL, 0),
    [clarificationRecords]
  );
  const totalAllCount = totalApprovedCount + pendingRecords.length + clarificationRecords.length;
  const totalAllRp = totalApprovedRp + totalPendingRp + totalRejectedRp;
  const totalAllVol = totalApprovedVol + totalPendingVol + totalRejectedVol;
  const paidCount =
    approvedRecords.filter((r) => r.status === "Sudah cair").length +
    HISTORICAL_APPROVED_BATCH.count;
  const paidRatioPct =
    totalApprovedRp > 0 ? ((totalPaidRp / totalApprovedRp) * 100).toFixed(1) : "0";

  // Filtered lists per tab
  const overviewList = useMemo(() => {
    const base = records.filter((r) => r.showInOverview);
    if (overviewFilter === "menunggu") {
      return base.filter((r) => r.status === "Menunggu verifikasi");
    }
    if (overviewFilter === "disetujui") {
      return base.filter(
        (r) =>
          r.status === "Disetujui" ||
          r.status === "Antre cair" ||
          r.status === "Siap diambil" ||
          r.status === "Sudah cair"
      );
    }
    if (overviewFilter === "klarifikasi") {
      return base.filter((r) => r.status === "Perlu klarifikasi");
    }
    if (overviewFilter === "ditolak") {
      return base.filter((r) => r.status === "Ditolak");
    }
    return base;
  }, [records, overviewFilter]);

  const filteredPending = useMemo(() => {
    const q = pendingQuery.trim().toLowerCase();
    return pendingRecords.filter((r) => {
      const complete = r.hasNota && r.hasMeter && r.hasPhoto;
      if (pendingFilter === "lengkap" && !complete) return false;
      if (pendingFilter === "kurang" && complete) return false;
      if (stationFilter !== "semua" && r.station !== stationFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.vesselCode.toLowerCase().includes(q) ||
        r.vesselName.toLowerCase().includes(q) ||
        r.skipperName.toLowerCase().includes(q) ||
        r.station.toLowerCase().includes(q)
      );
    });
  }, [pendingRecords, pendingFilter, stationFilter, pendingQuery]);

  const filteredRecap = useMemo(() => {
    if (reimburseFilter === "belum") return recap.filter((r) => r.pendingRp > 0);
    if (reimburseFilter === "cair") {
      return recap.filter(
        (r) => r.pendingRp === 0 && r.rejectedCount === 0 && r.paidRp > 0
      );
    }
    if (reimburseFilter === "ditolak") {
      return recap.filter((r) => r.rejectedCount > 0);
    }
    return recap;
  }, [recap, reimburseFilter]);

  const activeReviewRecord: FuelRecord | undefined = useMemo(() => {
    if (activeTab === "menunggu") {
      return (
        pendingRecords.find((r) => r.id === selectedId) ?? pendingRecords[0]
      );
    }
    return records.find((r) => r.id === selectedId) ?? records[0];
  }, [activeTab, pendingRecords, records, selectedId]);

  const activeApprovedRecord: FuelRecord | undefined = useMemo(
    () =>
      approvedRecords.find((r) => r.id === selectedApprovedId) ??
      approvedRecords[0],
    [approvedRecords, selectedApprovedId]
  );

  const activeRejectedRecord: FuelRecord | undefined = useMemo(
    () =>
      rejectedOnly.find((r) => r.id === selectedRejectedId) ??
      clarificationRecords.find((r) => r.id === selectedRejectedId) ??
      rejectedOnly[0] ??
      clarificationRecords[0],
    [rejectedOnly, clarificationRecords, selectedRejectedId]
  );

  const openClarifyRecord = clarifyOnly[0];

  const handleExportExcel = () => {
    downloadFuelCsv(
      `isi-bbm-${activeTab}-${period}.csv`,
      ["ID", "Kapal", "Nahkoda", "Tanggal", "SPBN", "Alasan", "Volume (L)", "Harga/L", "Total (Rp)", "Status"],
      records.map((r) => [
        r.id,
        r.vesselName,
        r.skipperName,
        r.dateTime,
        r.station,
        r.reason,
        r.volumeL,
        r.pricePerL,
        r.volumeL * r.pricePerL,
        r.status,
      ])
    );
    triggerToast(`Berkas CSV berhasil diunduh (isi-bbm-${activeTab}-${period}.csv).`);
  };

  const handleApprove = (record: FuelRecord) => {
    approveFuelRecord(record.id, reviewNote);
    setReviewNote("");
    triggerToast(`${record.id} (${record.vesselName}) disetujui & masuk antrean reimburse.`);
  };

  const handleClarify = (record: FuelRecord) => {
    requestFuelClarification(record.id, reviewNote);
    setReviewNote("");
    triggerToast(`Permintaan klarifikasi / bukti ulang dikirim untuk ${record.id}.`);
  };

  const handleReject = (record: FuelRecord) => {
    rejectFuelRecord(record.id, reviewNote);
    setReviewNote("");
    triggerToast(`Pengajuan ${record.id} (${record.vesselName}) ditolak.`);
  };

  const handleMarkDisbursed = (record: FuelRecord) => {
    markFuelDisbursed(record.id);
    triggerToast(`Reimburse ${record.id} (${record.vesselName}) ditandai sudah cair.`);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vol = Math.max(10, Number(manualVolume) || 0);
    const price = Math.max(1000, Number(manualPrice) || FUEL_PRICE_LIMIT);
    const createdId = addManualFuelRecord({
      vesselName: manualVessel,
      skipperName: manualSkipper.trim() || "Nahkoda",
      station: manualStation,
      reasonCategory: manualReason,
      reasonSub: manualReasonSub.trim(),
      volumeL: vol,
      pricePerL: price,
      accountLabel: manualAccount.trim(),
    });
    setSelectedId(createdId);
    setShowManualModal(false);
    setManualReasonSub("");
    triggerToast(`Pengajuan manual ${createdId} berhasil dicatat.`);
  };

  const shellTitle =
    activeTab === "menunggu" ? "Isi BBM / Menunggu Verifikasi" : "Isi BBM";

  const tabs: { key: FuelTabKey; label: string }[] = [
    { key: "semua", label: "Semua Pengajuan" },
    { key: "menunggu", label: `Menunggu Verifikasi (${pendingRecords.length})` },
    { key: "disetujui", label: "Disetujui" },
    { key: "klarifikasi", label: `Klarifikasi / Ditolak (${clarificationRecords.length})` },
    { key: "reimburse", label: "Reimburse" },
  ];

  const manualTotalPreview =
    (Number(manualVolume) || 0) * (Number(manualPrice) || 0);
  const manualOverLimit = (Number(manualPrice) || 0) > FUEL_PRICE_LIMIT;

  return (
    <AdminShell title={shellTitle} activeHref="/isi-bbm">
      <div className="space-y-4">
        {/* Top segmented tabs */}
        <div className="rounded-[12px] bg-white border border-[#E5EAF2] p-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTab(tab.key)}
                className={`h-[36px] rounded-[9px] text-[12.5px] font-semibold transition-all whitespace-nowrap px-3 ${
                  active
                    ? "bg-[#1668E3] text-white shadow-[0_1px_2px_rgba(22,104,227,0.3)]"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-[#0F172A]">
              {activeTab === "semua" && "Isi BBM"}
              {activeTab === "menunggu" && "Menunggu Verifikasi BBM"}
              {activeTab === "disetujui" && "Isi BBM · Disetujui"}
              {activeTab === "klarifikasi" && "Isi BBM · Klarifikasi & Ditolak"}
              {activeTab === "reimburse" && "Isi BBM · Reimburse"}
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              {activeTab === "semua" &&
                "Pengisian solar, SPBN terdekat, dan verifikasi bukti · Data contoh prototipe."}
              {activeTab === "menunggu" &&
                "Daftar kapal yang telah mengisi BBM dan sedang menunggu verifikasi data serta bukti lampiran."}
              {activeTab === "disetujui" &&
                "Daftar pengajuan BBM disetujui, tahapan proses reimburse, dan estimasi penerimaan · Data contoh prototipe."}
              {activeTab === "klarifikasi" &&
                "Data kapal ditolak atau perlu klarifikasi, alasan penolakan, dan bukti bermasalah · Data contoh prototipe."}
              {activeTab === "reimburse" &&
                "Rekap reimburse per kapal, proses pencairan, dan dana belum diambil · Data contoh prototipe."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {activeTab !== "menunggu" && (
              <button
                type="button"
                onClick={() => setShowManualModal(true)}
                className="h-[36px] px-3.5 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap"
              >
                + Catat BBM Manual
              </button>
            )}
            <button
              type="button"
              onClick={handleExportExcel}
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors whitespace-nowrap"
            >
              Ekspor Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold transition-colors whitespace-nowrap"
            >
              Ekspor PDF
            </button>

            {activeTab === "menunggu" ? (
              <button
                type="button"
                onClick={() => setShowAdvancedFilter((prev) => !prev)}
                className="h-[36px] px-3.5 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap"
              >
                {showAdvancedFilter ? "Tutup Filter" : "Filter Lanjutan"}
              </button>
            ) : (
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
            )}
          </div>
        </div>

        {/* ================= TAB 1: SEMUA PENGAJUAN ================= */}
        {activeTab === "semua" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M12 2.6S5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6Z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {totalAllCount} kali
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Pengisian bulan ini
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  {totalAllVol.toLocaleString("id-ID")} L · 8 kpl
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalAllRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Nilai Pengajuan Des
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  Rp 12.000/L
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {pendingRecords.length} berkas
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Menunggu verifikasi
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold whitespace-nowrap">
                  {formatFuelJt(totalPendingRp)}
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalPaidRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Reimburse sudah cair
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold whitespace-nowrap">
                  antre {formatFuelJt(totalWaitingDisburseRp)}
                </span>
              </div>
            </div>

            {/* Map + SPBN List */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      Peta Pelabuhan &amp; SPBN Terdekat
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Posisi kapal saat ini dan jarak ke stasiun pengisian solar terdekat
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0B2D6B]" />
                      SPBN / Pelabuhan
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#1668E3]" />
                      Kapal di laut
                    </span>
                  </div>
                </div>
                <FuelSpbnMap
                  selectedStation={selectedStation}
                  onSelectStation={(name) => setSelectedStation(name)}
                  onSelectVessel={(name) => {
                    const vesselId = findVesselIdByName(name);
                    router.push(`/data-kapal/${encodeURIComponent(vesselId)}`);
                  }}
                />
                <p className="mt-2.5 text-[11.5px] text-[#64748B]">
                  Batas harga reimburse perusahaan:{" "}
                  <span className="font-semibold text-[#0F172A]">Rp 12.000/L</span>{" "}
                  · Di atas batas perlu persetujuan tambahan.
                </p>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  SPBN Terdekat &amp; Ketersediaan
                </h2>
                <p className="text-[12px] text-[#64748B] mb-3">
                  Harga solar, stok, antrean, dan jam layanan
                </p>
                <div className="space-y-2.5 flex-1">
                  {SPBN_STATIONS.map((st) => {
                    const active = selectedStation === st.name;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStation(st.name)}
                        className={`w-full text-left rounded-[11px] border p-3 transition-colors ${
                          active
                            ? "bg-[#F4F8FF] border-[#93C5FD]"
                            : "bg-[#F8FAFC] border-[#E5EAF2] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-[#0F172A]">
                            {st.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              st.hoursLabel === "Buka 24 jam"
                                ? "bg-[#DBEAFE] text-[#1668E3]"
                                : "bg-white border border-[#E2E8F0] text-[#475569]"
                            }`}
                          >
                            {st.hoursLabel}
                          </span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-y-0.5 text-[11px] text-[#64748B]">
                          <span>
                            Harga:{" "}
                            <strong className="text-[#0F172A]">
                              {st.priceLabel}
                            </strong>
                          </span>
                          <span>
                            Stok:{" "}
                            <strong className="text-[#0F172A]">
                              {st.stockLabel}
                            </strong>
                          </span>
                          <span>
                            Antrean:{" "}
                            <strong className="text-[#0F172A]">
                              {st.queueLabel}
                            </strong>
                          </span>
                          <span className="truncate">{st.nearestInfo}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11.5px] font-semibold text-[#1E40AF]">
                  SPBN Logending &amp; Pangandaran di atas Rp 12.000/L.
                </div>
              </div>
            </div>

            {/* Pengajuan Pengisian BBM Table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">
                    Pengajuan Pengisian BBM
                  </h2>
                  <p className="text-[12px] text-[#64748B]">
                    Kapal yang mengisi solar, biaya, alasan, kelengkapan bukti, dan status verifikasi
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {(
                  [
                    { key: "semua", label: `Semua (${records.filter((r) => r.showInOverview).length})` },
                    { key: "menunggu", label: `Menunggu Verifikasi (${records.filter((r) => r.showInOverview && r.status === "Menunggu verifikasi").length})` },
                    { key: "disetujui", label: `Disetujui (${records.filter((r) => r.showInOverview && ["Disetujui", "Antre cair", "Siap diambil", "Sudah cair"].includes(r.status)).length})` },
                    { key: "klarifikasi", label: `Klarifikasi (${records.filter((r) => r.showInOverview && r.status === "Perlu klarifikasi").length})`, dot: true },
                    { key: "ditolak", label: `Ditolak (${records.filter((r) => r.showInOverview && r.status === "Ditolak").length})`, dot: true },
                  ] as const
                ).map((pill) => {
                  const active = overviewFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setOverviewFilter(pill.key)}
                      className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        active
                          ? "bg-[#1668E3] text-white"
                          : "bg-white border border-[#DCE5F2] text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {"dot" in pill && pill.dot && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? "bg-white" : "bg-[#DC2626]"
                          }`}
                        />
                      )}
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">ID &amp; WAKTU</th>
                      <th className="py-2.5 px-3">KAPAL &amp; NAHKODA</th>
                      <th className="py-2.5 px-3">PELABUHAN</th>
                      <th className="py-2.5 px-3">ALASAN PENGISIAN</th>
                      <th className="py-2.5 px-3 text-right">VOLUME</th>
                      <th className="py-2.5 px-3 text-right">BIAYA</th>
                      <th className="py-2.5 px-3">KELENGKAPAN BUKTI</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {overviewList.map((row) => {
                      const isSel = activeReviewRecord?.id === row.id;
                      const isWarn =
                        row.status === "Ditolak" ||
                        row.status === "Perlu klarifikasi";
                      return (
                        <tr
                          key={row.id}
                          onClick={() => setSelectedId(row.id)}
                          className={`cursor-pointer transition-colors ${
                            isSel
                              ? "bg-[#EFF6FF]/75 ring-1 ring-inset ring-[#3B82F6]"
                              : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-bold text-[#0F172A]">
                              {row.id}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.dateTime}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-semibold text-[#0F172A]">
                              {row.vesselName}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.skipperName}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-semibold text-[#0F172A]">
                              {row.station}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.stationType}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-semibold text-[#0F172A]">
                              {row.reason}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.reasonSub}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="text-[12px] font-bold text-[#0F172A]">
                              {formatFuelL(row.volumeL)}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {formatFuelRp(row.pricePerL)}/L
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right text-[12px] font-bold text-[#0F172A] whitespace-nowrap">
                            {formatFuelJt(row.volumeL * row.pricePerL)}
                          </td>
                          <td
                            className={`py-3 px-3 text-[11.5px] font-semibold ${
                              isWarn ? "text-[#DC2626]" : "text-[#334155]"
                            }`}
                          >
                            {row.proofSummary}
                          </td>
                          <td className="py-3 px-3">
                            <FuelStatusBadge
                              status={row.status}
                              note={row.statusDateNote}
                            />
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Link
                              href={`/isi-bbm/${encodeURIComponent(row.id)}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] text-[11.5px] font-semibold transition-colors ${
                                row.status === "Menunggu verifikasi"
                                  ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                  : "bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC]"
                              }`}
                            >
                              {row.status === "Menunggu verifikasi" ||
                              row.status === "Perlu klarifikasi"
                                ? "Tinjau"
                                : "Lihat"}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Detail Verification + Right rail */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              {activeReviewRecord && (
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div>
                      <h2 className="text-[15.5px] font-bold text-[#0F172A]">
                        Verifikasi Bukti Reimburse · {activeReviewRecord.id}
                      </h2>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        {activeReviewRecord.vesselName} · {activeReviewRecord.skipperName} ·{" "}
                        {activeReviewRecord.station} · {activeReviewRecord.dateTime}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <FuelStatusBadge
                        status={activeReviewRecord.status}
                        note={activeReviewRecord.statusDateNote}
                      />
                      <Link
                        href={`/isi-bbm/${encodeURIComponent(activeReviewRecord.id)}`}
                        className="text-[12px] font-semibold text-[#1668E3] hover:underline whitespace-nowrap"
                      >
                        Detail Lengkap &rarr;
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3.5 text-[12px]">
                    <div>
                      <div className="text-[#64748B] text-[11px]">Volume &amp; harga</div>
                      <div className="font-bold text-[#0F172A] mt-0.5">
                        {formatFuelL(activeReviewRecord.volumeL)} ×{" "}
                        {formatFuelRp(activeReviewRecord.pricePerL)}/L
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B] text-[11px]">Total reimburse</div>
                      <div className="font-bold text-[#1668E3] mt-0.5">
                        {formatFuelRp(
                          activeReviewRecord.volumeL * activeReviewRecord.pricePerL
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B] text-[11px]">Alasan pengisian</div>
                      <div className="font-semibold text-[#0F172A] mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{activeReviewRecord.reason}</span>
                        {activeReviewRecord.scheduleRef && (
                          <Link
                            href={`/manage-pelayaran/${encodeURIComponent(activeReviewRecord.scheduleRef)}`}
                            className="text-[#1668E3] hover:underline font-bold"
                          >
                            ({activeReviewRecord.scheduleRef})
                          </Link>
                        )}
                        {activeReviewRecord.incidentRef && (
                          <Link
                            href={`/sos-insiden/${encodeURIComponent(activeReviewRecord.incidentRef)}`}
                            className="text-[#DC2626] hover:underline font-bold"
                          >
                            ({activeReviewRecord.incidentRef})
                          </Link>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B] text-[11px]">Dibayar ke rekening</div>
                      <div className="font-semibold text-[#0F172A] mt-0.5">
                        {activeReviewRecord.accountLabel}
                      </div>
                    </div>
                  </div>

                  <FuelProofCards record={activeReviewRecord} variant="review" />

                  <div className="mt-4 space-y-2.5">
                    {activeReviewRecord.checklist.map((item) => (
                      <div key={item.label} className="flex items-start gap-2.5">
                        {item.ok ? (
                          <svg className="w-4 h-4 text-[#1668E3] mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] mt-1.5 mx-[3px] shrink-0" />
                        )}
                        <div>
                          <div className="text-[12.5px] font-semibold text-[#0F172A]">
                            {item.label}
                          </div>
                          <div className="text-[11.5px] text-[#64748B]">
                            {item.sub}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <input
                      type="text"
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Catatan peninjau (mis. mohon unggah foto kapal bersandar saat pengisian BBM)"
                      className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3.5 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1668E3]/25 focus:border-[#1668E3]"
                    />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleApprove(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold transition-colors"
                    >
                      Setujui &amp; Ajukan Reimburse
                    </button>
                    <button
                      type="button"
                      onClick={() => handleClarify(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12.5px] font-semibold transition-colors"
                    >
                      Minta Bukti Ulang
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#FCA5A5] text-[#DC2626] hover:bg-[#FEF2F2] text-[12.5px] font-semibold transition-colors"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              )}

              {/* Right rail */}
              <div className="space-y-4">
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Alasan Pengisian
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mb-3">
                    {totalAllCount} pengisian · Desember 2026
                  </p>
                  <div className="space-y-3">
                    {REASON_STATS_INITIAL.map((item) => (
                      <div key={item.label}>
                        <div className="flex items-center justify-between text-[12px] mb-1">
                          <span className="font-semibold text-[#0F172A]">
                            {item.label}
                          </span>
                          <span className="font-bold text-[#0F172A]">
                            {item.count} kali
                          </span>
                        </div>
                        <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1668E3]"
                            style={{ width: `${(item.count / item.max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Kondisi Tangki Armada
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mb-3">
                    Perkiraan sisa BBM saat ini
                  </p>
                  <div className="space-y-2.5">
                    {VESSEL_TANK_LEVELS.map((tank) => (
                      <div key={tank.vesselName}>
                        <div className="flex items-center justify-between text-[12px] mb-1">
                          <span className="font-semibold text-[#0F172A]">
                            {tank.vesselName}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11.5px] font-bold ${
                              tank.low ? "text-[#DC2626]" : "text-[#475569]"
                            }`}
                          >
                            {tank.low && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                            )}
                            {tank.pct}%{tank.low ? " · rendah" : ""}
                          </span>
                        </div>
                        <div className="h-[5px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              tank.low ? "bg-[#0B2D6B]" : "bg-[#1668E3]"
                            }`}
                            style={{ width: `${tank.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Ketentuan Reimburse
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mb-3">
                    Aturan peninjauan BBM
                  </p>
                  <dl className="space-y-2 text-[12px]">
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Batas harga solar</dt>
                      <dd className="font-bold text-[#0F172A]">Rp 12.000/L</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Selisih nota vs flowmeter</dt>
                      <dd className="font-bold text-[#0F172A]">maks. 2%</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Batas waktu pengajuan</dt>
                      <dd className="font-bold text-[#0F172A]">3 hari</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: MENUNGGU VERIFIKASI ================= */}
        {activeTab === "menunggu" && (
          <div className="space-y-4 animate-tab-switch">
            {showAdvancedFilter && (
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex flex-wrap items-center gap-3">
                <label className="text-[12px] font-semibold text-[#475569]">
                  Filter SPBN:
                </label>
                <select
                  value={stationFilter}
                  onChange={(e) => setStationFilter(e.target.value)}
                  className="h-[36px] rounded-[9px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                >
                  <option value="semua">Semua SPBN</option>
                  {SPBN_STATIONS.map((st) => (
                    <option key={st.id} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setStationFilter("semua");
                    setPendingFilter("semua");
                    setPendingQuery("");
                  }}
                  className="h-[36px] px-3 rounded-[9px] text-[12px] font-semibold text-[#1668E3] hover:bg-[#EFF6FF]"
                >
                  Reset Filter
                </button>
              </div>
            )}

            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M3 16l2.5-4h13L21 16l-3 3H6l-3-3Z" />
                    <path d="M12 5v7" />
                  </svg>
                </div>
                <div>
                  <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                    {pendingRecords.length} kapal
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Antrean menunggu verifikasi
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-[11px] bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M12 2.6S5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6Z" />
                  </svg>
                </div>
                <div>
                  <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                    {formatFuelL(totalPendingVol)}
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Total volume BBM diajukan
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-[11px] bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                    <path d="M14 2v6h6M8 13h8M8 17h5" />
                  </svg>
                </div>
                <div>
                  <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                    {pendingRecords.filter((r) => !(r.hasNota && r.hasMeter && r.hasPhoto)).length}{" "}
                    berkas
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Perlu cek ulang foto / meter
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                    {formatFuelJt(totalPendingRp)}
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Estimasi total reimburse
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Daftar Kapal Menunggu Verifikasi BBM
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Pilih baris kapal untuk meninjau rincian bukti pengisian BBM dari pelabuhan.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPendingFilter("semua")}
                    className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold ${
                      pendingFilter === "semua"
                        ? "bg-[#1668E3] text-white"
                        : "bg-white border border-[#DCE5F2] text-[#475569]"
                    }`}
                  >
                    Semua ({pendingRecords.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingFilter("lengkap")}
                    className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold ${
                      pendingFilter === "lengkap"
                        ? "bg-[#1668E3] text-white"
                        : "bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D]"
                    }`}
                  >
                    Bukti Lengkap (
                    {pendingRecords.filter((r) => r.hasNota && r.hasMeter && r.hasPhoto).length}
                    )
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingFilter("kurang")}
                    className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold ${
                      pendingFilter === "kurang"
                        ? "bg-[#1668E3] text-white"
                        : "bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]"
                    }`}
                  >
                    Kurang Lampiran (
                    {pendingRecords.filter((r) => !(r.hasNota && r.hasMeter && r.hasPhoto)).length}
                    )
                  </button>
                </div>

                <input
                  type="text"
                  value={pendingQuery}
                  onChange={(e) => setPendingQuery(e.target.value)}
                  placeholder="Cari ID kapal / nahkoda / pelabuhan..."
                  className="h-[34px] w-full sm:w-[260px] rounded-full border border-[#DCE5F2] bg-[#F8FAFC] px-3.5 text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1668E3]/25 focus:border-[#1668E3]"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">ID KAPAL &amp; NAHKODA</th>
                      <th className="py-2.5 px-3">PENYELESAIAN TUGAS</th>
                      <th className="py-2.5 px-3">ZONA CAPAIAN</th>
                      <th className="py-2.5 px-3">PELABUHAN &amp; ALASAN</th>
                      <th className="py-2.5 px-3">VOLUME &amp; BIAYA</th>
                      <th className="py-2.5 px-3">BUKTI TERLAMPIR</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredPending.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-[12.5px] text-[#64748B]">
                          Tidak ada pengajuan menunggu verifikasi yang sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      filteredPending.map((row) => {
                        const isSel = activeReviewRecord?.id === row.id;
                        return (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedId(row.id)}
                            className={`cursor-pointer transition-colors ${
                              isSel
                                ? "bg-[#EFF6FF]/75 ring-1 ring-inset ring-[#3B82F6]"
                                : "hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-bold text-[#1668E3]">
                                {row.vesselCode} · {row.vesselName}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                Nahkoda: {row.skipperName}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-[84px] h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#1668E3]"
                                    style={{ width: `${row.taskPct}%` }}
                                  />
                                </div>
                                <span className="text-[11.5px] font-bold text-[#1668E3]">
                                  {row.taskPct}%
                                </span>
                              </div>
                              <div className="text-[11px] text-[#64748B] mt-0.5">
                                {row.taskLabel}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  row.zoneLabel === "Zona ZT-01"
                                    ? "bg-[#FEF3C7] text-[#B45309]"
                                    : "bg-[#EFF6FF] text-[#1668E3]"
                                }`}
                              >
                                {row.zoneLabel}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-semibold text-[#0F172A]">
                                {row.station}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {row.reason}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-bold text-[#0F172A]">
                                {formatFuelL(row.volumeL)}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {formatFuelRp(row.volumeL * row.pricePerL)}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#15803D] text-[10.5px] font-semibold">
                                  Nota
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold ${
                                    row.hasMeter
                                      ? "bg-[#ECFDF5] text-[#15803D]"
                                      : "bg-[#FEF3C7] text-[#B45309]"
                                  }`}
                                >
                                  {row.hasMeter ? "Meter" : "Meter!"}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold ${
                                    row.hasPhoto
                                      ? "bg-[#ECFDF5] text-[#15803D]"
                                      : "bg-[#FEF3C7] text-[#B45309]"
                                  }`}
                                >
                                  {row.hasPhoto ? "Foto" : "Foto!"}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <Link
                                href={`/isi-bbm/${encodeURIComponent(row.id)}`}
                                onClick={(e) => e.stopPropagation()}
                                className={`inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] text-[11.5px] font-semibold transition-colors ${
                                  isSel
                                    ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                    : "bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF]"
                                }`}
                              >
                                Tinjau
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom verification panel */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              {activeReviewRecord ? (
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 mb-3.5 border-b border-[#F1F5F9]">
                    <div>
                      <h2 className="text-[15.5px] font-bold text-[#0F172A]">
                        Verifikasi Bukti Pengisian · {activeReviewRecord.vesselCode}
                      </h2>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        {activeReviewRecord.vesselName} · Nahkoda:{" "}
                        {activeReviewRecord.skipperName} · {activeReviewRecord.station} ·{" "}
                        {activeReviewRecord.dateTime}
                      </p>
                    </div>
                    <FuelStatusBadge status={activeReviewRecord.status} />
                  </div>

                  <FuelProofCards record={activeReviewRecord} variant="warning" />

                  <div className="mt-4 space-y-2 text-[12px]">
                    {activeReviewRecord.checklist.slice(0, 3).map((item) => (
                      <div key={item.label} className="flex items-start gap-2">
                        <span
                          className={`font-bold mt-0.5 ${
                            item.ok ? "text-[#16A34A]" : "text-[#D97706]"
                          }`}
                        >
                          {item.ok ? "✓" : "!"}
                        </span>
                        <span
                          className={
                            item.ok
                              ? "text-[#0F172A]"
                              : "text-[#B45309] font-semibold"
                          }
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <input
                      type="text"
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Tambahkan catatan verifikasi atau alasan klarifikasi ulang..."
                      className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3.5 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1668E3]/25 focus:border-[#1668E3]"
                    />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleApprove(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                    >
                      Setujui &amp; Ajukan Reimburse
                    </button>
                    <button
                      type="button"
                      onClick={() => handleClarify(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12.5px] font-semibold"
                    >
                      Klarifikasi Ulang
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(activeReviewRecord)}
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#FCA5A5] text-[#DC2626] hover:bg-[#FEF2F2] text-[12.5px] font-semibold"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-8 text-center text-[13px] text-[#64748B]">
                  Seluruh pengajuan menunggu verifikasi sudah selesai ditinjau.
                </div>
              )}

              <div className="space-y-4">
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A] mb-3">
                    Alasan Pengisian
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: "Persiapan pelayaran lanjutan", pct: 72 },
                      { label: "Kembali dari pelayaran jauh", pct: 58 },
                      { label: "Stok tangki bawah 25%", pct: 34 },
                      { label: "Darurat / cuaca buruk", pct: 18 },
                    ].map((it) => (
                      <div key={it.label}>
                        <div className="text-[12px] text-[#334155] mb-1">
                          {it.label}
                        </div>
                        <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1668E3]"
                            style={{ width: `${it.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A] mb-3">
                    Ketentuan Verifikasi
                  </h3>
                  <dl className="space-y-2 text-[12px]">
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Batas harga per liter</dt>
                      <dd className="font-bold text-[#0F172A]">Rp 12.000</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Selisih maks. flowmeter</dt>
                      <dd className="font-bold text-[#0F172A]">Maks. 2%</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Wajib foto nota &amp; kapal</dt>
                      <dd className="font-bold text-[#1668E3]">Ya, Wajib</dd>
                    </div>
                  </dl>
                  <p className="mt-3 pt-3 border-t border-[#F1F5F9] text-[11.5px] text-[#64748B]">
                    Status antrean diperbarui otomatis
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: DISETUJUI ================= */}
        {activeTab === "disetujui" && (
          <div className="space-y-4 animate-tab-switch">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {totalApprovedCount} berkas
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Disetujui Desember 2026 ({formatFuelL(totalApprovedVol)})
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  {formatFuelJt(totalApprovedRp)}
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalWaitingDisburseRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Sedang diproses ({waitingDisburseRecords.length} kapal antre cair)
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold whitespace-nowrap">
                  Est. 20-22 Des
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalPaidRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Sudah cair ke rekening / kasir ({paidCount} berkas)
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  avg 1,4 hari
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Daftar Pengajuan BBM Disetujui ({approvedRecords.length} Terbaru · Total{" "}
                  {totalApprovedCount} Berkas)
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Status tahapan reimburse dan jadwal estimasi penerimaan dana per kapal
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">ID &amp; WAKTU</th>
                      <th className="py-2.5 px-3">KAPAL &amp; NAHKODA</th>
                      <th className="py-2.5 px-3 text-right">VOL / BIAYA</th>
                      <th className="py-2.5 px-3">PROSES REIMBURSE</th>
                      <th className="py-2.5 px-3">ESTIMASI PENERIMAAN &amp; TUJUAN</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {approvedRecords.map((row) => {
                      const isSel = activeApprovedRecord?.id === row.id;
                      const isPaid = row.status === "Sudah cair";
                      const pct = row.reimburseStage === 4 ? 100 : row.reimburseStage === 3 ? 72 : 50;
                      return (
                        <tr
                          key={row.id}
                          onClick={() => setSelectedApprovedId(row.id)}
                          className={`cursor-pointer transition-colors ${
                            isSel
                              ? "bg-[#EFF6FF]/75 ring-1 ring-inset ring-[#3B82F6]"
                              : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-bold text-[#0F172A]">
                              {row.id}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.dateTime}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-[12px] font-semibold text-[#0F172A]">
                              {row.vesselName}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.skipperName}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="text-[12px] font-bold text-[#0F172A]">
                              {formatFuelL(row.volumeL)}
                            </div>
                            <div className="text-[11px] font-semibold text-[#1668E3]">
                              {formatFuelJt(row.volumeL * row.pricePerL)}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div
                              className={`text-[11px] font-bold mb-1 ${
                                isPaid ? "text-[#1668E3]" : "text-[#0F172A]"
                              }`}
                            >
                              {row.reimburseStageLabel}
                            </div>
                            <div className="w-[140px] h-[5px] rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#1668E3]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div
                              className={`text-[12px] font-bold ${
                                isPaid ? "text-[#0F172A]" : "text-[#1668E3]"
                              }`}
                            >
                              {row.disburseEstimate}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {row.methodLabel}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <FuelStatusBadge
                              status={row.status}
                              note={isPaid ? "Sudah Cair" : "Proses Reimburse"}
                            />
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Link
                              href={`/isi-bbm/${encodeURIComponent(row.id)}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] text-[11.5px] font-semibold transition-colors ${
                                isSel
                                  ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                  : "bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC]"
                              }`}
                            >
                              {isPaid ? "Bukti" : "Lacak"}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="font-semibold text-[#334155]">
                  {HISTORICAL_APPROVED_BATCH.label}
                </span>
                <div className="flex items-center gap-6">
                  <span className="text-[#64748B]">
                    {formatFuelL(HISTORICAL_APPROVED_BATCH.volumeL)} · Total{" "}
                    {totalApprovedCount} berkas disetujui = {formatFuelL(totalApprovedVol)}
                  </span>
                  <span className="font-bold text-[#1668E3]">
                    {formatFuelJt(HISTORICAL_APPROVED_BATCH.amountRp)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tracking Stepper + Disburse Schedule */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              {activeApprovedRecord && (
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-[15px] font-bold text-[#0F172A]">
                        Pelacakan Proses Reimburse · {activeApprovedRecord.id} (
                        {activeApprovedRecord.vesselName})
                      </h3>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        Nahkoda {activeApprovedRecord.skipperName} ·{" "}
                        {formatFuelL(activeApprovedRecord.volumeL)} ×{" "}
                        {formatFuelRp(activeApprovedRecord.pricePerL)}/L ={" "}
                        {formatFuelRp(
                          activeApprovedRecord.volumeL * activeApprovedRecord.pricePerL
                        )}
                        {activeApprovedRecord.batchCode
                          ? ` · Batch Transfer ${activeApprovedRecord.batchCode}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1668E3] text-[11px] font-semibold">
                        {activeApprovedRecord.status === "Sudah cair"
                          ? "Sudah Cair"
                          : `Est. Cair ${activeApprovedRecord.disburseEstimate.split("·")[0].trim()}`}
                      </span>
                      <Link
                        href={`/isi-bbm/${encodeURIComponent(activeApprovedRecord.id)}`}
                        className="text-[12px] font-semibold text-[#1668E3] hover:underline whitespace-nowrap"
                      >
                        Detail Lengkap &rarr;
                      </Link>
                    </div>
                  </div>

                  <FuelReimburseStepper
                    stage={activeApprovedRecord.reimburseStage}
                    labels={[
                      "Verifikasi Admin",
                      "Disetujui Keuangan",
                      activeApprovedRecord.methodLabel.includes("Tunai")
                        ? "Siap Diambil"
                        : "Antre Transfer Bank",
                      "Dana Diterima",
                    ]}
                    subs={[
                      "Selesai · 15 Des 17.10",
                      "Selesai · 17 Des 10.30",
                      activeApprovedRecord.reimburseStage === 4
                        ? "Selesai"
                        : "Sedang diproses",
                      activeApprovedRecord.disburseEstimate,
                    ]}
                  />

                  <div className="mt-4 rounded-[10px] bg-[#F4F8FF] border border-[#DCE8FC] px-4 py-3 text-[12px]">
                    <div className="font-bold text-[#0F172A]">
                      Estimasi Penerimaan: {activeApprovedRecord.disburseEstimate}
                    </div>
                    <div className="text-[#475569] mt-0.5">
                      Tujuan: {activeApprovedRecord.accountLabel} · Bukti transfer otomatis
                      dikirim via aplikasi.
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    {activeApprovedRecord.status !== "Sudah cair" && (
                      <button
                        type="button"
                        onClick={() => handleMarkDisbursed(activeApprovedRecord)}
                        className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                      >
                        {activeApprovedRecord.methodLabel.includes("Tunai")
                          ? "Konfirmasi Pengambilan Tunai"
                          : "Tandai Sudah Ditransfer"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast(
                          `Slip persetujuan ${activeApprovedRecord.id} siap dicetak.`
                        )
                      }
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12.5px] font-semibold"
                    >
                      Unduh Slip Persetujuan
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Jadwal Penerimaan Reimburse
                </h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">
                  {waitingDisburseRecords.length} berkas disetujui yang sedang menunggu pencairan
                </p>
                <div className="space-y-2.5">
                  {waitingDisburseRecords.length === 0 ? (
                    <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] p-4 text-[12px] text-[#64748B] text-center">
                      Semua berkas disetujui telah dicairkan.
                    </div>
                  ) : (
                    waitingDisburseRecords.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedApprovedId(item.id)}
                        className={`w-full text-left rounded-[11px] border p-3.5 transition-colors ${
                          activeApprovedRecord?.id === item.id
                            ? "bg-[#F4F8FF] border-[#93C5FD]"
                            : "bg-[#F8FAFC] border-[#E5EAF2] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-[#0F172A]">
                            {item.id} · {item.vesselName} ({item.skipperName})
                          </span>
                          <span className="text-[12px] font-bold text-[#1668E3] whitespace-nowrap">
                            {formatFuelJt(item.volumeL * item.pricePerL)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-1">
                          Estimasi terima: {item.disburseEstimate}
                        </div>
                        <div className="text-[11px] font-semibold text-[#1668E3] mt-0.5">
                          Metode: {item.methodLabel}
                        </div>
                        <div className="text-[10.5px] text-[#94A3B8] mt-1">
                          {formatFuelL(item.volumeL)} × {formatFuelRp(item.pricePerL)}/L
                        </div>
                      </button>
                    ))
                  )}
                </div>
                <p className="mt-3 text-[11.5px] text-[#64748B]">
                  Total estimasi pencairan terdekat:{" "}
                  <strong className="text-[#0F172A]">
                    {formatFuelJt(totalWaitingDisburseRp)}
                  </strong>
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: KLARIFIKASI / DITOLAK ================= */}
        {activeTab === "klarifikasi" && (
          <div className="space-y-4 animate-tab-switch">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {rejectedOnly.length} berkas
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Ditolak · Selisih volume / bukti
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  {formatFuelJt(
                    rejectedOnly.reduce((a, r) => a + r.volumeL * r.pricePerL, 0)
                  )}
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.6-2.5 2-2.5 3.5M12 17h.01" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {clarifyOnly.length} berkas
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Perlu klarifikasi · Harga / bukti kurang
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold">
                  {formatFuelJt(
                    clarifyOnly.reduce((a, r) => a + r.volumeL * r.pricePerL, 0)
                  )}
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalRejectedRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Total nilai tidak dicairkan ({formatFuelL(totalRejectedVol)})
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold">
                  {clarificationRecords.length} dari {totalAllCount}
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Daftar Pengajuan Ditolak &amp; Perlu Klarifikasi ({clarificationRecords.length}{" "}
                  Kapal)
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Alasan penolakan terperinci dan bukti yang gagal verifikasi per pengajuan
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">ID &amp; WAKTU</th>
                      <th className="py-2.5 px-3">KAPAL &amp; NAHKODA</th>
                      <th className="py-2.5 px-3">LOKASI &amp; VOL</th>
                      <th className="py-2.5 px-3">ALASAN PENOLAKAN / KLARIFIKASI</th>
                      <th className="py-2.5 px-3 text-right">BIAYA</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {clarificationRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-[12.5px] text-[#64748B]">
                          Tidak ada berkas yang ditolak atau perlu klarifikasi.
                        </td>
                      </tr>
                    ) : (
                      clarificationRecords.map((row) => {
                        const isSel = activeRejectedRecord?.id === row.id;
                        return (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedRejectedId(row.id)}
                            className={`cursor-pointer transition-colors ${
                              isSel
                                ? "bg-[#EFF6FF]/75 ring-1 ring-inset ring-[#3B82F6]"
                                : "hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-bold text-[#0F172A]">
                                {row.id}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {row.dateTime}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-semibold text-[#0F172A]">
                                {row.vesselName}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {row.skipperName}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-semibold text-[#0F172A]">
                                {row.station}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {formatFuelL(row.volumeL)} · {formatFuelRp(row.pricePerL)}/L
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-[12px] font-semibold text-[#0F172A]">
                                {row.rejectionReason ?? row.proofSummary}
                              </div>
                              <div className="text-[11px] text-[#64748B]">
                                {row.incidentRef
                                  ? `Terkait insiden ${row.incidentRef} · Menunggu berita acara darurat nahkoda`
                                  : "Melebihi batas toleransi maks. 2%"}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right text-[12px] font-bold text-[#0F172A] whitespace-nowrap">
                              {formatFuelJt(row.volumeL * row.pricePerL)}
                            </td>
                            <td className="py-3 px-3">
                              <FuelStatusBadge status={row.status} />
                            </td>
                            <td className="py-3 px-3 text-right">
                              <Link
                                href={`/isi-bbm/${encodeURIComponent(row.id)}`}
                                onClick={(e) => e.stopPropagation()}
                                className={`inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] text-[11.5px] font-semibold transition-colors ${
                                  isSel
                                    ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                    : "bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC]"
                                }`}
                              >
                                {row.status === "Ditolak" ? "Lihat Bukti" : "Tinjau"}
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rejected audit detail + right rail */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              {activeRejectedRecord && (
                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3.5">
                    <div>
                      <h3 className="text-[15.5px] font-bold text-[#0F172A]">
                        Bukti Reimburse yang Ditolak · {activeRejectedRecord.id} (
                        {activeRejectedRecord.vesselName})
                      </h3>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        Nahkoda {activeRejectedRecord.skipperName} ·{" "}
                        {activeRejectedRecord.station} ·{" "}
                        {activeRejectedRecord.rejectedBy ?? "Menunggu tindak lanjut"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <FuelStatusBadge status={activeRejectedRecord.status} />
                      <Link
                        href={`/isi-bbm/${encodeURIComponent(activeRejectedRecord.id)}`}
                        className="text-[12px] font-semibold text-[#1668E3] hover:underline whitespace-nowrap"
                      >
                        Detail Lengkap &rarr;
                      </Link>
                    </div>
                  </div>

                  <div className="rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 mb-4">
                    <div className="text-[12px] font-bold text-[#B91C1C] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                      Alasan Penolakan:{" "}
                      {activeRejectedRecord.rejectionReason ?? "Ketidaksesuaian bukti"}
                    </div>
                    <p className="text-[11.5px] text-[#7F1D1D] mt-1 leading-relaxed">
                      {activeRejectedRecord.rejectionDetail ??
                        "Silakan tinjau kembali bukti pengisian dan hubungi nahkoda."}
                    </p>
                  </div>

                  <FuelProofCards record={activeRejectedRecord} variant="rejected" />

                  <div className="mt-4">
                    <h4 className="text-[13px] font-bold text-[#0F172A] mb-2">
                      Rincian Selisih Audit Bukti
                    </h4>
                    <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] divide-y divide-[#E5EAF2] text-[12px]">
                      <div className="flex justify-between gap-4 px-3.5 py-2.5">
                        <span className="text-[#64748B]">Volume tertulis pada Nota SPBN</span>
                        <span className="font-bold text-[#0F172A]">
                          {activeRejectedRecord.volumeL.toLocaleString("id-ID", {
                            minimumFractionDigits: 1,
                          })}{" "}
                          Liter (
                          {formatFuelRp(
                            activeRejectedRecord.volumeL * activeRejectedRecord.pricePerL
                          )}
                          )
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 px-3.5 py-2.5">
                        <span className="text-[#64748B]">
                          Volume tertera pada Foto Flowmeter
                        </span>
                        <span className="font-bold text-[#0F172A]">
                          {(
                            activeRejectedRecord.flowmeterL ??
                            activeRejectedRecord.volumeL
                          ).toLocaleString("id-ID", {
                            minimumFractionDigits: 1,
                          })}{" "}
                          Liter (
                          {formatFuelRp(
                            (activeRejectedRecord.flowmeterL ??
                              activeRejectedRecord.volumeL) *
                              activeRejectedRecord.pricePerL
                          )}
                          )
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 px-3.5 py-2.5">
                        <span className="text-[#64748B]">Selisih Volume &amp; Nilai</span>
                        <span className="font-bold text-[#DC2626]">
                          {(
                            (activeRejectedRecord.flowmeterL ??
                              activeRejectedRecord.volumeL) -
                            activeRejectedRecord.volumeL
                          ).toLocaleString("id-ID", {
                            minimumFractionDigits: 1,
                          })}{" "}
                          Liter (
                          {formatFuelRp(
                            Math.abs(
                              (activeRejectedRecord.flowmeterL ??
                                activeRejectedRecord.volumeL) -
                                activeRejectedRecord.volumeL
                            ) * activeRejectedRecord.pricePerL
                          )}
                          )
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 px-3.5 py-2.5">
                        <span className="text-[#64748B]">Tindak Lanjut Disarankan</span>
                        <span className="font-bold text-[#1668E3]">
                          {activeRejectedRecord.recommendedAction ??
                            "Ajukan ulang dengan nota revisi + foto terbaru"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        resubmitFuelRecord(activeRejectedRecord.id);
                        triggerToast(
                          `${activeRejectedRecord.id} dikembalikan ke antrean Menunggu Verifikasi.`
                        );
                      }}
                      className="h-[38px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                    >
                      Minta Pengajuan Ulang
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast(
                          `Berita penolakan ${activeRejectedRecord.id} siap diunduh.`
                        )
                      }
                      className="h-[38px] px-4 rounded-[10px] bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC] text-[12.5px] font-semibold"
                    >
                      Unduh Berita Penolakan
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {openClarifyRecord && (
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                      Klarifikasi Terbuka · {openClarifyRecord.id}
                    </h3>
                    <p className="text-[11.5px] text-[#64748B] mb-3">
                      {openClarifyRecord.vesselName} · {openClarifyRecord.skipperName} ·{" "}
                      {openClarifyRecord.dateTime}
                    </p>
                    <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] p-3 text-[11.5px] space-y-2">
                      <div className="font-bold text-[#0F172A] pb-1 border-b border-[#E5EAF2]">
                        Ringkasan Kendala{" "}
                        {openClarifyRecord.incidentRef && (
                          <Link
                            href={`/sos-insiden/${encodeURIComponent(openClarifyRecord.incidentRef)}`}
                            className="text-[#1668E3] hover:underline"
                          >
                            (Insiden {openClarifyRecord.incidentRef})
                          </Link>
                        )}
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Lokasi Pengisian</span>
                        <span className="font-semibold text-[#0F172A]">
                          {openClarifyRecord.stationType}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Volume &amp; Harga</span>
                        <span className="font-semibold text-[#0F172A]">
                          {formatFuelL(openClarifyRecord.volumeL)} ×{" "}
                          {formatFuelRp(openClarifyRecord.pricePerL)}/L
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Bukti Terlampir</span>
                        <span className="font-semibold text-[#0F172A]">
                          {openClarifyRecord.proofSummary}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Status Klarifikasi</span>
                        <span className="font-semibold text-[#1668E3]">
                          Menunggu konfirmasi nahkoda
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          triggerToast(
                            `Pengingat klarifikasi dikirim ke ${openClarifyRecord.skipperName}.`
                          )
                        }
                        className="w-full h-[36px] rounded-[10px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12px] font-semibold"
                      >
                        Kirim Pengingat Klarifikasi ke Nahkoda
                      </button>
                      <Link
                        href={`/isi-bbm/${encodeURIComponent(openClarifyRecord.id)}`}
                        className="w-full h-[34px] rounded-[10px] bg-[#F8FAFC] border border-[#DCE5F2] hover:bg-[#EFF6FF] text-[#0F172A] text-[11.5px] font-semibold flex items-center justify-center"
                      >
                        Tinjau Detail {openClarifyRecord.id} &rarr;
                      </Link>
                    </div>
                  </div>
                )}

                <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Alasan Penolakan Terbanyak (2026)
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mb-3">
                    Acuan evaluasi kepatuhan pengajuan BBM
                  </p>
                  <div className="space-y-3">
                    {REJECTION_TOP_REASONS.map((it) => (
                      <div key={it.label}>
                        <div className="flex items-center justify-between text-[11.5px] mb-1">
                          <span className="font-semibold text-[#0F172A]">
                            {it.label}
                          </span>
                          <span className="font-bold text-[#0F172A]">
                            {it.count} kasus
                          </span>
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
                  <div className="mt-4 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11px] text-[#1E40AF]">
                    <strong>Ketentuan Pengajuan Ulang:</strong> Berkas ditolak dapat
                    diajukan ulang maks. 3 hari kerja.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: REIMBURSE ================= */}
        {activeTab === "reimburse" && (
          <div className="space-y-4 animate-tab-switch">
            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalApprovedRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Diterima ({totalApprovedCount} berkas)
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#F1F5F9] text-[#334155] text-[10.5px] font-bold">
                  {formatFuelL(totalApprovedVol)}
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalPaidRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Sudah cair ({paidCount} berkas)
                    </div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  {paidRatioPct}% cair
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalWaitingDisburseRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Diterima · belum diambil
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  {waitingDisburseRecords.length} kapal
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="m15 9-6 6M9 9l6 6" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {formatFuelJt(totalRejectedRp)}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Ditolak / klarifikasi ({clarificationRecords.length})
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  {rejectedOnly.length} tlk · {clarifyOnly.length} klr
                </span>
              </div>
            </div>

            {/* Recap table */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">
                  Rekap Reimburse BBM per Kapal ({recap.length} Kapal)
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Ringkasan pengajuan diterima, ditolak/klarifikasi, dana sudah cair, dan dana belum diambil
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {(
                  [
                    { key: "semua", label: `Semua Kapal (${recap.length})` },
                    { key: "belum", label: `Belum Diambil (${recap.filter((r) => r.pendingRp > 0).length})`, dot: true },
                    { key: "cair", label: `Sudah Cair (${recap.filter((r) => r.pendingRp === 0 && r.rejectedCount === 0 && r.paidRp > 0).length})` },
                    { key: "ditolak", label: `Ditolak / Klarifikasi (${recap.filter((r) => r.rejectedCount > 0).length})` },
                  ] as const
                ).map((pill) => {
                  const active = reimburseFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setReimburseFilter(pill.key)}
                      className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 ${
                        active
                          ? "bg-[#1668E3] text-white"
                          : "bg-white border border-[#DCE5F2] text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {"dot" in pill && pill.dot && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? "bg-white" : "bg-[#DC2626]"
                          }`}
                        />
                      )}
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">KAPAL &amp; NAHKODA</th>
                      <th className="py-2.5 px-3">REIMBURSE DITERIMA</th>
                      <th className="py-2.5 px-3">DITOLAK / KLARIFIKASI</th>
                      <th className="py-2.5 px-3 text-right">SUDAH CAIR</th>
                      <th className="py-2.5 px-3 text-right">BELUM DIAMBIL / PROSES</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredRecap.map((row, idx) => (
                      <tr
                        key={row.vesselName}
                        className={`transition-colors ${
                          idx === 0 && reimburseFilter === "semua"
                            ? "bg-[#EFF6FF]/65 ring-1 ring-inset ring-[#3B82F6]"
                            : "hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <td className="py-3 px-3">
                          <Link
                            href={`/data-kapal/${encodeURIComponent(findVesselIdByName(row.vesselName))}`}
                            className="text-[12px] font-bold text-[#0F172A] hover:text-[#1668E3]"
                          >
                            {row.vesselName}
                          </Link>
                          <div className="text-[11px] text-[#64748B]">
                            {row.skipperName}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-[#0F172A]">
                          {row.approvedCount === 0
                            ? "0 berkas · Rp 0"
                            : `${row.approvedCount} berkas · ${formatFuelJt(row.approvedRp)}`}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-[#475569]">
                          {row.rejectedCount === 0 ? (
                            <span className="text-[#94A3B8]">0 berkas · Rp 0</span>
                          ) : (
                            <span className="text-[#0F172A]">
                              {row.rejectedCount} berkas · {formatFuelJt(row.rejectedRp)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right text-[12px] font-bold text-[#0F172A]">
                          {row.paidRp === 0 ? "Rp 0" : formatFuelJt(row.paidRp)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div
                            className={`text-[12px] font-bold ${
                              row.pendingRp > 0 ? "text-[#1668E3]" : "text-[#94A3B8]"
                            }`}
                          >
                            {row.pendingRp === 0 ? "Rp 0" : formatFuelJt(row.pendingRp)}
                          </div>
                          <div className="text-[10.5px] text-[#94A3B8]">
                            {row.pendingSub}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                              row.statusTone === "amber" || row.statusTone === "red"
                                ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                                : row.statusTone === "blue"
                                ? "bg-white border-[#BFDBFE] text-[#1668E3]"
                                : "bg-[#EFF6FF] border-[#DBEAFE] text-[#1668E3]"
                            }`}
                          >
                            {(row.statusTone === "amber" || row.statusTone === "red") && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                            )}
                            {row.statusLabel}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {row.actionLabel === "Cairkan" && row.targetRecordId ? (
                            <button
                              type="button"
                              onClick={() => {
                                const rec = records.find((r) => r.id === row.targetRecordId);
                                if (rec) handleMarkDisbursed(rec);
                              }}
                              className="h-[30px] px-3.5 rounded-[8px] bg-[#1668E3] text-white hover:bg-[#1356BF] text-[11.5px] font-semibold transition-colors cursor-pointer"
                            >
                              {row.actionLabel}
                            </button>
                          ) : row.targetRecordId ? (
                            <Link
                              href={`/isi-bbm/${encodeURIComponent(row.targetRecordId)}`}
                              className="inline-flex items-center justify-center h-[30px] px-3.5 rounded-[8px] bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#1668E3] text-[11.5px] font-semibold transition-colors"
                            >
                              {row.actionLabel}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setTab(row.targetTab)}
                              className="h-[30px] px-3.5 rounded-[8px] bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC] text-[11.5px] font-semibold transition-colors cursor-pointer"
                            >
                              {row.actionLabel}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] px-4 py-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[12px]">
                <span className="font-bold text-[#0F172A]">
                  Total {recap.length} Kapal (Desember 2026)
                </span>
                <span className="font-bold text-[#1668E3]">
                  {totalApprovedCount} berkas · {formatFuelJt(totalApprovedRp)}
                </span>
                <span className="font-bold text-[#0F172A]">
                  {clarificationRecords.length} berkas · {formatFuelJt(totalRejectedRp)}
                </span>
                <span className="font-bold text-[#0F172A] sm:text-right">
                  {formatFuelJt(totalPaidRp)}
                </span>
                <span className="font-bold text-[#1668E3] sm:text-right">
                  {formatFuelJt(totalWaitingDisburseRp)}
                </span>
              </div>
            </div>

            {/* Bottom 2 columns: Pending disbursements + Process flow */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] gap-4 items-start">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  Pencairan Reimburse Diterima &amp; Belum Diambil (
                  {waitingDisburseRecords.length} Berkas)
                </h3>
                <p className="text-[12px] text-[#64748B] mb-3.5">
                  Dana telah disetujui namun belum diambil tunai atau masih dalam antrean transfer bank
                </p>

                <div className="space-y-3">
                  {waitingDisburseRecords.length === 0 ? (
                    <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-6 text-center text-[12.5px] text-[#64748B]">
                      Seluruh reimburse yang diterima sudah selesai dicairkan.
                    </div>
                  ) : (
                    waitingDisburseRecords.map((item) => {
                      const isCash = item.methodLabel.includes("Tunai");
                      return (
                        <div
                          key={item.id}
                          className={`rounded-[12px] border p-4 ${
                            isCash
                              ? "bg-[#F4F8FF] border-[#93C5FD]"
                              : "bg-white border-[#E5EAF2]"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                            <div>
                              <div className="text-[13px] font-bold text-[#0F172A]">
                                {item.id} · {item.vesselName} ({item.skipperName})
                              </div>
                              <div className="text-[11.5px] text-[#64748B] mt-0.5">
                                {formatFuelL(item.volumeL)} × {formatFuelRp(item.pricePerL)}/L ·{" "}
                                {item.methodLabel}
                              </div>
                            </div>
                            <span className="text-[13.5px] font-bold text-[#1668E3]">
                              {formatFuelRp(item.volumeL * item.pricePerL)}
                            </span>
                          </div>

                          <FuelReimburseStepper
                            compact
                            stage={3}
                            labels={[
                              "Verifikasi",
                              "Disetujui",
                              isCash ? "Siap Diambil" : "Antre Transfer",
                              "Diterima",
                            ]}
                          />

                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleMarkDisbursed(item)}
                                className={`h-[34px] px-4 rounded-[9px] text-[12px] font-semibold ${
                                  isCash
                                    ? "bg-[#1668E3] text-white hover:bg-[#1356BF]"
                                    : "bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF]"
                                }`}
                              >
                                {isCash
                                  ? "Konfirmasi Pengambilan Tunai"
                                  : "Tandai Sudah Ditransfer"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  triggerToast(
                                    `${isCash ? "Kuitansi" : "Slip"} ${item.id} siap dicetak.`
                                  )
                                }
                                className="h-[34px] px-4 rounded-[9px] bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#F8FAFC] text-[12px] font-semibold"
                              >
                                {isCash ? "Cetak Kuitansi" : "Unduh Slip"}
                              </button>
                              <Link
                                href={`/isi-bbm/${encodeURIComponent(item.id)}`}
                                className="h-[34px] px-3.5 rounded-[9px] bg-[#F8FAFC] border border-[#DCE5F2] text-[#1668E3] hover:bg-[#EFF6FF] text-[12px] font-semibold inline-flex items-center transition-colors"
                              >
                                Detail &rarr;
                              </Link>
                            </div>
                            <span className="text-[11px] text-[#64748B]">
                              {item.batchCode
                                ? `Batch: ${item.batchCode}`
                                : "Batas ambil: 23 Des 2026"}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Alur Proses Reimburse ({totalAllCount} Berkas)
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] mb-3">
                    Sebaran status seluruh pengajuan BBM Desember 2026
                  </p>
                  <div className="space-y-3">
                    {[
                      {
                        label: "1. Menunggu Verifikasi",
                        meta: `${pendingRecords.length} berkas · ${formatFuelJt(totalPendingRp)}`,
                        pct: (pendingRecords.length / Math.max(1, totalAllCount)) * 100,
                        dark: false,
                      },
                      {
                        label: "2. Diterima · Belum Diambil/Proses",
                        meta: `${waitingDisburseRecords.length} berkas · ${formatFuelJt(totalWaitingDisburseRp)}`,
                        pct:
                          (waitingDisburseRecords.length / Math.max(1, totalAllCount)) *
                          100,
                        dark: false,
                      },
                      {
                        label: "3. Sudah Cair (Selesai)",
                        meta: `${paidCount} berkas · ${formatFuelJt(totalPaidRp)}`,
                        pct: (paidCount / Math.max(1, totalAllCount)) * 100,
                        dark: false,
                      },
                      {
                        label: "4. Ditolak / Klarifikasi",
                        meta: `${clarificationRecords.length} berkas · ${formatFuelJt(totalRejectedRp)}`,
                        pct:
                          (clarificationRecords.length / Math.max(1, totalAllCount)) *
                          100,
                        dark: true,
                      },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex items-center justify-between text-[11.5px] mb-1">
                          <span className="font-semibold text-[#0F172A]">
                            {row.label}
                          </span>
                          <span className="font-bold text-[#1668E3]">{row.meta}</span>
                        </div>
                        <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.dark ? "bg-[#0B2D6B]" : "bg-[#1668E3]"
                            }`}
                            style={{ width: `${Math.max(4, row.pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] p-3 text-[11.5px]">
                  <div className="font-bold text-[#1E40AF]">
                    Rata-rata Waktu Pencairan: 1,4 Hari Kerja
                  </div>
                  <div className="text-[#475569] mt-0.5">
                    Transfer bank Senin &amp; Kamis · Tunai di kasir maks. 7 hari.
                  </div>
                </div>

                <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E5EAF2] p-3 text-[11.5px]">
                  <div className="font-bold text-[#0F172A]">
                    Rekonsiliasi Total Pengajuan ({totalAllCount} Berkas)
                  </div>
                  <div className="text-[#64748B] mt-0.5">
                    {formatFuelL(totalAllVol)} · {formatFuelJt(totalApprovedRp)} diterima ·{" "}
                    {formatFuelJt(totalPendingRp)} tinjau · {formatFuelJt(totalRejectedRp)}{" "}
                    tolak
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Catat BBM Manual */}
      {showManualModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4 animate-modal-in"
          onClick={() => setShowManualModal(false)}
        >
          <div
            className="w-full max-w-[500px] rounded-[16px] bg-white border border-[#E5EAF2] shadow-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div>
                <h2 className="text-[16px] font-bold text-[#0F172A]">
                  Catat Pengisian BBM Manual
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Tambahkan catatan pengisian solar di luar sinkronisasi aplikasi kru.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] text-[20px] leading-none"
                aria-label="Tutup modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Nama Kapal
                  </label>
                  <select
                    value={manualVessel}
                    onChange={(e) => setManualVessel(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  >
                    {VESSEL_NAME_CHOICES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Nama Nahkoda
                  </label>
                  <input
                    type="text"
                    value={manualSkipper}
                    onChange={(e) => setManualSkipper(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Lokasi SPBN / Pengisian
                  </label>
                  <select
                    value={manualStation}
                    onChange={(e) => setManualStation(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  >
                    {SPBN_STATIONS.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                    <option value="Di laut (nelayan)">Di laut (nelayan)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Alasan Pengisian
                  </label>
                  <select
                    value={manualReason}
                    onChange={(e) =>
                      setManualReason(e.target.value as FuelReasonCategory)
                    }
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  >
                    <option value="Persiapan pelayaran">Persiapan pelayaran</option>
                    <option value="Kembali dari pelayaran">Kembali dari pelayaran</option>
                    <option value="Pelabuhan luar">Pelabuhan luar</option>
                    <option value="Darurat / di laut">Darurat / di laut</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Volume (Liter)
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={manualVolume}
                    onChange={(e) => setManualVolume(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Harga per Liter (Rp)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Keterangan Tambahan
                  </label>
                  <input
                    type="text"
                    value={manualReasonSub}
                    onChange={(e) => setManualReasonSub(e.target.value)}
                    placeholder="Mis. Isi ulang darurat"
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Rekening Tujuan
                  </label>
                  <input
                    type="text"
                    value={manualAccount}
                    onChange={(e) => setManualAccount(e.target.value)}
                    className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div
                className={`rounded-[10px] border px-3.5 py-2.5 text-[12px] flex items-center justify-between ${
                  manualOverLimit
                    ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                    : "bg-[#EFF6FF] border-[#DBEAFE] text-[#1E40AF]"
                }`}
              >
                <span>
                  {manualOverLimit
                    ? "Harga di atas batas Rp 12.000/L (perlu persetujuan)"
                    : "Estimasi total pengajuan reimburse"}
                </span>
                <span className="font-bold">{formatFuelRp(manualTotalPreview)}</span>
              </div>

              <div className="rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-2 text-[11.5px] text-[#1E40AF]">
                Pengajuan manual langsung tercatat ke database MySQL dan log aktivitas admin.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="h-[36px] px-4 rounded-[10px] bg-white border border-[#DCE5F2] text-[#0F172A] text-[12.5px] font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                >
                  Simpan Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <FuelToast message={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}

export default function IsiBbmPage() {
  return (
    <Suspense
      fallback={
        <AdminShell title="Isi BBM" activeHref="/isi-bbm">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[13px] text-[#64748B]">
            Memuat data Isi BBM...
          </div>
        </AdminShell>
      }
    >
      <IsiBbmContent />
    </Suspense>
  );
}
