"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  CAPITAL_CATEGORIES,
  CAPITAL_PERIOD_OPTIONS,
  CAPITAL_PIE_SLICES,
  COMPANY_NEEDS_ROWS,
  DUE_BILLS_ROWS,
  INITIAL_FUEL_CAP_DETAILS,
  INITIAL_LEASE_DETAILS,
  INITIAL_MAINTENANCE_DETAILS,
  INITIAL_SALARY_DETAILS,
  INITIAL_TAX_DETAILS,
  INITIAL_VOYAGE_COST_DETAILS,
  OVERVIEW_FUEL_BARS,
  OVERVIEW_MAINTENANCE_ROWS,
  OVERVIEW_OTHER_ROWS,
  OVERVIEW_SALARY_ROLES,
  OVERVIEW_TAX_FIXED_ROWS,
  OVERVIEW_VESSEL_LEASES,
  OVERVIEW_VOYAGE_COST_ROWS,
  addCapitalExpense,
  downloadCapCsv,
  formatCapJt,
  formatCapRp,
  getCapitalServerSnapshot,
  getCapitalSnapshot,
  subscribeCapitalStore,
  type CapitalPeriodKey,
  type CapitalTabKey,
} from "@/components/capital-data";
import { CapitalPieChart } from "@/components/capital-pie-chart";

function parseTab(raw: string | null): CapitalTabKey {
  if (
    raw === "kapal" ||
    raw === "gaji" ||
    raw === "bbm" ||
    raw === "perawatan" ||
    raw === "pelayaran" ||
    raw === "pajak"
  ) {
    return raw;
  }
  return "ringkasan";
}

function PillBadge({
  label,
  tone,
}: {
  label: string;
  tone: "blue" | "green" | "amber" | "slate";
}) {
  const cls =
    tone === "green"
      ? "bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]"
      : tone === "amber"
      ? "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]"
      : tone === "blue"
      ? "bg-[#EFF6FF] text-[#1668E3] border-[#BFDBFE]"
      : "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}

function KpiCard({
  value,
  label,
  badge,
  badgeTone = "blue",
}: {
  value: string;
  label: string;
  badge: string;
  badgeTone?: "blue" | "green" | "amber" | "slate";
}) {
  return (
    <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-3">
      <div>
        <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
          {value}
        </div>
        <div className="text-[11.5px] text-[#64748B] mt-0.5">{label}</div>
      </div>
      <PillBadge label={badge} tone={badgeTone} />
    </div>
  );
}

function ModalOperasionalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = parseTab(searchParams.get("tab"));

  const { customExpenses } = useSyncExternalStore(
    subscribeCapitalStore,
    getCapitalSnapshot,
    getCapitalServerSnapshot
  );

  const [period, setPeriod] = useState<CapitalPeriodKey>("des-2026");
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expCategory, setExpCategory] = useState<CapitalTabKey>("pelayaran");
  const [expTitle, setExpTitle] = useState("");
  const [expNote, setExpNote] = useState("");
  const [expAmount, setExpAmount] = useState("2500000");
  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const setTab = (tab: CapitalTabKey) => {
    router.push(
      tab === "ringkasan"
        ? "/modal-operasional"
        : `/modal-operasional?tab=${tab}`,
      { scroll: false }
    );
  };

  const openAddModal = (defaultCat?: CapitalTabKey) => {
    setExpCategory(defaultCat && defaultCat !== "ringkasan" ? defaultCat : "pelayaran");
    setShowExpenseModal(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.max(1000, Number(expAmount) || 0);
    const id = addCapitalExpense({
      category: expCategory,
      title: expTitle.trim() || "Pengeluaran Operasional",
      note: expNote.trim(),
      amountRp: amount,
    });
    setShowExpenseModal(false);
    setExpTitle("");
    setExpNote("");
    triggerToast(`Pengeluaran ${id} (${formatCapRp(amount)}) berhasil dicatat.`);
  };

  const customTotalRp = useMemo(
    () => customExpenses.reduce((sum, e) => sum + e.amountRp, 0),
    [customExpenses]
  );

  const handleExportCsv = () => {
    if (activeTab === "kapal") {
      downloadCapCsv(
        "modal-sewa-beli-kapal.csv",
        ["Kode", "Kapal", "Status", "Pihak", "Biaya/Bulan", "Masa/Akhir"],
        INITIAL_LEASE_DETAILS.map((r) => [r.code, r.name, r.status, r.party, r.monthlyRp, r.endPeriod])
      );
    } else if (activeTab === "gaji") {
      downloadCapCsv(
        "modal-gaji-karyawan.csv",
        ["Divisi", "Jumlah", "Status", "Area", "Rata-rata", "Total Gaji"],
        INITIAL_SALARY_DETAILS.map((r) => [r.division, r.countLabel, r.status, r.area, r.avgRp, r.totalRp])
      );
    } else if (activeTab === "bbm") {
      downloadCapCsv(
        "modal-bbm.csv",
        ["Kode", "Kapal", "Status", "SPBN", "Volume (L)", "Total Biaya"],
        INITIAL_FUEL_CAP_DETAILS.map((r) => [r.code, r.name, r.status, r.station, r.volumeL, r.totalRp])
      );
    } else if (activeTab === "perawatan") {
      downloadCapCsv(
        "modal-perawatan.csv",
        ["Item", "Kategori", "Unit", "Biaya", "Jadwal"],
        INITIAL_MAINTENANCE_DETAILS.map((r) => [r.item, r.category, r.unit, r.costRp, r.schedule])
      );
    } else if (activeTab === "pelayaran") {
      downloadCapCsv(
        "modal-biaya-pelayaran.csv",
        ["Trip", "Rute", "Status", "Kapal/Zona", "Biaya", "Tanggal"],
        INITIAL_VOYAGE_COST_DETAILS.map((r) => [r.code, r.route, r.status, r.vesselZone, r.costRp, r.date])
      );
    } else if (activeTab === "pajak") {
      downloadCapCsv(
        "modal-pajak-lainnya.csv",
        ["Jenis Pajak", "Status", "Dasar", "Nominal", "Jatuh Tempo"],
        INITIAL_TAX_DETAILS.map((r) => [r.name, r.status, r.basis, r.amountRp, r.dueDate])
      );
    } else {
      downloadCapCsv(
        "modal-operasional-ringkasan.csv",
        ["No", "Kategori", "Realisasi (Jt)", "Anggaran (Jt)", "Persen (%)"],
        CAPITAL_CATEGORIES.map((c) => [c.num, c.label, c.amountJt, c.budgetJt, c.pct])
      );
    }
    triggerToast(`Berkas CSV tab ${activeTab} berhasil diunduh.`);
  };

  const tabs: { key: CapitalTabKey; label: string }[] = [
    { key: "ringkasan", label: "Ringkasan" },
    { key: "kapal", label: "Sewa / Beli Kapal" },
    { key: "gaji", label: "Gaji Karyawan" },
    { key: "bbm", label: "BBM" },
    { key: "perawatan", label: "Perawatan" },
    { key: "pelayaran", label: "Biaya Pelayaran" },
    { key: "pajak", label: "Pajak & Lainnya" },
  ];

  const tabCustomExpenses = customExpenses.filter((e) => e.category === activeTab);

  return (
    <AdminShell title="Modal Operasional" activeHref="/modal-operasional">
      <div className="space-y-4">
        {/* Top segmented 7 tabs */}
        <div className="rounded-[12px] bg-white border border-[#E5EAF2] p-1 overflow-x-auto">
          <div className="flex sm:grid sm:grid-cols-7 gap-1 min-w-[660px] sm:min-w-0">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTab(tab.key)}
                  className={`h-[34px] px-2.5 rounded-[8px] text-[12px] font-semibold transition-all whitespace-nowrap ${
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
        </div>

        {/* ================= TAB 1: RINGKASAN ================= */}
        {activeTab === "ringkasan" && (
          <div className="space-y-4 animate-tab-switch">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div>
                <h1 className="text-[20px] font-bold tracking-[-0.02em] text-[#0F172A]">
                  Modal Operasional
                </h1>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Seluruh biaya penggerak usaha: kapal, gaji, BBM, kebutuhan perusahaan, perawatan, biaya pelayaran, pajak tetap, dan lainnya.
                </p>
              </div>
              <div className="text-[11px] font-medium text-[#94A3B8] hidden lg:block">
                Data contoh prototipe
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => openAddModal("pelayaran")}
                className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
              >
                Catat Pengeluaran
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold"
              >
                Ekspor Excel
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-[36px] px-3.5 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold"
              >
                Ekspor PDF
              </button>
              <div className="inline-flex items-center rounded-[10px] bg-white border border-[#DCE5F2] p-0.5 h-[36px]">
                {CAPITAL_PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPeriod(opt.key)}
                    className={`h-[30px] px-2.5 rounded-[8px] text-[12px] font-semibold whitespace-nowrap ${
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

            {/* 4 KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 stagger-grid">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      {customTotalRp > 0
                        ? `Rp ${((1130400000 + customTotalRp) / 1_000_000_000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M`
                        : "Rp 1,13 M"}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Total modal Desember</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10.5px] font-bold text-[#1668E3]">97% anggaran</div>
                  <div className="text-[10px] text-[#94A3B8]">Rp 1,16 M</div>
                </div>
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
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      Rp 47,1 jt
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Modal per pelayaran</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  24 pelayaran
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
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      Rp 642 jt
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Saldo kas operasional</div>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold whitespace-nowrap">
                  ±17 hari kas
                </span>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[11px] bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#0F172A] leading-tight">
                      6 tagihan
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">Jatuh tempo 7 hari</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[10.5px] font-bold whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  Rp 166 jt
                </span>
              </div>
            </div>

            {/* Rincian per Kategori + Komposisi Modal Pie */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.68fr)_minmax(310px,1fr)] gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-[15.5px] font-bold text-[#0F172A]">
                      Rincian per Kategori
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      Realisasi Desember 2026 vs anggaran (Rp 1.160 jt)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                    BBM melebihi anggaran 9%
                  </span>
                </div>

                <div className="space-y-3">
                  {CAPITAL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.num}
                      type="button"
                      onClick={() => setTab(cat.targetTab)}
                      className="w-full text-left flex items-center gap-3 group"
                    >
                      <span
                        className={`w-6 h-6 rounded-[6px] text-[11px] font-bold flex items-center justify-center shrink-0 text-white ${
                          cat.num === 2 || cat.num === 5 || cat.num === 7
                            ? "bg-[#0B2D6B]"
                            : cat.num === 4 || cat.num === 8
                            ? "bg-[#60A5FA]"
                            : "bg-[#1668E3]"
                        }`}
                      >
                        {cat.num}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-[#0F172A] group-hover:text-[#1668E3] truncate">
                            {cat.label}
                          </span>
                          <span className="text-[12.5px] font-bold text-[#0F172A] shrink-0">
                            Rp {cat.amountJt.toLocaleString("id-ID", { minimumFractionDigits: 1 })} jt
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#94A3B8] mb-1 truncate">
                          {cat.sub}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                cat.overBudget ? "bg-[#0B2D6B]" : "bg-[#1668E3]"
                              }`}
                              style={{ width: `${Math.min(100, cat.pct)}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10.5px] font-bold w-[46px] text-right shrink-0 inline-flex items-center justify-end gap-1 ${
                              cat.overBudget ? "text-[#DC2626]" : "text-[#64748B]"
                            }`}
                          >
                            {cat.overBudget && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                            )}
                            {cat.pct.toLocaleString("id-ID")}%
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#0F172A]">
                    Komposisi Modal
                  </h2>
                  <p className="text-[12px] text-[#64748B] mb-4">
                    Persentase terhadap total Rp 1.130,4 jt
                  </p>
                  <CapitalPieChart slices={CAPITAL_PIE_SLICES} />
                </div>
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] text-[11px] text-[#64748B] text-center">
                  Total anggaran Rp 1,16 M · sisa 2,6% (Rp 29,6 jt)
                </div>
              </div>
            </div>

            {/* 1. Sewa / Beli Kapal */}
            <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">
                    1. Sewa / Beli Kapal
                  </h2>
                  <p className="text-[12px] text-[#64748B]">
                    Status kepemilikan, biaya bulanan, dan jatuh tempo per kapal
                  </p>
                </div>
                <Link
                  href="/data-kapal/tambah"
                  className="inline-flex items-center h-[34px] px-3.5 rounded-[9px] bg-white border border-[#1668E3] text-[#1668E3] hover:bg-[#EFF6FF] text-[12px] font-semibold"
                >
                  + Tambah Kapal
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2.5 px-3">KAPAL</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3">PEMILIK / PEMBERI DANA</th>
                      <th className="py-2.5 px-3">SKEMA</th>
                      <th className="py-2.5 px-3 text-right">BIAYA / BULAN</th>
                      <th className="py-2.5 px-3">JATUH TEMPO</th>
                      <th className="py-2.5 px-3 text-right">SISA TENOR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {OVERVIEW_VESSEL_LEASES.map((row) => (
                      <tr key={row.scheduleId} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#0F172A]">{row.vesselName}</div>
                          <div className="text-[10.5px] text-[#94A3B8]">{row.scheduleId}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <PillBadge
                            label={row.status}
                            tone={row.status === "Sewa" ? "slate" : "blue"}
                          />
                        </td>
                        <td className="py-2.5 px-3 text-[#334155]">{row.owner}</td>
                        <td className="py-2.5 px-3 text-[#64748B]">{row.scheme}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#0F172A]">
                          {formatCapJt(row.monthlyRp).replace(",0 ", " ")}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-[#0F172A]">{row.dueDate}</td>
                        <td className="py-2.5 px-3 text-right text-[#64748B]">{row.remaining}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#F8FAFC] font-bold">
                      <td className="py-2.5 px-3 text-[#0F172A]" colSpan={4}>
                        Total sewa dan cicilan (8 kapal)
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#1668E3]">Rp 240 jt</td>
                      <td className="py-2.5 px-3 text-right text-[#64748B] font-normal" colSpan={2}>
                        Cicilan Rp 90 jt · Sewa Rp 150 jt
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Gaji Karyawan + 3. BBM */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      2. Gaji Karyawan yang Bertugas
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      72 personel · pembayaran dijadwalkan 25 Des 2026
                    </p>
                  </div>
                  <PillBadge label="Terjadwal" tone="blue" />
                </div>
                <table className="w-full text-left border-collapse text-[12px] flex-1">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-2 pr-2">JABATAN</th>
                      <th className="py-2 px-2 text-right">JUMLAH</th>
                      <th className="py-2 px-2 text-right">GAJI / ORANG</th>
                      <th className="py-2 pl-2 text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {OVERVIEW_SALARY_ROLES.map((r) => (
                      <tr key={r.role}>
                        <td className="py-2.5 pr-2">
                          <div className="font-bold text-[#0F172A]">{r.role}</div>
                          <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-[#0F172A]">{r.count}</td>
                        <td className="py-2.5 px-2 text-right text-[#64748B]">{r.perPerson}</td>
                        <td className="py-2.5 pl-2 text-right font-bold text-[#0F172A]">{r.total}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#F8FAFC] font-bold">
                      <td className="py-2.5 px-2 text-[#0F172A]">Total gaji bulan ini</td>
                      <td className="py-2.5 px-2 text-right text-[#0F172A]">72</td>
                      <td />
                      <td className="py-2.5 px-2 text-right text-[#1668E3]">Rp 312 jt</td>
                    </tr>
                  </tbody>
                </table>
                <div className="mt-3 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11px] font-semibold text-[#1E40AF]">
                  Belum termasuk bagi hasil tangkapan &amp; BPJS Ketenagakerjaan (dibayar akhir bulan).
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0F172A]">
                      3. Bahan Bakar Minyak (BBM)
                    </h2>
                    <p className="text-[12px] text-[#64748B]">
                      18.200 L · Rp 12.000/L · 2,81 L per mil laut
                    </p>
                  </div>
                  <Link href="/isi-bbm" className="text-[11.5px] font-semibold text-[#1668E3] hover:underline whitespace-nowrap">
                    Buka Isi BBM
                  </Link>
                </div>
                <div className="space-y-3 flex-1">
                  {OVERVIEW_FUEL_BARS.map((b) => (
                    <div key={b.label}>
                      <div className="flex items-center justify-between text-[12px] mb-1">
                        <span className="font-bold text-[#0F172A]">{b.label}</span>
                        <span className="font-bold text-[#0F172A]">{b.value}</span>
                      </div>
                      <div className="h-[6px] rounded-full bg-[#E5EAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1668E3]"
                          style={{ width: `${b.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-[9px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11px] font-semibold text-[#B91C1C]">
                  Total Rp 218,4 jt melewati anggaran Rp 200 jt (+9,2%); Zona C menyerap BBM tertinggi.
                </div>
              </div>
            </div>

            {/* 4, 5, 6 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">4. Kebutuhan Perusahaan</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">Operasional kantor &amp; penunjang · Rp 58 jt</p>
                <div className="space-y-2.5 text-[12px]">
                  {COMPANY_NEEDS_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 flex flex-col">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">5. Biaya Perawatan Kapal</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">Servis dan keselamatan · Rp 96 jt</p>
                <div className="space-y-2.5 text-[12px] flex-1">
                  {OVERVIEW_MAINTENANCE_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-[9px] bg-[#EFF6FF] border border-[#DBEAFE] px-3 py-2 text-[11px] font-semibold text-[#1E40AF]">
                  2 kapal dijadwalkan servis dalam 30 hari ke depan.
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">6. Biaya Pelayaran</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">Habis pakai per pelayaran · Rp 124 jt</p>
                <div className="space-y-2.5 text-[12px]">
                  {OVERVIEW_VOYAGE_COST_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 7, 8, Tagihan Jatuh Tempo */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">7. Pajak Bangunan Tetap</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">PBB &amp; retribusi aset tetap · Rp 28 jt</p>
                <div className="space-y-2.5 text-[12px]">
                  {OVERVIEW_TAX_FIXED_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">8. Lain-lain</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">Pelengkap modal operasional · Rp 54 jt</p>
                <div className="space-y-2.5 text-[12px]">
                  {OVERVIEW_OTHER_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.sub}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">Tagihan Jatuh Tempo</h3>
                <p className="text-[11.5px] text-[#64748B] mb-3">7 hari ke depan (22-26 Des) · Rp 166 jt</p>
                <div className="space-y-2.5 text-[12px]">
                  {DUE_BILLS_ROWS.map((r) => (
                    <div key={r.label} className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{r.label}</div>
                        <div className="text-[10.5px] text-[#94A3B8]">{r.date}</div>
                      </div>
                      <span className="font-bold text-[#0F172A] shrink-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {customExpenses.length > 0 && (
              <div className="rounded-[14px] bg-white border border-[#BFDBFE] p-4 sm:p-5">
                <h3 className="text-[14px] font-bold text-[#0F172A] mb-2">
                  Catatan Pengeluaran Baru Sesi Ini ({customExpenses.length})
                </h3>
                <div className="divide-y divide-[#F1F5F9] text-[12px]">
                  {customExpenses.map((e) => (
                    <div key={e.id} className="py-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-[#1668E3] mr-2">{e.id}</span>
                        <span className="font-semibold text-[#0F172A]">{e.title}</span>
                        <span className="text-[#64748B] ml-2">({e.note})</span>
                      </div>
                      <span className="font-bold text-[#0F172A]">{formatCapRp(e.amountRp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= SUB-TABS 2-7 ================= */}
        {activeTab !== "ringkasan" && (
          <div className="space-y-4 animate-tab-switch">
            {/* Shared Sub-tab Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-[20px] font-bold tracking-[-0.02em] text-[#0F172A]">
                  {activeTab === "kapal" && "Sewa / Beli Kapal · Seluruh Armada"}
                  {activeTab === "gaji" && "Gaji Karyawan · Kontrak & Permanen"}
                  {activeTab === "bbm" && "Bahan Bakar Minyak (BBM) · Modal Operasional"}
                  {activeTab === "perawatan" && "Perawatan · Kapal, Bangunan & Perbaikan Lain"}
                  {activeTab === "pelayaran" && "Biaya Pelayaran Keseluruhan · Operasional Laut"}
                  {activeTab === "pajak" && "Perhitungan Pajak & Biaya Lainnya"}
                </h1>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  {activeTab === "kapal" &&
                    "Daftar lengkap kapal yang berstatus sewa kontrak maupun pembelian aset tetap milik perusahaan."}
                  {activeTab === "gaji" &&
                    "Rekapitulasi penggajian karyawan kontrak dan permanen di seluruh divisi pelayaran, operasional, dan darat."}
                  {activeTab === "bbm" &&
                    "Pemantauan konsumsi solar, pengisian di SPBN pelabuhan henti, serta alokasi biaya BBM tiap kapal."}
                  {activeTab === "perawatan" &&
                    "Rincian biaya perawatan rutin kapal, pemeliharaan bangunan/gudang, serta perbaikan fasilitas pendukung lainnya."}
                  {activeTab === "pelayaran" &&
                    "Akumulasi seluruh biaya pelayaran mulai dari izin berlayar, tambat labuh, perbekalan kru, hingga logistik rute."}
                  {activeTab === "pajak" &&
                    "Ringkasan kewajiban pajak operasional, pajak bangunan/aset, retribusi, serta pos pengeluaran lainnya."}
                </p>
              </div>
              <div className="flex items-center gap-2 print:hidden shrink-0">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="h-[36px] px-4 rounded-[10px] bg-white border border-[#DCE5F2] hover:bg-[#F8FAFC] text-[#0F172A] text-[12.5px] font-semibold"
                >
                  Ekspor
                </button>
                <button
                  type="button"
                  onClick={() => openAddModal(activeTab)}
                  className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                >
                  + Tambah
                </button>
              </div>
            </div>

            {/* Tab 2: Sewa / Beli Kapal */}
            {activeTab === "kapal" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="12 Kapal" label="Total armada aktif" badge="Armada" badgeTone="blue" />
                  <KpiCard value="7 Sewa" label="Kontrak sewa berjalan" badge="Sewa" badgeTone="amber" />
                  <KpiCard value="5 Beli" label="Kepemilikan penuh" badge="Aset" badgeTone="green" />
                  <KpiCard value="Rp 340 jt" label="Beban sewa & cicilan/bln" badge="Bulanan" badgeTone="blue" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">Data Rinci · Sewa / Beli Kapal</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">KAPAL</th>
                            <th className="py-2.5 px-3">STATUS</th>
                            <th className="py-2.5 px-3">PIHAK / ASAL</th>
                            <th className="py-2.5 px-3">BIAYA / BULAN</th>
                            <th className="py-2.5 px-3 text-right">MASA / AKHIR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_LEASE_DETAILS.map((r) => (
                            <tr key={r.code} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.code} · {r.name}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.spec}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge label={r.status} tone={r.status === "Sewa Aktif" ? "amber" : "green"} />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.party}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{formatCapRp(r.monthlyRp)}</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{r.endPeriod}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Komposisi Armada</h3>
                    {[
                      { title: "Armada Sewa Kontrak", sub: "7 kapal aktif beroperasi", pct: "58,3%", bar: 58.3, color: "#D97706", textCls: "text-[#D97706]" },
                      { title: "Armada Beli / Kepemilikan", sub: "5 kapal milik perusahaan", pct: "41,7%", bar: 41.7, color: "#16A34A", textCls: "text-[#16A34A]" },
                      { title: "Kontrak Jatuh Tempo < 6 Bln", sub: "2 kapal perlu perpanjangan", pct: "2 unit", bar: 24, color: "#1668E3", textCls: "text-[#1668E3]" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className={`font-bold ${c.textCls}`}>{c.pct}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 3: Gaji Karyawan */}
            {activeTab === "gaji" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="148 Orang" label="Total karyawan aktif" badge="SDM" badgeTone="blue" />
                  <KpiCard value="86 Tetap" label="Karyawan permanen" badge="Permanen" badgeTone="green" />
                  <KpiCard value="62 Kontrak" label="Karyawan kontrak / ABK" badge="Kontrak" badgeTone="amber" />
                  <KpiCard value="Rp 278,5 jt" label="Total penggajian bulan ini" badge="Payroll" badgeTone="blue" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">Data Rinci · Gaji Karyawan</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">DIVISI</th>
                            <th className="py-2.5 px-3">STATUS</th>
                            <th className="py-2.5 px-3">UNIT / AREA</th>
                            <th className="py-2.5 px-3">RATA-RATA</th>
                            <th className="py-2.5 px-3 text-right">TOTAL GAJI</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_SALARY_DETAILS.map((r) => (
                            <tr key={r.division} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.division}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.countLabel}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge
                                  label={r.status}
                                  tone={r.status === "Permanen" ? "green" : r.status === "Kontrak Pelayaran" ? "amber" : "blue"}
                                />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.area}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{formatCapRp(r.avgRp)}</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{formatCapRp(r.totalRp)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Ringkasan Status Kerja</h3>
                    {[
                      { title: "Karyawan Permanen", sub: "86 pegawai tetap (semua divisi)", val: "Rp 164,0 jt", bar: 62, color: "#16A34A", textCls: "text-[#16A34A]" },
                      { title: "Karyawan Kontrak", sub: "62 pegawai kontrak & ABK", val: "Rp 114,5 jt", bar: 43, color: "#D97706", textCls: "text-[#D97706]" },
                      { title: "Tunjangan & Lembur", sub: "Insentif operasional & laut", val: "Rp 28,4 jt", bar: 22, color: "#1668E3", textCls: "text-[#1668E3]" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className={`font-bold ${c.textCls}`}>{c.val}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 4: BBM */}
            {activeTab === "bbm" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="19.450 L" label="Total volume BBM bulan ini" badge="Solar" badgeTone="blue" />
                  <KpiCard value="Rp 233,4 jt" label="Total pengeluaran BBM" badge="Biaya" badgeTone="amber" />
                  <KpiCard value="Rp 12.000" label="Tarif rata-rata per liter" badge="Tarif" badgeTone="blue" />
                  <KpiCard value="4 Klaim" label="Menunggu verifikasi nota" badge="Antrean" badgeTone="amber" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-[15px] font-bold text-[#0F172A]">Data Rinci · BBM</h2>
                      <Link href="/isi-bbm" className="text-[12px] font-semibold text-[#1668E3] hover:underline">
                        Buka Modul Isi BBM &rarr;
                      </Link>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">KAPAL</th>
                            <th className="py-2.5 px-3">STATUS</th>
                            <th className="py-2.5 px-3">PELABUHAN / SPBN</th>
                            <th className="py-2.5 px-3">VOLUME</th>
                            <th className="py-2.5 px-3 text-right">TOTAL BIAYA</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_FUEL_CAP_DETAILS.map((r) => (
                            <tr key={r.code} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.code} · {r.name}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.spec}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge
                                  label={r.status}
                                  tone={r.status === "Terverifikasi" ? "green" : r.status === "Cek Nota" ? "amber" : "blue"}
                                />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.station}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{r.volumeL.toLocaleString("id-ID")} L</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{formatCapRp(r.totalRp)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Distribusi BBM per SPBN</h3>
                    {[
                      { title: "SPBN PPS Cilacap", sub: "6.500 L (2 kapal)", val: "Rp 78,0 jt", bar: 76, color: "#1668E3" },
                      { title: "SPBN Pelabuhan Ratu", sub: "4.100 L (1 kapal)", val: "Rp 49,2 jt", bar: 48, color: "#0284C7" },
                      { title: "SPBN Pangandaran", sub: "3.900 L (1 kapal)", val: "Rp 46,8 jt", bar: 44, color: "#16A34A" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className="font-bold text-[#1668E3]">{c.val}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 5: Perawatan */}
            {activeTab === "perawatan" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="Rp 118,2 jt" label="Total biaya perawatan" badge="Perawatan" badgeTone="blue" />
                  <KpiCard value="Rp 64,5 jt" label="Perawatan kapal & mesin" badge="Kapal" badgeTone="green" />
                  <KpiCard value="Rp 31,2 jt" label="Perawatan bangunan & gudang" badge="Bangunan" badgeTone="amber" />
                  <KpiCard value="Rp 22,5 jt" label="Perbaikan lain-lain" badge="Lainnya" badgeTone="blue" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">Data Rinci · Perawatan</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">ITEM PERAWATAN</th>
                            <th className="py-2.5 px-3">KATEGORI</th>
                            <th className="py-2.5 px-3">UNIT / LOKASI</th>
                            <th className="py-2.5 px-3">BIAYA</th>
                            <th className="py-2.5 px-3 text-right">JADWAL</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_MAINTENANCE_DETAILS.map((r) => (
                            <tr key={r.item} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.item}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.group}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge
                                  label={r.category}
                                  tone={r.category === "Perawatan Kapal" ? "green" : r.category === "Bangunan" ? "amber" : "blue"}
                                />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.unit}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{formatCapRp(r.costRp)}</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{r.schedule}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Alokasi Perawatan</h3>
                    {[
                      { title: "Perawatan Kapal", sub: "Mesin, lambung & alat tangkap", val: "Rp 64,5 jt", bar: 62, color: "#16A34A", textCls: "text-[#16A34A]" },
                      { title: "Perawatan Bangunan", sub: "Gudang, dermaga & kantor", val: "Rp 31,2 jt", bar: 34, color: "#D97706", textCls: "text-[#D97706]" },
                      { title: "Perbaikan Lain-lain", sub: "Peralatan & utilitas", val: "Rp 22,5 jt", bar: 24, color: "#1668E3", textCls: "text-[#1668E3]" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className={`font-bold ${c.textCls}`}>{c.val}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 6: Biaya Pelayaran */}
            {activeTab === "pelayaran" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="Rp 164,8 jt" label="Total biaya pelayaran" badge="Pelayaran" badgeTone="blue" />
                  <KpiCard value="28 Trip" label="Pelayaran aktif & selesai" badge="Trip" badgeTone="green" />
                  <KpiCard value="Rp 5,88 jt" label="Rata-rata biaya per trip" badge="Per Trip" badgeTone="blue" />
                  <KpiCard value="3 Zona" label="Zona tangkapan beroperasi" badge="Zona" badgeTone="amber" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">Data Rinci · Biaya Pelayaran</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">RUTE / TRIP</th>
                            <th className="py-2.5 px-3">STATUS</th>
                            <th className="py-2.5 px-3">KAPAL &amp; ZONA</th>
                            <th className="py-2.5 px-3">BIAYA TRIP</th>
                            <th className="py-2.5 px-3 text-right">TANGGAL</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_VOYAGE_COST_DETAILS.map((r) => (
                            <tr key={r.code} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.code} · {r.route}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.progress}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge
                                  label={r.status}
                                  tone={r.status === "Berjalan" ? "green" : r.status === "Aktif" ? "blue" : "amber"}
                                />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.vesselZone}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{formatCapRp(r.costRp)}</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{r.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Komponen Biaya Pelayaran</h3>
                    {[
                      { title: "Perbekalan & Konsumsi ABK", sub: "Air bersih, logistik & es", val: "Rp 68,4 jt", bar: 66, color: "#1668E3", textCls: "text-[#1668E3]" },
                      { title: "Jasa Pelabuhan & Tambat", sub: "Labuh, sandar & clearance", val: "Rp 54,2 jt", bar: 52, color: "#0284C7", textCls: "text-[#0284C7]" },
                      { title: "Perlengkapan & Jaring", sub: "Suku cadang & alat tangkap", val: "Rp 42,2 jt", bar: 38, color: "#16A34A", textCls: "text-[#16A34A]" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className={`font-bold ${c.textCls}`}>{c.val}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 7: Pajak & Lainnya */}
            {activeTab === "pajak" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  <KpiCard value="Rp 89,6 jt" label="Total pajak & beban lain" badge="Pajak" badgeTone="blue" />
                  <KpiCard value="Rp 52,4 jt" label="Pajak penghasilan & PPN" badge="PPh/PPN" badgeTone="amber" />
                  <KpiCard value="Rp 21,8 jt" label="Pajak bangunan & aset" badge="PBB/Aset" badgeTone="green" />
                  <KpiCard value="Rp 15,4 jt" label="Retribusi & biaya lainnya" badge="Lainnya" badgeTone="blue" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.85fr)_minmax(290px,1fr)] gap-4 items-start">
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-[15px] font-bold text-[#0F172A]">Data Rinci · Pajak &amp; Lainnya</h2>
                      <Link href="/laporan-keuangan?tab=keuangan" className="text-[12px] font-semibold text-[#1668E3] hover:underline">
                        Lihat Laporan Keuangan &rarr;
                      </Link>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E5EAF2] text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
                            <th className="py-2.5 px-3">JENIS PAJAK / POS</th>
                            <th className="py-2.5 px-3">STATUS</th>
                            <th className="py-2.5 px-3">DASAR PERHITUNGAN</th>
                            <th className="py-2.5 px-3">NOMINAL</th>
                            <th className="py-2.5 px-3 text-right">JATUH TEMPO</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {INITIAL_TAX_DETAILS.map((r) => (
                            <tr key={r.name} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0F172A]">{r.name}</div>
                                <div className="text-[11px] text-[#94A3B8]">{r.sub}</div>
                              </td>
                              <td className="py-3 px-3">
                                <PillBadge
                                  label={r.status}
                                  tone={r.status === "Lunas" ? "green" : r.status === "Segera" ? "amber" : "blue"}
                                />
                              </td>
                              <td className="py-3 px-3 text-[#475569]">{r.basis}</td>
                              <td className="py-3 px-3 font-bold text-[#0F172A]">{formatCapRp(r.amountRp)}</td>
                              <td className="py-3 px-3 text-right font-bold text-[#1668E3]">{r.dueDate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 space-y-3">
                    <h3 className="text-[15px] font-bold text-[#0F172A]">Ringkasan Kewajiban Pajak</h3>
                    {[
                      { title: "Pajak Penghasilan & PPN", sub: "Kewajiban bulanan & transaksi", val: "Rp 52,4 jt", bar: 64, color: "#D97706", textCls: "text-[#D97706]" },
                      { title: "Pajak Bangunan & Aset", sub: "PBB & pajak aset tetap", val: "Rp 21,8 jt", bar: 32, color: "#16A34A", textCls: "text-[#16A34A]" },
                      { title: "Retribusi & Lain-lain", sub: "Biaya admin & pos lainnya", val: "Rp 15,4 jt", bar: 24, color: "#1668E3", textCls: "text-[#1668E3]" },
                    ].map((c) => (
                      <div key={c.title} className="rounded-[11px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className={`font-bold ${c.textCls}`}>{c.val}</span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 mb-2">{c.sub}</div>
                        <div className="h-[6px] rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${c.bar}%`, backgroundColor: c.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tabCustomExpenses.length > 0 && (
              <div className="rounded-[14px] bg-white border border-[#BFDBFE] p-4 sm:p-5">
                <h3 className="text-[14px] font-bold text-[#0F172A] mb-2">
                  Entri Baru Sesi Ini ({tabCustomExpenses.length})
                </h3>
                <div className="divide-y divide-[#F1F5F9] text-[12px]">
                  {tabCustomExpenses.map((e) => (
                    <div key={e.id} className="py-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-[#1668E3] mr-2">{e.id}</span>
                        <span className="font-semibold text-[#0F172A]">{e.title}</span>
                        <span className="text-[#64748B] ml-2">({e.note})</span>
                      </div>
                      <span className="font-bold text-[#0F172A]">{formatCapRp(e.amountRp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Catat Pengeluaran */}
      {showExpenseModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4 animate-modal-in"
          onClick={() => setShowExpenseModal(false)}
        >
          <div
            className="w-full max-w-[460px] rounded-[16px] bg-white border border-[#E5EAF2] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div>
                <h2 className="text-[16px] font-bold text-[#0F172A]">
                  Catat Pengeluaran Operasional
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Tambahkan pos pengeluaran baru pada sesi ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExpenseModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] text-[20px] leading-none"
                aria-label="Tutup modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                  Kategori
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as CapitalTabKey)}
                  className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                >
                  <option value="kapal">Sewa / Beli Kapal</option>
                  <option value="gaji">Gaji Karyawan</option>
                  <option value="bbm">Bahan Bakar Minyak (BBM)</option>
                  <option value="perawatan">Perawatan</option>
                  <option value="pelayaran">Biaya Pelayaran</option>
                  <option value="pajak">Pajak &amp; Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                  Nama Pengeluaran
                </label>
                <input
                  type="text"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Mis. Pembelian es balok tambahan"
                  className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1000}
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="Unit kapal, vendor, atau jadwal terkait"
                  className="w-full h-[38px] rounded-[10px] border border-[#DCE5F2] bg-[#F8FAFC] px-3 text-[12.5px] text-[#0F172A]"
                />
              </div>

              <div className="rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-[#1E40AF]">
                    Ringkasan Pos Pengeluaran Baru
                  </p>
                  <p className="text-[11px] text-[#475569] truncate">
                    Masuk ke kategori{" "}
                    {expCategory === "kapal"
                      ? "Sewa / Beli Kapal"
                      : expCategory === "gaji"
                        ? "Gaji Karyawan"
                        : expCategory === "bbm"
                          ? "Bahan Bakar Minyak (BBM)"
                          : expCategory === "perawatan"
                            ? "Perawatan"
                            : expCategory === "pelayaran"
                              ? "Biaya Pelayaran"
                              : "Pajak & Lainnya"}
                  </p>
                </div>
                <span className="text-[14px] font-bold text-[#1463FF] tabular-nums shrink-0">
                  {formatCapRp(Math.max(0, Number(expAmount) || 0))}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="h-[36px] px-4 rounded-[10px] bg-white border border-[#DCE5F2] text-[#0F172A] text-[12.5px] font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-[36px] px-4 rounded-[10px] bg-[#1668E3] hover:bg-[#1356BF] text-white text-[12.5px] font-semibold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default function ModalOperasionalPage() {
  return (
    <Suspense
      fallback={
        <AdminShell title="Modal Operasional" activeHref="/modal-operasional">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[13px] text-[#64748B]">
            Memuat Modal Operasional...
          </div>
        </AdminShell>
      }
    >
      <ModalOperasionalContent />
    </Suspense>
  );
}
