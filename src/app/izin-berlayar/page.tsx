"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  getPermitsServerSnapshot,
  getPermitsSnapshot,
  subscribePermits,
  type PermitStatus,
} from "@/components/permit-data";
import { TrawlerBoatSvg } from "@/components/schedule-route-map";

type StatusTab = "semua" | "menunggu" | "disetujui" | "ditolak";

function statusPillClass(status: PermitStatus): string {
  switch (status) {
    case "Menunggu":
      return "bg-[#EEF4FF] text-[#1463FF]";
    case "Disetujui":
      return "bg-[#EFF6FF] text-[#1D4ED8]";
    default:
      return "bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]";
  }
}

export default function IzinBerlayarPage() {
  const permits = useSyncExternalStore(
    subscribePermits,
    getPermitsSnapshot,
    getPermitsServerSnapshot
  );
  const [statusTab, setStatusTab] = useState<StatusTab>("semua");
  const [shipFilter, setShipFilter] = useState<string>("Semua Kapal");
  const [statusFilter, setStatusFilter] = useState<string>("Semua Status");
  const [monthFilter, setMonthFilter] = useState<string>("Desember 2026");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pendingPermits = useMemo(
    () => permits.filter((p) => p.status === "Menunggu"),
    [permits]
  );
  const approvedCount = useMemo(
    () => permits.filter((p) => p.status === "Disetujui").length,
    [permits]
  );
  const rejectedCount = useMemo(
    () => permits.filter((p) => p.status === "Ditolak").length,
    [permits]
  );

  const filteredPermits = useMemo(() => {
    return permits.filter((p) => {
      if (statusTab === "menunggu" && p.status !== "Menunggu") return false;
      if (statusTab === "disetujui" && p.status !== "Disetujui") return false;
      if (statusTab === "ditolak" && p.status !== "Ditolak") return false;
      if (shipFilter !== "Semua Kapal" && p.shipName !== shipFilter) return false;
      if (statusFilter !== "Semua Status" && p.status !== statusFilter)
        return false;
      return true;
    });
  }, [permits, statusTab, shipFilter, statusFilter]);

  function handleExportCsv() {
    const header = [
      "Izin",
      "Kapal",
      "Dermaga",
      "Nahkoda",
      "Diajukan",
      "Berangkat",
      "Keputusan",
      "Status",
    ];
    const rows = filteredPermits.map((r) => [
      r.id,
      r.shipName,
      r.pier,
      r.skipperName,
      r.submittedLabel,
      r.departLabel,
      r.decisionLabel,
      r.status,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "riwayat-izin-berlayar.csv";
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Berhasil mengekspor ${filteredPermits.length} data izin berlayar (CSV).`);
  }

  return (
    <AdminShell
      title="Izin Berlayar"
      activeHref="/izin-berlayar"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] leading-tight">
            Izin Berlayar
          </h1>
          <p className="text-[12.5px] text-[#64748B] mt-1">
            Nahkoda mengirim izin sebelum berangkat. Admin memeriksa syarat,
            lalu menyetujui atau menolak.
          </p>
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
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {pendingPermits.length}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Menunggu Keputusan
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              berangkat 05.00 · 16 Des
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
                  {approvedCount}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Disetujui Bulan Ini
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              semua sudah berangkat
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
                  <path d="M10.3 3.9 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {rejectedCount}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Ditolak Bulan Ini
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              perlu pengajuan ulang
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
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  8 mnt
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Rata-rata Respons
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              dari pengajuan masuk
            </span>
          </div>
        </section>

        {/* Filter Tabs + Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "semua", label: `Semua (${permits.length})` },
                { key: "menunggu", label: `Menunggu (${pendingPermits.length})` },
                { key: "disetujui", label: `Disetujui (${approvedCount})` },
                { key: "ditolak", label: `Ditolak (${rejectedCount})` },
              ] as { key: StatusTab; label: string }[]
            ).map((tab) => {
              const active = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusTab(tab.key)}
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

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={shipFilter}
              onChange={(e) => setShipFilter(e.target.value)}
              aria-label="Filter kapal"
              className="h-[36px] px-3 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
            >
              <option value="Semua Kapal">Semua Kapal</option>
              <option value="KM Cahaya Timur">KM Cahaya Timur</option>
              <option value="KM Laut Biru">KM Laut Biru</option>
              <option value="KM Samudra Jaya">KM Samudra Jaya</option>
              <option value="KM Bahari 07">KM Bahari 07</option>
              <option value="KM Mutiara">KM Mutiara</option>
              <option value="KM Nusantara">KM Nusantara</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status"
              className="h-[36px] px-3 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
            >
              <option value="Semua Status">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Disetujui">Disetujui</option>
              <option value="Ditolak">Ditolak</option>
            </select>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter bulan"
              className="h-[36px] px-3 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
            >
              <option value="Desember 2026">Desember 2026</option>
              <option value="November 2026">November 2026</option>
            </select>
          </div>
        </div>

        {/* PERLU DIPUTUSKAN (2-Col Cards) */}
        {(statusTab === "semua" || statusTab === "menunggu") && (
          <section className="space-y-2.5">
            <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#94A3B8]">
              PERLU DIPUTUSKAN
            </p>
            <div className="stagger-grid grid grid-cols-1 xl:grid-cols-2 gap-4">
              {pendingPermits.map((p) => {
                const allOk = p.passedReqs === p.totalReqs;
                return (
                  <article
                    key={p.id}
                    className="card-interactive rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] grid grid-cols-1 sm:grid-cols-[155px_1fr] gap-4 items-center"
                  >
                    {/* Boat Illustration Panel */}
                    <div className="h-[132px] rounded-[11px] bg-[#EEF4FF] border border-[#DCE8FF] flex items-center justify-center">
                      <TrawlerBoatSvg className="w-32 h-16" />
                    </div>

                    {/* Right Info & Actions */}
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="text-[15.5px] font-bold text-[#0F172A] truncate">
                            {p.shipName}
                          </h2>
                          <p className="text-[11px] text-[#64748B]">
                            {p.gtNumber} · {p.id}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold shrink-0">
                          Berangkat {p.departTimeOnly}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {p.skipperInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                            {p.skipperName}
                          </p>
                          <p className="text-[10.5px] text-[#94A3B8] truncate">
                            {p.countdownNote}
                          </p>
                        </div>
                      </div>

                      {/* 6 Requirement Dots */}
                      <div>
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: p.totalReqs }, (_, idx) => {
                            const ok = idx < p.passedReqs;
                            return (
                              <span
                                key={idx}
                                className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold ${
                                  ok
                                    ? "bg-[#1463FF] text-white"
                                    : "border border-[#94A3B8] text-[#64748B] bg-white"
                                }`}
                              >
                                {ok ? "✓" : "!"}
                              </span>
                            );
                          })}
                          <span className="text-[11px] font-bold text-[#0F172A] ml-1">
                            {p.passedReqs} dari {p.totalReqs} syarat
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#64748B] mt-1">
                          {p.summaryNote}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <Link
                          href={`/izin-berlayar/${p.id}`}
                          className="h-[34px] rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold inline-flex items-center justify-center transition-colors"
                        >
                          Tinjau Pengajuan
                        </Link>
                        {allOk ? (
                          <Link
                            href={`/izin-berlayar/${p.id}/disetujui`}
                            className="h-[34px] rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold inline-flex items-center justify-center shadow-[0_2px_8px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
                          >
                            Setujui
                          </Link>
                        ) : (
                          <Link
                            href={`/izin-berlayar/${p.id}`}
                            className="h-[34px] rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[11.5px] font-semibold inline-flex items-center justify-center transition-colors"
                          >
                            Periksa Dulu
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* RIWAYAT PENGAJUAN TABLE */}
        <section
          key={statusTab}
          className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                Riwayat Pengajuan
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                Semua izin yang dikirim Nahkoda dan keputusan admin
              </p>
            </div>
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
                  <th className="py-2.5 px-4">Izin</th>
                  <th className="py-2.5 px-3">Kapal</th>
                  <th className="py-2.5 px-3">Nahkoda</th>
                  <th className="py-2.5 px-3">Diajukan</th>
                  <th className="py-2.5 px-3">Berangkat</th>
                  <th className="py-2.5 px-3">Keputusan</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                {filteredPermits.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#FAFBFD] transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-7 rounded-[7px] bg-[#F1F6FF] border border-[#E2ECFF] flex items-center justify-center shrink-0">
                          <TrawlerBoatSvg className="w-9 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-[#0F172A] leading-tight">
                            {row.shipName}
                          </p>
                          <p className="text-[10.5px] text-[#94A3B8]">
                            {row.pier}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {row.skipperInitials}
                        </span>
                        <span className="font-semibold text-[#0F172A]">
                          {row.skipperName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#334155] tabular-nums whitespace-nowrap">
                      {row.submittedLabel}
                    </td>
                    <td className="py-3 px-3 text-[#334155] tabular-nums whitespace-nowrap">
                      {row.departLabel}
                    </td>
                    <td className="py-3 px-3 text-[#64748B] whitespace-nowrap">
                      {row.decisionLabel}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusPillClass(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {row.status === "Menunggu" ? (
                        <Link
                          href={`/izin-berlayar/${row.id}`}
                          className="inline-flex px-4 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-all active:scale-[0.97]"
                        >
                          Tinjau
                        </Link>
                      ) : (
                        <Link
                          href={
                            row.status === "Disetujui"
                              ? `/izin-berlayar/${row.id}/disetujui`
                              : `/izin-berlayar/${row.id}/ditolak`
                          }
                          className={`inline-flex px-4 py-1.5 rounded-[8px] border text-[11.5px] font-semibold transition-all active:scale-[0.97] ${
                            row.status === "Ditolak"
                              ? "bg-[#FEF2F2] border-[#FECACA] hover:bg-[#FEE2E2] text-[#DC2626]"
                              : "bg-white border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8]"
                          }`}
                        >
                          Detail
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-[#F1F5F9] text-[11.5px] text-[#64748B]">
            Menampilkan 1-{filteredPermits.length} dari {permits.length} izin
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
