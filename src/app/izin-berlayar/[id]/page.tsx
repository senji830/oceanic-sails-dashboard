"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  approvePermitRecord,
  findPermitById,
  getPermitsServerSnapshot,
  getPermitsSnapshot,
  rejectPermitRecord,
  subscribePermits,
} from "@/components/permit-data";
import {
  ScheduleRouteMap,
  TrawlerBoatSvg,
} from "@/components/schedule-route-map";

function PermitReviewContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const permits = useSyncExternalStore(
    subscribePermits,
    getPermitsSnapshot,
    getPermitsServerSnapshot
  );
  const permitId = decodeURIComponent(params?.id ?? "IZN-0112");
  const permit = findPermitById(permitId, permits);

  const [decision, setDecision] = useState<"approve" | "reject">(
    permit.status === "Ditolak" ? "reject" : "approve"
  );
  const [note, setNote] = useState<string>(permit.rejectedNote ?? "");
  const [rejectReason, setRejectReason] = useState<string>(
    permit.rejectedReason ?? ""
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const passedCount = permit.requirements.filter((r) => r.passed).length;
  const attentionCount = permit.requirements.length - passedCount;

  function handleApprove() {
    approvePermitRecord(permit.id, note);
    router.push(`/izin-berlayar/${permit.id}/disetujui`);
  }

  function handleReject() {
    setDecision("reject");
    const chosenReason = rejectReason || "Dokumen kru kedaluwarsa";
    rejectPermitRecord(permit.id, chosenReason, note);
    router.push(`/izin-berlayar/${permit.id}/ditolak`);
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

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/izin-berlayar"
              title="Kembali ke Izin Berlayar"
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
                Izin Berlayar / {permit.id}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Izin {permit.shipName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                  {permit.status === "Menunggu"
                    ? "Menunggu keputusan"
                    : permit.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/izin-berlayar"
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Kembali
            </Link>
            <button
              type="button"
              onClick={handleReject}
              className="px-4 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#334155] text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Tolak
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
            >
              ✓ Setujui Izin
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(295px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1. Ringkasan Pengajuan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14px] font-bold text-[#0F172A] mb-3">
                Ringkasan Pengajuan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-4 items-center">
                <div className="h-[116px] rounded-[11px] bg-[#EEF4FF] border border-[#DCE8FF] flex items-center justify-center">
                  <TrawlerBoatSvg className="w-32 h-16" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-[12px]">
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Nahkoda</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {permit.skipperName} · {permit.skipperCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Waktu pengajuan</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      16 Des 2026 · {permit.submittedTimeOnly}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Rencana berangkat</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {permit.departLabel} · {permit.pier}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Zona dan rute</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {permit.routeSummary}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Jadwal</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {permit.scheduleId} · kembali {permit.returnLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#94A3B8]">Awak kapal</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      1 Nahkoda · 6 Kru
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Pemeriksaan Syarat */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Pemeriksaan Syarat
                </h2>
                <span className="text-[11.5px] font-semibold text-[#1463FF]">
                  {passedCount} terpenuhi
                  {attentionCount > 0 ? ` · ${attentionCount} perhatian` : ""}
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                {permit.requirements.map((req) => (
                  <div
                    key={req.title}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold mt-0.5 shrink-0 ${
                          req.passed
                            ? "bg-[#1463FF] text-white"
                            : "border border-[#94A3B8] text-[#475569] bg-white"
                        }`}
                      >
                        {req.passed ? "✓" : "!"}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                          {req.title}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {req.detail}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10.5px] font-semibold shrink-0">
                      {req.source}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Susunan Awak */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Susunan Awak
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  7 orang · semua sudah menerima penugasan
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {permit.crew.map((member) => (
                  <div
                    key={member.name}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[12px] font-bold text-[#0F172A] truncate">
                          {member.name}
                        </p>
                        {member.badge && (
                          <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569] text-[9px] font-semibold shrink-0">
                            {member.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-[#94A3B8]">
                        {member.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* 1. Rute Pelayaran */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[13.5px] font-bold text-[#0F172A] mb-2.5">
                Rute Pelayaran
              </h2>
              <div className="h-[148px] rounded-[11px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                <ScheduleRouteMap
                  zoneKey={permit.zoneKey}
                  waypointCount={4}
                  compact
                />
              </div>
            </section>

            {/* 2. Keputusan Admin */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Keputusan Admin
              </h2>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setDecision("approve")}
                  className={`w-full text-left rounded-[10px] border px-3 py-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    decision === "approve"
                      ? "bg-[#EEF4FF] border-[#1463FF]"
                      : "bg-white border-[#E5EAF2] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div>
                    <p className="text-[12px] font-bold text-[#0F172A]">
                      Setujui izin berlayar
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      QR Laik Laut terbit untuk Nahkoda
                    </p>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      decision === "approve"
                        ? "border-[#1463FF]"
                        : "border-[#CBD5E1]"
                    }`}
                  >
                    {decision === "approve" && (
                      <span className="w-2 h-2 rounded-full bg-[#1463FF]" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecision("reject")}
                  className={`w-full text-left rounded-[10px] border px-3 py-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    decision === "reject"
                      ? "bg-[#FEF2F2] border-[#DC2626]"
                      : "bg-white border-[#E5EAF2] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div>
                    <p className="text-[12px] font-bold text-[#0F172A]">
                      Tolak izin
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      Nahkoda harus mengajukan ulang
                    </p>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      decision === "reject"
                        ? "border-[#DC2626]"
                        : "border-[#CBD5E1]"
                    }`}
                  >
                    {decision === "reject" && (
                      <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                    )}
                  </span>
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                  Catatan untuk Nahkoda (opsional)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Hati-hati, gelombang naik setelah pukul 16.00."
                  className="w-full px-3 py-2 rounded-[9px] bg-[#F8FAFC] border border-[#DCE4F0] text-[11.5px] text-[#0F172A] placeholder:text-[#94A3B8] resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                  Jika ditolak, pilih alasan
                </label>
                <select
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full h-[36px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[11.5px] text-[#334155]"
                >
                  <option value="">Pilih alasan penolakan...</option>
                  <option value="Dokumen kru kedaluwarsa">
                    Dokumen kru kedaluwarsa
                  </option>
                  <option value="Ceklis keselamatan belum lengkap">
                    Ceklis keselamatan belum lengkap
                  </option>
                  <option value="Cuaca tidak layak berlayar">
                    Cuaca tidak layak berlayar
                  </option>
                  <option value="Stok BBM tidak mencukupi">
                    Stok BBM tidak mencukupi
                  </option>
                </select>
              </div>

              <button
                type="button"
                onClick={decision === "approve" ? handleApprove : handleReject}
                className={`w-full h-[38px] rounded-[9px] text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                  decision === "approve"
                    ? "bg-[#1463FF] hover:bg-[#0F52D6] text-white shadow-[0_3px_10px_rgba(20,99,255,0.24)]"
                    : "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-[0_3px_10px_rgba(220,38,38,0.24)]"
                }`}
              >
                {decision === "approve"
                  ? "✓ Konfirmasi Setujui & Terbitkan QR"
                  : "× Konfirmasi Tolak & Kirim Alasan"}
              </button>
            </section>

            {/* 3. Riwayat Pengajuan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[13.5px] font-bold text-[#0F172A] mb-3">
                Riwayat Pengajuan
              </h2>
              <div className="relative space-y-3 pl-4">
                <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-[1.5px] bg-[#DBEAFE]" />
                {[
                  {
                    title: "Penugasan dikonfirmasi",
                    detail: "16 Des · 02.40 · 7 dari 7",
                    done: true,
                  },
                  {
                    title: "Izin dikirim Nahkoda",
                    detail: `16 Des · ${permit.submittedTimeOnly} · ${permit.skipperName}`,
                    done: true,
                  },
                  {
                    title: "Syarat diperiksa sistem",
                    detail: `16 Des · ${permit.submittedTimeOnly} · ${passedCount} terpenuhi, ${attentionCount} perhatian`,
                    done: true,
                  },
                  {
                    title: "Menunggu keputusan admin",
                    detail: `Berangkat ${permit.departTimeOnly} · 48 menit lagi`,
                    done: false,
                  },
                ].map((step) => (
                  <div key={step.title} className="relative">
                    <span
                      className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 ${
                        step.done
                          ? "bg-[#1463FF] border-[#1463FF]"
                          : "bg-white border-[#1463FF]"
                      }`}
                    />
                    <p
                      className={`text-[11.5px] font-bold leading-snug ${
                        step.done ? "text-[#0F172A]" : "text-[#1463FF]"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                      {step.detail}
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

export default function PermitReviewPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Izin Berlayar"
          activeHref="/izin-berlayar"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat tinjauan izin berlayar...
          </div>
        </AdminShell>
      }
    >
      <PermitReviewContent />
    </Suspense>
  );
}
