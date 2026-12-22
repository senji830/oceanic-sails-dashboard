"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  INITIAL_CATCH_REPORTS,
  formatRp,
} from "@/components/catch-report-data";

function FishMini({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 28 16" fill="none" className="w-5 h-3.5 shrink-0" aria-hidden="true">
      <path
        d="M21 8C18.5 3.5 13 2 8.5 3.5C6.5 4.2 5 5.6 4.2 7L1 4.5V11.5L4.2 9C5 10.4 6.5 11.8 8.5 12.5C13 14 18.5 12.5 21 8Z"
        fill={color}
      />
      <circle cx="16.5" cy="7" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

function TaxCalculationContent() {
  const params = useParams<{ id: string }>();
  const reportId = decodeURIComponent(params?.id ?? "LTK-0031");
  const report =
    INITIAL_CATCH_REPORTS.find((r) => r.id === reportId) ??
    INITIAL_CATCH_REPORTS[0];

  const [finalPrices, setFinalPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      report.speciesRecap.map((sp) => [sp.species, sp.defaultFinalPrice])
    )
  );
  const [finalized, setFinalized] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3300);
    return () => window.clearTimeout(t);
  }, [toast]);

  function handlePriceChange(species: string, raw: string) {
    if (finalized) return;
    const cleaned = Number(raw.replace(/[^0-9]/g, "")) || 0;
    setFinalPrices((prev) => ({ ...prev, [species]: cleaned }));
  }

  const calc = useMemo(() => {
    const rows = report.speciesRecap.map((sp) => {
      const netKg = sp.grossKg - sp.iceKg - sp.waterKg;
      const price = finalPrices[sp.species] ?? sp.defaultFinalPrice;
      const value = netKg * price;
      return { ...sp, netKg, price, value };
    });

    const totalGrossKg = rows.reduce((s, r) => s + r.grossKg, 0);
    const totalIceKg = rows.reduce((s, r) => s + r.iceKg, 0);
    const totalWaterKg = rows.reduce((s, r) => s + r.waterKg, 0);
    const totalNetKg = rows.reduce((s, r) => s + r.netKg, 0);
    const totalCatchValue = rows.reduce((s, r) => s + r.value, 0);

    const retribusi = Math.round(totalCatchValue * 0.015);
    const pajakTangkapan = Math.round(totalCatchValue * 0.01);
    const totalTax = retribusi + pajakTangkapan;

    const totalFuel = report.fuelCilacap + report.fuelOtherPort;
    const totalCost = totalFuel + report.operationalModal;
    const netIncome = totalCatchValue - totalTax - totalCost;

    // Initial estimate comparison (gross ref value - 2.5% - costs)
    const initialEstimateNet =
      report.estimatedValue -
      Math.round(report.estimatedValue * 0.025) -
      totalCost;
    const diffFromInitial = netIncome - initialEstimateNet;

    return {
      rows,
      totalGrossKg,
      totalIceKg,
      totalWaterKg,
      totalNetKg,
      totalCatchValue,
      retribusi,
      pajakTangkapan,
      totalTax,
      totalFuel,
      totalCost,
      netIncome,
      initialEstimateNet,
      diffFromInitial,
    };
  }, [report, finalPrices]);

  function handleFinalize() {
    setFinalized(true);
    setToast(
      `Perhitungan pajak ${report.id} dikunci (${formatRp(calc.netIncome)}) dan masuk Laporan Keuangan.`
    );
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

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={`/laporan-tangkapan/${report.id}`}
              title="Kembali ke Detail Laporan"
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
                Laporan Tangkapan / {report.id} / Perhitungan
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Perhitungan Pajak · {report.shipName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                  {finalized ? "Perhitungan dikunci" : "Menunggu harga final"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/laporan-tangkapan/${report.id}`}
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Kembali
            </Link>
            <button
              type="button"
              onClick={() =>
                setToast(`Draf perhitungan pajak ${report.id} berhasil disimpan.`)
              }
              className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
            >
              Simpan Draf
            </button>
            <button
              type="button"
              disabled={finalized}
              onClick={handleFinalize}
              className={`px-4 py-2 rounded-[9px] text-[12px] font-semibold transition-all ${
                finalized
                  ? "bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
                  : "bg-[#1463FF] hover:bg-[#0F52D6] text-white shadow-[0_3px_10px_rgba(20,99,255,0.28)] active:scale-[0.98] cursor-pointer"
              }`}
            >
              {finalized ? "✓ Perhitungan Dikunci" : "Finalkan Perhitungan"}
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(295px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1 · Berat, Potongan, dan Harga Jual */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  1 · Berat, Potongan, dan Harga Jual
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Es dan air dipotong dari berat kotor · harga final diisi admin
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      <th className="py-2 pr-3">Jenis Ikan</th>
                      <th className="py-2 px-2">Berat Kotor</th>
                      <th className="py-2 px-2">Es</th>
                      <th className="py-2 px-2">Air</th>
                      <th className="py-2 px-2">Berat Bersih</th>
                      <th className="py-2 px-2">Harga Jual Final</th>
                      <th className="py-2 pl-2 text-right">Nilai Tangkapan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {calc.rows.map((row) => (
                      <tr key={row.species}>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <FishMini color={row.color} />
                            <div>
                              <p className="font-bold text-[#0F172A] leading-tight">
                                {row.species}
                              </p>
                              <p className="text-[10px] text-[#94A3B8]">
                                acuan {formatRp(row.refPrice)}/kg
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {row.grossKg} kg
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span className="px-2 py-1 rounded-[7px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] tabular-nums">
                            − {row.iceKg} kg
                          </span>
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span className="px-2 py-1 rounded-[7px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] tabular-nums">
                            − {row.waterKg} kg
                          </span>
                        </td>
                        <td className="py-3 px-2 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {row.netKg} kg
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <div className="inline-flex items-center h-[34px] px-2.5 rounded-[8px] border border-[#93C5FD] bg-white focus-within:ring-2 focus-within:ring-[#1463FF]/20">
                            <span className="text-[11px] text-[#94A3B8] mr-1.5">
                              Rp
                            </span>
                            <input
                              type="text"
                              disabled={finalized}
                              value={row.price.toLocaleString("id-ID")}
                              onChange={(e) =>
                                handlePriceChange(row.species, e.target.value)
                              }
                              aria-label={`Harga jual final ${row.species}`}
                              className="w-20 text-right font-bold text-[#0F172A] text-[12px] bg-transparent outline-none tabular-nums"
                            />
                          </div>
                        </td>
                        <td className="py-3 pl-2 text-right font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {formatRp(row.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#E2E8F0] text-[12px] font-bold">
                      <td className="pt-3 pr-3 text-[#0F172A]">Total</td>
                      <td className="pt-3 px-2 text-[#0F172A] tabular-nums">
                        {calc.totalGrossKg} kg
                      </td>
                      <td className="pt-3 px-2 text-[#64748B] tabular-nums">
                        − {calc.totalIceKg} kg
                      </td>
                      <td className="pt-3 px-2 text-[#64748B] tabular-nums">
                        − {calc.totalWaterKg} kg
                      </td>
                      <td className="pt-3 px-2 text-[#0F172A] tabular-nums">
                        {calc.totalNetKg} kg
                      </td>
                      <td className="pt-3 px-2" />
                      <td className="pt-3 pl-2 text-right text-[#1463FF] tabular-nums">
                        {formatRp(calc.totalCatchValue)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            {/* 2 · Pajak dan Retribusi */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  2 · Pajak dan Retribusi
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Tarif diatur di{" "}
                  <Link
                    href="/pengaturan?tab=aturan"
                    className="text-[#1463FF] font-semibold hover:underline"
                  >
                    Pengaturan
                  </Link>{" "}
                  · angka tarif ini contoh
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                <div className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        className="w-4 h-4"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                        <path d="M14 2v6h6" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        Retribusi pelabuhan
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8]">
                        1,5% dari nilai tangkapan
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-[7px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11.5px] font-semibold text-[#334155]">
                      1,5 %
                    </span>
                    <span className="text-[12.5px] font-bold text-[#0F172A] tabular-nums w-28 text-right">
                      − {formatRp(calc.retribusi)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-semibold">
                      Otomatis
                    </span>
                  </div>
                </div>

                <div className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        className="w-4 h-4"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                        <path d="M14 2v6h6" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        Pajak hasil tangkapan
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8]">
                        1,0% dari nilai tangkapan
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-[7px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11.5px] font-semibold text-[#334155]">
                      1,0 %
                    </span>
                    <span className="text-[12.5px] font-bold text-[#0F172A] tabular-nums w-28 text-right">
                      − {formatRp(calc.pajakTangkapan)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-semibold">
                      Otomatis
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-[12.5px] font-bold">
                <span className="text-[#0F172A]">Total pajak dan retribusi</span>
                <div className="flex items-center gap-6">
                  <span className="text-[#64748B]">2,5 %</span>
                  <span className="text-[#0F172A] tabular-nums">
                    − {formatRp(calc.totalTax)}
                  </span>
                </div>
              </div>
            </section>

            {/* 3 · Biaya Pelayaran */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  3 · Biaya Pelayaran
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Diambil otomatis dari Isi BBM dan Modal Operasional
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                {[
                  {
                    title: "BBM di Cilacap",
                    sub: "Isi BBM · 1 catatan · 82 L",
                    amount: report.fuelCilacap,
                  },
                  {
                    title: "BBM di pelabuhan lain",
                    sub: "Isi BBM · 1 catatan · struk terverifikasi",
                    amount: report.fuelOtherPort,
                  },
                  {
                    title: "Modal operasional",
                    sub: `Modal Operasional · ${report.scheduleId}`,
                    amount: report.operationalModal,
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center shrink-0">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          className="w-4 h-4"
                        >
                          <path d="M12 2.7 6.5 11a6.5 6.5 0 1 0 11 0L12 2.7Z" />
                        </svg>
                      </span>
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          {c.title}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">{c.sub}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[12.5px] font-bold text-[#0F172A] tabular-nums">
                        − {formatRp(c.amount)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-semibold">
                        Otomatis
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-[12.5px] font-bold">
                <span className="text-[#0F172A]">Total biaya</span>
                <span className="text-[#0F172A] tabular-nums">
                  − {formatRp(calc.totalCost)}
                </span>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* 1. Blue Gradient Hasil Perhitungan Card */}
            <section className="rounded-[16px] bg-gradient-to-br from-[#0A318C] via-[#1253D6] to-[#1D6BFF] text-white p-5 shadow-[0_10px_26px_rgba(18,83,214,0.25)] space-y-4">
              <p className="text-[12px] font-bold text-[#DBEAFE]">
                Hasil Perhitungan
              </p>

              <div className="space-y-2 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#BFDBFE]">Nilai tangkapan</span>
                  <span className="font-bold tabular-nums">
                    {formatRp(calc.totalCatchValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#BFDBFE]">Pajak dan retribusi</span>
                  <span className="font-bold tabular-nums">
                    − {formatRp(calc.totalTax)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#BFDBFE]">Biaya BBM</span>
                  <span className="font-bold tabular-nums">
                    − {formatRp(calc.totalFuel)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#BFDBFE]">Modal operasional</span>
                  <span className="font-bold tabular-nums">
                    − {formatRp(report.operationalModal)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/15">
                <p className="text-[11px] text-[#BFDBFE]">Pendapatan bersih</p>
                <p className="text-[28px] font-bold leading-tight mt-0.5 tabular-nums">
                  {formatRp(calc.netIncome)}
                </p>
              </div>

              <div className="rounded-[10px] bg-white/12 border border-white/15 px-3 py-2 text-[10.5px] text-center">
                <p className="font-bold text-white">
                  {calc.diffFromInitial < 0 ? "Turun" : "Naik"}{" "}
                  {formatRp(Math.abs(calc.diffFromInitial))} dari estimasi awal
                </p>
                <p className="text-[#BFDBFE] mt-0.5">
                  {formatRp(calc.initialEstimateNet)} → {formatRp(calc.netIncome)} ·
                  es dan air {calc.totalIceKg + calc.totalWaterKg} kg
                </p>
              </div>
            </section>

            {/* 2. Rumus */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">Rumus</h2>
              <div className="space-y-2.5 text-[11.5px]">
                {[
                  {
                    n: 1,
                    t: "(Berat kotor − es − air) × harga",
                    s: "Dijumlah dari tiap jenis ikan",
                  },
                  {
                    n: 2,
                    t: "− pajak dan retribusi − biaya",
                    s: "Pajak dari nilai tangkapan; biaya dari BBM dan modal",
                  },
                  {
                    n: 3,
                    t: "= Pendapatan bersih",
                    s: "Masuk Laporan Keuangan setelah dikunci",
                  },
                ].map((item) => (
                  <div key={item.n} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {item.n}
                    </span>
                    <div>
                      <p className="font-bold text-[#0F172A] leading-snug">
                        {item.t}
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8]">{item.s}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Status Perhitungan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[13.5px] font-bold text-[#0F172A] mb-3">
                Status Perhitungan
              </h2>
              <div className="relative space-y-3 pl-4">
                <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-[1.5px] bg-[#DBEAFE]" />
                {[
                  {
                    title: "Laporan tangkapan diverifikasi",
                    sub: "14 Des · 02.40 · Admin Sari",
                    state: "done",
                  },
                  {
                    title: "Harga jual final diisi",
                    sub: finalized ? "Harga final dikonfirmasi" : "Sedang diisi admin",
                    state: finalized ? "done" : "current",
                  },
                  {
                    title: "Perhitungan dikunci",
                    sub: finalized ? "Dikunci oleh Admin Sari" : "Tidak bisa diubah lagi",
                    state: finalized ? "done" : "pending",
                  },
                  {
                    title: "Masuk Laporan Keuangan",
                    sub: finalized ? "Tercatat ke total bulan ini" : "Dihitung ke total bulan ini",
                    state: finalized ? "done" : "pending",
                  },
                ].map((s) => (
                  <div key={s.title} className="relative">
                    <span
                      className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 ${
                        s.state === "done"
                          ? "bg-[#1463FF] border-[#1463FF]"
                          : s.state === "current"
                            ? "bg-white border-[#1463FF]"
                            : "bg-white border-[#CBD5E1]"
                      }`}
                    />
                    <p
                      className={`text-[11.5px] font-bold leading-snug ${
                        s.state === "pending"
                          ? "text-[#94A3B8]"
                          : "text-[#0F172A]"
                      }`}
                    >
                      {s.title}
                    </p>
                    <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                      {s.sub}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function CatchTaxCalculationPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Laporan Tangkapan"
          activeHref="/laporan-tangkapan"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat perhitungan pajak...
          </div>
        </AdminShell>
      }
    >
      <TaxCalculationContent />
    </Suspense>
  );
}
