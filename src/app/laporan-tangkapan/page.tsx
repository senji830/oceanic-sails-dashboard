"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  INITIAL_CATCH_REPORTS,
  MONTHLY_COMPOSITION,
  type CatchReportStatus,
} from "@/components/catch-report-data";
import { TrawlerBoatSvg } from "@/components/schedule-route-map";

type StatusTab = "semua" | "verifikasi" | "koreksi" | "terverifikasi";

function FishGlyph({
  color,
  className = "w-5 h-3.5",
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 28 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M21 8C18.5 3.5 13 2 8.5 3.5C6.5 4.2 5 5.6 4.2 7L1 4.5V11.5L4.2 9C5 10.4 6.5 11.8 8.5 12.5C13 14 18.5 12.5 21 8Z"
        fill={color}
      />
      <circle cx="16.5" cy="7" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

function statusPillClass(status: CatchReportStatus): string {
  switch (status) {
    case "Perlu verifikasi":
      return "bg-[#EEF4FF] text-[#1463FF]";
    case "Perlu koreksi":
      return "bg-[#F1F5F9] text-[#475569]";
    default:
      return "bg-[#EEF4FF] text-[#1D4ED8]";
  }
}

export default function LaporanTangkapanPage() {
  const [statusTab, setStatusTab] = useState<StatusTab>("semua");
  const [shipFilter, setShipFilter] = useState<string>("Semua Kapal");
  const [speciesFilter, setSpeciesFilter] = useState<string>("Semua Jenis Ikan");
  const [monthFilter, setMonthFilter] = useState<string>("Desember 2026");
  const [search, setSearch] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    return INITIAL_CATCH_REPORTS.filter((item) => {
      if (statusTab === "verifikasi" && item.status !== "Perlu verifikasi")
        return false;
      if (statusTab === "koreksi" && item.status !== "Perlu koreksi")
        return false;
      if (statusTab === "terverifikasi" && item.status !== "Terverifikasi")
        return false;
      if (shipFilter !== "Semua Kapal" && item.shipName !== shipFilter)
        return false;
      if (
        speciesFilter !== "Semua Jenis Ikan" &&
        item.dominantSpecies !== speciesFilter
      )
        return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.id.toLowerCase().includes(q) ||
          item.scheduleId.toLowerCase().includes(q) ||
          item.shipName.toLowerCase().includes(q) ||
          item.skipperFull.toLowerCase().includes(q) ||
          item.dominantSpecies.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [statusTab, shipFilter, speciesFilter, search]);

  function handleExportCsv() {
    const header = [
      "ID Laporan",
      "Jadwal",
      "Kapal",
      "Nahkoda",
      "Kembali",
      "Tangki",
      "Jenis Dominan",
      "Total (kg)",
      "Akurasi AI (%)",
      "Status",
    ];
    const rows = filtered.map((r) => [
      r.id,
      r.scheduleId,
      r.shipName,
      r.skipperFull,
      r.returnedLabel,
      String(r.tanksCount),
      r.dominantSpecies,
      String(r.totalKg),
      String(r.aiAccuracy),
      r.status,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-tangkapan.csv";
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Berhasil mengekspor ${filtered.length} laporan tangkapan (CSV).`);
  }

  return (
    <AdminShell
      title="Laporan Tangkapan"
      activeHref="/laporan-tangkapan"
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
              Laporan Tangkapan
            </h1>
            <p className="text-[12.5px] text-[#64748B] mt-1">
              Hasil tangkapan yang dideteksi AI, disahkan Nahkoda, lalu diterima
              dan dihitung admin.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[12px] font-semibold transition-colors cursor-pointer"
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
                  1.246 kg
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Total Tangkapan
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
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8M8 17h6" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  8
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Laporan Masuk
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              dari 8 pelayaran selesai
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
                  3
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Perlu Diperiksa
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              2 verifikasi · 1 koreksi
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
                  <path d="M12 7v10" />
                  <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2 5 1.5 5 3.5a2.5 2.5 0 0 1-5 0" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Rp 37,7 jt
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Nilai Estimasi
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1463FF] self-end">
              harga acuan, bukan final
            </span>
          </div>
        </section>

        {/* Filter Tabs + Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "semua", label: "Semua (8)" },
                { key: "verifikasi", label: "Perlu Verifikasi (2)" },
                { key: "koreksi", label: "Perlu Koreksi (1)" },
                { key: "terverifikasi", label: "Terverifikasi (5)" },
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
              <option value="KM Mutiara">KM Mutiara</option>
              <option value="KM Samudra Jaya">KM Samudra Jaya</option>
              <option value="KM Bahari 07">KM Bahari 07</option>
              <option value="KM Nusantara">KM Nusantara</option>
              <option value="KM Laut Biru">KM Laut Biru</option>
            </select>

            <select
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              aria-label="Filter jenis ikan"
              className="h-[36px] px-3 rounded-[9px] bg-white border border-[#E2E8F0] text-[12px] font-medium text-[#334155]"
            >
              <option value="Semua Jenis Ikan">Semua Jenis Ikan</option>
              <option value="Tongkol">Tongkol</option>
              <option value="Cakalang">Cakalang</option>
              <option value="Tuna">Tuna</option>
              <option value="Layur">Layur</option>
              <option value="Kembung">Kembung</option>
              <option value="Cumi-cumi">Cumi-cumi</option>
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

        {/* KOMPOSISI BULAN INI */}
        <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-bold text-[#0F172A]">
              Komposisi Bulan Ini
            </h2>
            <Link
              href="/laporan-keuangan"
              className="text-[11.5px] font-semibold text-[#1463FF] hover:underline"
            >
              Detail lengkap di Statistik Tangkapan →
            </Link>
          </div>

          {/* Segmented Horizontal Bar */}
          <div className="flex items-center gap-1 h-2.5 w-full">
            {MONTHLY_COMPOSITION.map((item) => (
              <div
                key={item.species}
                title={`${item.species}: ${item.kg} kg (${item.pct}%)`}
                style={{
                  width: `${item.pct}%`,
                  backgroundColor: item.color,
                }}
                className="h-full rounded-full transition-all"
              />
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px]">
            {MONTHLY_COMPOSITION.map((item) => (
              <span
                key={item.species}
                className="inline-flex items-center gap-1.5"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-bold text-[#0F172A]">{item.species}</span>
                <span className="text-[#94A3B8]">
                  {item.kg} kg · {item.pct}%
                </span>
              </span>
            ))}
          </div>
        </section>

        {/* DAFTAR LAPORAN TABLE */}
        <section
          key={statusTab}
          className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                Daftar Laporan
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                Laporan dikunci setelah Nahkoda memasukkan PIN pengesahan
              </p>
            </div>

            <div className="relative w-full sm:w-[235px]">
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ID laporan atau kapal"
                className="w-full pl-8 pr-3 py-1.5 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[10px] font-bold tracking-wider uppercase text-[#94A3B8]">
                  <th className="py-2.5 pl-4 pr-2 w-8">
                    <span className="sr-only">Pilih</span>
                  </th>
                  <th className="py-2.5 px-2">Laporan</th>
                  <th className="py-2.5 px-3">Kapal</th>
                  <th className="py-2.5 px-3">Nahkoda</th>
                  <th className="py-2.5 px-3">Kembali</th>
                  <th className="py-2.5 px-3">Tangki</th>
                  <th className="py-2.5 px-3">Jenis Dominan</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Akurasi AI</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                {filtered.map((row) => {
                  const needsAction = row.status !== "Terverifikasi";
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-[#FAFBFD] transition-colors"
                    >
                      <td className="py-3 pl-4 pr-2">
                        <input
                          type="checkbox"
                          aria-label={`Pilih laporan ${row.id}`}
                          className="w-3.5 h-3.5 rounded border-[#CBD5E1] accent-[#1463FF]"
                        />
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <Link
                          href={`/laporan-tangkapan/${row.id}`}
                          className="font-bold text-[#0F172A] hover:text-[#1463FF]"
                        >
                          {row.id}
                        </Link>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {row.scheduleId}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-11 h-7 rounded-[7px] bg-[#F1F6FF] border border-[#E2ECFF] flex items-center justify-center shrink-0">
                            <TrawlerBoatSvg className="w-9 h-5" />
                          </div>
                          <span className="font-bold text-[#0F172A]">
                            {row.shipName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                            {row.skipperInitials}
                          </span>
                          <span className="font-semibold text-[#0F172A]">
                            {row.skipperShort}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#334155] tabular-nums whitespace-nowrap">
                        {row.returnedLabel}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A] whitespace-nowrap">
                        {row.tanksCount}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <FishGlyph color={row.dominantColor} />
                          <span className="font-semibold text-[#0F172A]">
                            {row.dominantSpecies}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {row.totalKg} kg
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p
                          className={`text-[11px] font-bold tabular-nums ${
                            row.aiAccuracy < 85
                              ? "text-[#1463FF]"
                              : "text-[#0F172A]"
                          }`}
                        >
                          {row.aiAccuracy}%
                        </p>
                        <div className="w-16 h-1.5 rounded-full bg-[#E2E8F0] mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.aiAccuracy < 85
                                ? "bg-[#94A3B8]"
                                : "bg-[#1463FF]"
                            }`}
                            style={{ width: `${row.aiAccuracy}%` }}
                          />
                        </div>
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
                      <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                        {needsAction ? (
                          <Link
                            href={`/laporan-tangkapan/${row.id}`}
                            className="inline-flex px-4 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-all active:scale-[0.97]"
                          >
                            Tinjau
                          </Link>
                        ) : (
                          <Link
                            href={`/laporan-tangkapan/${row.id}`}
                            className="inline-flex px-4 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-all active:scale-[0.97]"
                          >
                            Detail
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-[#F1F5F9] text-[11.5px] text-[#64748B]">
            Menampilkan 1-{filtered.length} dari {INITIAL_CATCH_REPORTS.length}{" "}
            laporan
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
