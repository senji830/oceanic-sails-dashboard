"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  INITIAL_SCHEDULES,
  formatRupiah,
  type CrewConfirmation,
} from "@/components/schedule-data";

function ScheduleDetailContent() {
  const params = useParams<{ id: string }>();
  const scheduleId = decodeURIComponent(params?.id ?? "JDW-0045");
  const schedule =
    INITIAL_SCHEDULES.find((s) => s.id === scheduleId) ?? INITIAL_SCHEDULES[1];

  const [confirmations, setConfirmations] = useState<CrewConfirmation[]>(
    schedule.confirmations
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3300);
    return () => window.clearTimeout(t);
  }, [toast]);

  const isCompleted = schedule.status === "Selesai";
  const rejectedCrew = confirmations.find((c) => c.status === "Menolak");
  const answeredCount = confirmations.filter((c) => c.status !== "Menunggu").length;
  const acceptedCrewCount = confirmations.filter(
    (c) => c.role === "Kru" && c.status === "Menerima"
  ).length;
  const allAccepted = confirmations.every((c) => c.status === "Menerima");

  const readinessItems = [
    { label: "Nahkoda menerima penugasan", done: true },
    {
      label: `Kru lengkap menerima (${acceptedCrewCount} dari 6)`,
      done: acceptedCrewCount >= 6,
    },
    { label: "Dokumen laik laut valid", done: true },
    { label: "BBM terisi", done: true },
    { label: "Cuaca layak berlayar", done: true },
    { label: "Izin berlayar disetujui", done: isCompleted || allAccepted },
  ];
  const readinessDone = readinessItems.filter((r) => r.done).length;

  function handleReplaceCrew(crewId: string) {
    setConfirmations((prev) =>
      prev.map((c) =>
        c.id === crewId
          ? {
              ...c,
              name: "Rendra Wijaya (Pengganti)",
              initials: "RW",
              status: "Menerima",
              timeNote: "Baru dikonfirmasi",
              reason: undefined,
            }
          : c
      )
    );
    setToast("Kru pengganti (Rendra Wijaya) berhasil ditugaskan dan dikonfirmasi.");
  }

  function handleRemind(name: string) {
    setToast(`Pengingat penugasan berhasil dikirim ke ${name} melalui aplikasi.`);
  }

  const steps = isCompleted
    ? [
        { label: "Dibuat", sub: "16.40", state: "done" },
        { label: "Dikirim", sub: "16.42", state: "done" },
        { label: "Terkonfirmasi", sub: "17.40", state: "done" },
        { label: "Berlayar", sub: "16 Des · 05.00", state: "done" },
        { label: "Selesai", sub: "17 Des · 13.40", state: "done" },
      ]
    : [
        { label: "Dibuat", sub: "16.40", state: "done" },
        { label: "Dikirim", sub: "16.42", state: "done" },
        {
          label: "Terkonfirmasi",
          sub: allAccepted ? "Semua menerima" : "Menunggu 1 orang",
          state: allAccepted ? "done" : "current",
        },
        { label: "Berlayar", sub: schedule.departLabel, state: "pending" },
        { label: "Selesai", sub: "-", state: "pending" },
      ];

  const progressWidth = isCompleted ? "95%" : allAccepted ? "58%" : "47%";

  return (
    <AdminShell
      title="Manajemen Jadwal"
      activeHref="/manage-pelayaran"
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
              href="/manage-pelayaran"
              title="Kembali ke Manajemen Pelayaran"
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
                Manajemen Jadwal / {schedule.id}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {schedule.shipName} · {schedule.dateHeading}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    isCompleted
                      ? "bg-[#E2E8F0] text-[#334155]"
                      : "bg-[#EEF4FF] text-[#1D4ED8]"
                  }`}
                >
                  {schedule.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isCompleted ? (
              <>
                <Link
                  href={`/laporan-tangkapan/${schedule.completedResult?.reportCode ?? "LTK-0031"}`}
                  className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[12px] font-semibold transition-colors"
                >
                  Lihat Laporan Tangkapan
                </Link>
                <Link
                  href={`/laporan-tangkapan/${schedule.completedResult?.reportCode ?? "LTK-0031"}/perhitungan`}
                  className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold transition-colors"
                >
                  Lihat Perhitungan Pajak
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/manage-pelayaran/buat"
                  className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold transition-colors"
                >
                  Ubah Jadwal
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setToast(`Permintaan pembatalan jadwal ${schedule.id} dicatat.`)
                  }
                  className="px-3.5 py-2 rounded-[9px] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] text-[#DC2626] text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  Batalkan Jadwal
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* Status Penugasan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Status Penugasan
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[11px] font-semibold">
                  {answeredCount} dari {confirmations.length} sudah menjawab
                </span>
              </div>

              <div className="relative flex items-start justify-between px-2">
                <div className="absolute left-6 right-6 top-2.5 h-[2px] bg-[#E2E8F0]" />
                <div
                  className="absolute left-6 top-2.5 h-[2px] bg-[#1463FF] transition-all duration-500"
                  style={{ width: progressWidth }}
                />
                {steps.map((s) => (
                  <div
                    key={s.label}
                    className="relative z-10 flex flex-col items-center text-center gap-1"
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                        s.state === "done"
                          ? "bg-[#1463FF] border-[#1463FF] text-white"
                          : s.state === "current"
                            ? "bg-white border-[#1463FF] text-[#1463FF] ring-4 ring-[#1463FF]/15"
                            : "bg-white border-[#CBD5E1] text-transparent"
                      }`}
                    >
                      {s.state === "done" ? "✓" : s.state === "current" ? "•" : ""}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        s.state !== "pending" ? "text-[#0F172A]" : "text-[#94A3B8]"
                      }`}
                    >
                      {s.label}
                    </span>
                    <span className="text-[9.5px] text-[#94A3B8]">{s.sub}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Notice Banner */}
            {isCompleted && schedule.completedResult ? (
              <div className="rounded-[12px] bg-[#EEF4FF] border border-[#C7DCFF] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    Pelayaran selesai · laporan {schedule.completedResult.reportCode} sudah diverifikasi
                  </p>
                  <p className="text-[11.5px] text-[#475569]">
                    Tangkapan {schedule.completedResult.netCatchKg} kg bersih. Perhitungan pajak dikunci dan masuk Laporan Keuangan.
                  </p>
                </div>
                <Link
                  href={`/laporan-tangkapan/${schedule.completedResult.reportCode}`}
                  className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold"
                >
                  Lihat Laporan
                </Link>
              </div>
            ) : rejectedCrew ? (
              <div className="rounded-[12px] bg-[#EEF4FF] border border-[#C7DCFF] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    1 Kru menolak penugasan
                  </p>
                  <p className="text-[11.5px] text-[#475569]">
                    {rejectedCrew.name} menolak (alasan: {rejectedCrew.reason}). Pilih pengganti sebelum 15 Des 18.00 agar jadwal tetap berjalan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleReplaceCrew(rejectedCrew.id)}
                  className="px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold cursor-pointer"
                >
                  Pilih Pengganti
                </button>
              </div>
            ) : null}

            {/* Konfirmasi Penugasan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[14px] font-bold text-[#0F172A]">
                    Konfirmasi Penugasan
                  </h2>
                  <p className="text-[11px] text-[#64748B]">
                    Setiap orang menjawab lewat aplikasi mobile.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToast("Pengingat konfirmasi dikirim ke seluruh awak kapal.")
                  }
                  className="px-3 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold cursor-pointer"
                >
                  Kirim Pengingat
                </button>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                {confirmations.map((c) => (
                  <div
                    key={c.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-[180px]">
                      <span
                        className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          c.status === "Menolak"
                            ? "bg-[#F1F5F9] text-[#64748B]"
                            : "bg-[#EEF4FF] text-[#1463FF]"
                        }`}
                      >
                        {c.initials}
                      </span>
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                          {c.name}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {c.role} · {c.code}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          c.status === "Menerima"
                            ? "bg-[#EEF4FF] text-[#1D4ED8]"
                            : c.status === "Menolak"
                              ? "bg-[#FEE2E2] text-[#DC2626]"
                              : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="text-[11.5px] text-[#64748B] w-24 tabular-nums">
                        {c.timeNote}
                      </span>
                      <div className="w-28 flex justify-end">
                        {c.status === "Menolak" ? (
                          <button
                            type="button"
                            onClick={() => handleReplaceCrew(c.id)}
                            className="px-3 py-1 rounded-[7px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Pilih Pengganti
                          </button>
                        ) : c.status === "Menunggu" ? (
                          <button
                            type="button"
                            onClick={() => handleRemind(c.name)}
                            className="px-3 py-1 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11px] font-semibold cursor-pointer"
                          >
                            Ingatkan
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* Detail Jadwal */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[13.5px] font-bold text-[#0F172A] mb-3">
                Detail Jadwal
              </h2>
              <div className="space-y-2 text-[12px]">
                {[
                  { label: "Kapal", value: `${schedule.shipName} · ${schedule.gtNumber}` },
                  { label: "Berangkat", value: `Rab, 16 Des 2026 · 05.00` },
                  { label: "Perkiraan kembali", value: `Kam, 17 Des 2026 · 14.00` },
                  { label: "Zona tujuan", value: "Perairan Selatan Cilacap" },
                  { label: "Jenis", value: "Penangkapan" },
                  { label: "Dibuat oleh", value: "Admin Sari · 16.40" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-[#94A3B8]">{row.label}</span>
                    <span className="font-bold text-[#0F172A] text-right">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Kesiapan Berlayar */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Kesiapan Berlayar
                </h2>
                <span className="text-[11.5px] font-bold text-[#1463FF]">
                  {readinessDone} dari 6
                </span>
              </div>
              <div className="space-y-2">
                {readinessItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-[11.5px]"
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold shrink-0 ${
                        item.done
                          ? "bg-[#1463FF] text-white"
                          : "border border-[#CBD5E1] text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span
                      className={
                        item.done ? "text-[#334155] font-medium" : "text-[#94A3B8]"
                      }
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Pesan Penugasan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Pesan Penugasan
                </h2>
                <span className="text-[10.5px] text-[#94A3B8]">
                  Terlihat di aplikasi
                </span>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#EDF2F7] p-3 text-[11.5px] text-[#334155] space-y-1.5">
                <p className="font-bold text-[#0F172A]">
                  Penugasan baru: {schedule.shipName}
                </p>
                <p className="leading-relaxed">
                  Berangkat Rab, 16 Des · 05.00 dari {schedule.pier}. Zona Perairan Selatan Cilacap. Mohon konfirmasi sebelum 15 Des 18.00.
                </p>
                <p className="text-[11px] font-semibold text-[#1463FF] pt-1">
                  Terima · Tolak
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Bottom Full-Width Card: Modal dan Hasil */}
        <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <h2 className="text-[14px] font-bold text-[#0F172A]">
            Modal dan Hasil
          </h2>
          <p className="text-[11.5px] text-[#64748B] mb-4">
            Modal dicatat di awal. Untung atau rugi dihitung setelah hasil tangkapan kotor didapat.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* MODAL RENCANA */}
            <div className="space-y-3">
              <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#1463FF]">
                MODAL RENCANA
              </p>
              <div className="space-y-2 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Perbekalan kru</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {formatRupiah(schedule.crewSupplyCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">
                    Perbekalan kapal (BBM, es, perlengkapan)
                  </span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {formatRupiah(schedule.shipSupplyCost)}
                  </span>
                </div>
              </div>

              <div className="rounded-[11px] bg-gradient-to-r from-[#0A2563] to-[#123B94] text-white px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[#BFDBFE]">Total modal rencana</p>
                  <p className="text-[10px] text-[#93C5FD]">2 hari · 7 orang</p>
                </div>
                <p className="text-[20px] font-bold tabular-nums">
                  {formatRupiah(schedule.totalPlannedCost)}
                </p>
              </div>

              <div className="rounded-[10px] bg-[#EEF4FF] border border-[#D8E7FF] px-3.5 py-2.5 text-[11.5px]">
                <p className="font-bold text-[#1D4ED8]">
                  Titik balik modal ≈ {schedule.breakEvenKg} kg tangkapan bersih
                </p>
                <p className="text-[10.5px] text-[#64748B]">
                  Estimasi dari harga acuan rata-rata Rp 30.264/kg dan pajak 2,5%
                </p>
              </div>
            </div>

            {/* HASIL PELAYARAN */}
            <div className="space-y-3">
              <p className="text-[10.5px] font-bold tracking-wider uppercase text-[#64748B]">
                HASIL PELAYARAN
              </p>

              {isCompleted && schedule.completedResult ? (
                <div className="space-y-2.5">
                  <div className="space-y-2 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Tangkapan bersih</span>
                      <span className="font-bold text-[#0F172A]">
                        {schedule.completedResult.netCatchKg} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Nilai tangkapan</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {formatRupiah(schedule.completedResult.catchValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Pajak dan retribusi 2,5%</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        − {formatRupiah(schedule.completedResult.taxAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Modal realisasi</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        − {formatRupiah(schedule.completedResult.actualCost)}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[11px] bg-[#EEF4FF] border border-[#C7DCFF] px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11.5px] font-bold text-[#0F172A]">
                        Pendapatan bersih
                      </p>
                      <p className="text-[10.5px] text-[#64748B]">
                        {schedule.completedResult.varianceNote}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[18px] font-bold text-[#1463FF] tabular-nums">
                        {formatRupiah(schedule.completedResult.netProfit)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1463FF] text-[10.5px] font-bold border border-[#BFD6FF]">
                        Untung
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#FAFBFD] p-4 flex flex-col justify-between min-h-[168px]">
                  <div className="space-y-2 text-[12px] text-[#94A3B8]">
                    {[
                      "Tangkapan bersih",
                      "Nilai tangkapan",
                      "Pajak dan retribusi",
                      "Modal realisasi",
                      "Pendapatan bersih",
                    ].map((row) => (
                      <div key={row} className="flex items-center justify-between">
                        <span>{row}</span>
                        <span>-</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#94A3B8] text-center pt-3">
                    Muncul setelah pelayaran selesai dan laporan diverifikasi
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

export default function ScheduleDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Manajemen Pelayaran"
          activeHref="/manage-pelayaran"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail jadwal...
          </div>
        </AdminShell>
      }
    >
      <ScheduleDetailContent />
    </Suspense>
  );
}
