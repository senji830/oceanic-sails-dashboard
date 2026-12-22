"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  INITIAL_CATCH_REPORTS,
  formatRp,
  type CatchReportStatus,
} from "@/components/catch-report-data";
import { TrawlerBoatSvg } from "@/components/schedule-route-map";

function FishThumb({ color }: { color: string }) {
  return (
    <div className="w-[54px] h-[34px] rounded-[7px] border border-dashed border-[#60A5FA] bg-[#F4F8FF] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 20" fill="none" className="w-8 h-5" aria-hidden="true">
        <path
          d="M27 10C23.8 4.4 16.8 2.4 11 4.4C8.4 5.3 6.4 7 5.3 8.8L1.2 5.6V14.4L5.3 11.2C6.4 13 8.4 14.7 11 15.6C16.8 17.6 23.8 15.6 27 10Z"
          fill={color}
        />
        <circle cx="21.5" cy="8.8" r="1.4" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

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

function CatchDetailContent() {
  const params = useParams<{ id: string }>();
  const reportId = decodeURIComponent(params?.id ?? "LTK-0031");
  const report =
    INITIAL_CATCH_REPORTS.find((r) => r.id === reportId) ??
    INITIAL_CATCH_REPORTS[0];

  const [status, setStatus] = useState<CatchReportStatus>(report.status);
  const [adminNote, setAdminNote] = useState<string>(
    report.verifiedNote ?? ""
  );
  const [verifiedAt, setVerifiedAt] = useState<string>(
    report.verifiedAt ?? "14 Des 2026 · 02.40"
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const isVerified = status === "Terverifikasi";

  function handleVerify() {
    setStatus("Terverifikasi");
    if (!adminNote.trim()) {
      setAdminNote("Tangki T4 selisih 2 kg, sudah dicek.");
    }
    setVerifiedAt("14 Des 2026 · 02.40");
    setToast(
      `Laporan ${report.id} berhasil diverifikasi dan dikunci. Perhitungan pajak kini terbuka.`
    );
  }

  function handleRequestCorrection() {
    if (!adminNote.trim()) {
      setToast("Isi Catatan Admin terlebih dahulu sebelum meminta koreksi.");
      return;
    }
    setStatus("Perlu koreksi");
    setToast(`Permintaan koreksi untuk ${report.id} dikirim ke Nahkoda.`);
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
              href="/laporan-tangkapan"
              title="Kembali ke Laporan Tangkapan"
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
                Laporan Tangkapan / {report.id}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Laporan {report.shipName}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    isVerified
                      ? "bg-[#EEF4FF] text-[#1D4ED8]"
                      : status === "Perlu koreksi"
                        ? "bg-[#F1F5F9] text-[#475569]"
                        : "bg-[#EEF4FF] text-[#1463FF]"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/laporan-tangkapan"
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Kembali
            </Link>
            {isVerified ? (
              <Link
                href={`/laporan-tangkapan/${report.id}/perhitungan`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
              >
                <span>Perhitungan Pajak ›</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleRequestCorrection}
                  className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  Minta Koreksi
                </button>
                <button
                  type="button"
                  onClick={handleVerify}
                  className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
                >
                  ✓ Verifikasi Laporan
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(295px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1. Ringkasan Pelayaran */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14px] font-bold text-[#0F172A] mb-3">
                Ringkasan Pelayaran
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-4 items-center">
                <div className="h-[108px] rounded-[11px] bg-[#EEF4FF] border border-[#DCE8FF] flex items-center justify-center">
                  <TrawlerBoatSvg className="w-32 h-16" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-[12px]">
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Nahkoda</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {report.skipperFull} · {report.skipperCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Jadwal</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {report.scheduleId} · {report.zoneLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Berlayar</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {report.voyageRange}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Laporan dikirim</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {report.sentAtLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Disahkan Nahkoda</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {report.pinApprovedLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Awak</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      1 Nahkoda · 6 Kru
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Hasil Tangkapan per Tangki */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Hasil Tangkapan per Tangki
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Berat kotor dari AI · es dan air diisi Kru
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      <th className="py-2 pr-2">Tangki</th>
                      <th className="py-2 px-2">Foto Scan</th>
                      <th className="py-2 px-2">Jenis Ikan</th>
                      <th className="py-2 px-2">Hasil AI</th>
                      <th className="py-2 px-2">Input Kru</th>
                      <th className="py-2 px-2">Kepercayaan AI</th>
                      <th className="py-2 px-2">Es</th>
                      <th className="py-2 px-2">Air</th>
                      <th className="py-2 pl-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {report.tanks.map((t) => (
                      <tr key={t.tank} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 pr-2 font-bold text-[#0F172A]">
                          {t.tank}
                        </td>
                        <td className="py-2.5 px-2">
                          <FishThumb color={t.color} />
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <p className="font-bold text-[#0F172A] leading-tight">
                            {t.species}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">
                            Acuan {formatRp(t.refPrice)}/kg
                          </p>
                        </td>
                        <td className="py-2.5 px-2 font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {t.aiWeightKg} kg
                        </td>
                        <td
                          className={`py-2.5 px-2 font-bold tabular-nums whitespace-nowrap ${
                            t.hasDiff ? "text-[#1463FF]" : "text-[#0F172A]"
                          }`}
                        >
                          {t.crewWeightKg} kg
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <p className="text-[11px] font-bold text-[#0F172A] tabular-nums">
                            {t.aiConfidence}%
                          </p>
                          <div className="w-16 h-1.5 rounded-full bg-[#E2E8F0] mt-1 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1463FF]"
                              style={{ width: `${t.aiConfidence}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-[#475569] tabular-nums whitespace-nowrap">
                          {t.iceKg} kg
                        </td>
                        <td className="py-2.5 px-2 text-[#475569] tabular-nums whitespace-nowrap">
                          {t.waterKg} kg
                        </td>
                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              t.hasDiff
                                ? "bg-[#F1F5F9] text-[#334155]"
                                : "bg-[#EEF4FF] text-[#1D4ED8]"
                            }`}
                          >
                            {t.statusLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3. Rekap Jenis Ikan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Rekap Jenis Ikan
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Berat kotor, sebelum potongan es dan air
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold tracking-wider uppercase text-[#94A3B8]">
                      <th className="py-2 pr-3">Jenis</th>
                      <th className="py-2 px-3">Berat</th>
                      <th className="py-2 px-3">Harga Acuan</th>
                      <th className="py-2 px-3">Nilai</th>
                      <th className="py-2 pl-3 text-right">Porsi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {report.speciesRecap.map((sp) => (
                      <tr key={sp.species}>
                        <td className="py-2.5 pr-3">
                          <div className="inline-flex items-center gap-2">
                            <FishMini color={sp.color} />
                            <span className="font-bold text-[#0F172A]">
                              {sp.species}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#0F172A] tabular-nums">
                          {sp.grossKg} kg
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B] tabular-nums">
                          {formatRp(sp.refPrice)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#0F172A] tabular-nums">
                          {formatRp(sp.grossKg * sp.refPrice)}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <div className="w-20 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${sp.sharePct}%`,
                                  backgroundColor: sp.color,
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-semibold text-[#64748B] w-7 tabular-nums">
                              {sp.sharePct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#E2E8F0] text-[12.5px] font-bold">
                      <td className="pt-3 pr-3 text-[#0F172A]">Total</td>
                      <td className="pt-3 px-3 text-[#0F172A] tabular-nums">
                        {report.totalKg} kg
                      </td>
                      <td className="pt-3 px-3" />
                      <td className="pt-3 px-3 text-[#1463FF] tabular-nums">
                        {formatRp(report.estimatedValue)}
                      </td>
                      <td className="pt-3 pl-3" />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="text-[10.5px] text-[#94A3B8] mt-2">
                Nilai dihitung dari harga acuan, bukan harga jual final.
              </p>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* 1. Blue Gradient Total Laporan Card */}
            <section className="rounded-[16px] bg-gradient-to-br from-[#0A318C] via-[#1253D6] to-[#1D6BFF] text-white p-5 shadow-[0_10px_26px_rgba(18,83,214,0.25)] space-y-4">
              <div>
                <p className="text-[11px] text-[#BFDBFE] font-medium">
                  Total Laporan
                </p>
                <p className="text-[32px] font-bold leading-tight mt-0.5 tabular-nums">
                  {report.totalKg} kg
                </p>
                <p className="text-[12px] text-[#DBEAFE] mt-0.5">
                  {formatRp(report.estimatedValue)} (estimasi)
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-[10px] bg-white/12 border border-white/15 py-2.5 px-2 text-center">
                  <p className="text-[15px] font-bold leading-tight">
                    {report.tanksCount}
                  </p>
                  <p className="text-[10px] text-[#BFDBFE] mt-0.5">Tangki</p>
                </div>
                <div className="rounded-[10px] bg-white/12 border border-white/15 py-2.5 px-2 text-center">
                  <p className="text-[15px] font-bold leading-tight">
                    {report.speciesRecap.length}
                  </p>
                  <p className="text-[10px] text-[#BFDBFE] mt-0.5">Jenis Ikan</p>
                </div>
                <div className="rounded-[10px] bg-white/12 border border-white/15 py-2.5 px-2 text-center">
                  <p className="text-[15px] font-bold leading-tight">95%</p>
                  <p className="text-[10px] text-[#BFDBFE] mt-0.5">Akurasi AI</p>
                </div>
              </div>
            </section>

            {/* 2. Pengesahan Nahkoda */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Pengesahan Nahkoda
              </h2>
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center shrink-0">
                  {report.skipperInitials}
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                    {report.skipperFull}
                  </p>
                  <p className="text-[10.5px] text-[#94A3B8]">
                    Nahkoda · {report.shipName}
                  </p>
                </div>
              </div>
              <div className="rounded-[10px] bg-[#EEF4FF] border border-[#D8E7FF] p-3 flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1463FF] text-white flex items-center justify-center shrink-0">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <div>
                  <p className="text-[11.5px] font-bold text-[#1D4ED8] leading-tight">
                    Disahkan dengan PIN
                  </p>
                  <p className="text-[10px] text-[#64748B] mt-0.5">
                    10 Des 2026 · 16.42 · laporan terkunci
                  </p>
                </div>
              </div>
            </section>

            {/* 3. Conditional Cards: Before vs After Verification */}
            {!isVerified ? (
              <>
                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Catatan Admin
                  </h2>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                      Catatan
                    </label>
                    <textarea
                      rows={3}
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Contoh: Tangki T4 selisih 2 kg, sudah dicek."
                      className="w-full px-3 py-2 rounded-[9px] bg-[#F8FAFC] border border-[#DCE4F0] text-[11.5px] text-[#0F172A] placeholder:text-[#94A3B8] resize-none"
                    />
                  </div>
                  <p className="text-[10.5px] text-[#94A3B8] leading-relaxed">
                    Wajib diisi bila meminta koreksi. Perhitungan pajak terbuka
                    setelah verifikasi.
                  </p>
                </section>

                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Perlu Dicek
                  </h2>
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full border border-[#94A3B8] text-[#475569] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        !
                      </span>
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                          Tangki T4 · Kembung
                        </p>
                        <p className="text-[10.5px] text-[#64748B]">
                          Berat AI 36 kg, input Kru 38 kg
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full border border-[#94A3B8] text-[#475569] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        !
                      </span>
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                          Kepercayaan AI terendah
                        </p>
                        <p className="text-[10.5px] text-[#64748B]">
                          T4 · 92%, di atas batas 90%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        ✓
                      </span>
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                          Foto scan lengkap
                        </p>
                        <p className="text-[10.5px] text-[#64748B]">
                          5 dari 5 tangki memiliki foto
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            ) : (
              <>
                <section className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Hasil Verifikasi
                  </h2>
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center shrink-0">
                      SA
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                        Admin Sari
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8]">
                        Diverifikasi {verifiedAt}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-[10px] bg-[#EEF4FF] border border-[#D8E7FF] p-3 flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      ✓
                    </span>
                    <div>
                      <p className="text-[11.5px] font-bold text-[#1D4ED8] leading-tight">
                        Laporan terkunci
                      </p>
                      <p className="text-[10px] text-[#64748B] mt-0.5">
                        Data masuk rekap dan tidak bisa diubah
                      </p>
                    </div>
                  </div>
                  <div className="text-[11.5px]">
                    <p className="text-[10px] text-[#94A3B8]">Catatan</p>
                    <p className="font-semibold text-[#334155] mt-0.5">
                      {adminNote || "Tangki T4 selisih 2 kg, sudah dicek."}
                    </p>
                  </div>
                </section>

                <section className="animate-tab-switch rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Langkah Berikutnya
                  </h2>
                  <Link
                    href={`/laporan-tangkapan/${report.id}/perhitungan`}
                    className="flex items-center gap-2.5 p-2.5 rounded-[10px] hover:bg-[#F4F8FF] transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[12px] font-bold flex items-center justify-center shrink-0">
                      Rp
                    </span>
                    <div>
                      <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                        Perhitungan pajak
                      </p>
                      <p className="text-[10.5px] text-[#64748B]">
                        Belum dihitung · klik tombol di atas
                      </p>
                    </div>
                  </Link>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function CatchReportDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Laporan Tangkapan"
          activeHref="/laporan-tangkapan"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail laporan tangkapan...
          </div>
        </AdminShell>
      }
    >
      <CatchDetailContent />
    </Suspense>
  );
}
