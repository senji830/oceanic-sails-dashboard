"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  findPermitById,
  getPermitsServerSnapshot,
  getPermitsSnapshot,
  reopenPermitRecord,
  subscribePermits,
} from "@/components/permit-data";

function PermitRejectedContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const permits = useSyncExternalStore(
    subscribePermits,
    getPermitsSnapshot,
    getPermitsServerSnapshot
  );
  const permitId = decodeURIComponent(params?.id ?? "IZN-0112");
  const permit = findPermitById(permitId, permits);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const reason = permit.rejectedReason || "Dokumen kru kedaluwarsa";
  const note =
    permit.rejectedNote ||
    "Dokumen BPJS Ketenagakerjaan Kru kedaluwarsa. Mohon perbarui berkas di Manajemen Akun atau unggah bukti perpanjangan, lalu kirim ulang pengajuan izin sebelum keberangkatan.";
  const rejectedAt = permit.rejectedAtText || permit.approvedAtText;
  const rejectedBy = permit.rejectedBy || "Admin Sari";

  const passedCount = permit.requirements.filter((r) => r.passed).length;
  const failedCount = permit.requirements.length - passedCount;

  function handleReopenReview() {
    reopenPermitRecord(permit.id);
    router.push(`/izin-berlayar/${permit.id}`);
  }

  return (
    <AdminShell title="Izin Berlayar" activeHref="/izin-berlayar">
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
                Izin Berlayar / {permit.id} /{" "}
                <span className="text-[#DC2626] font-semibold">Izin Ditolak</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Izin {permit.shipName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[11px] font-semibold">
                  Ditolak
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReopenReview}
              className="h-[36px] px-4 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Buka Tinjau Ulang
            </button>
            <Link
              href="/izin-berlayar"
              className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold inline-flex items-center shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
            >
              Kembali ke Daftar
            </Link>
          </div>
        </div>

        {/* Full-Width Red Rejected Decision Banner */}
        <section className="rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] border-l-4 border-l-[#DC2626] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#DC2626] text-white text-[18px] font-extrabold flex items-center justify-center shrink-0 shadow-xs">
              ×
            </span>
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-[#991B1B] leading-snug">
                Izin berlayar {permit.shipName} ditolak
              </h2>
              <p className="text-[12px] text-[#7F1D1D] mt-0.5">
                Ditolak oleh {rejectedBy} · {rejectedAt} WIB · Notifikasi &amp;
                alasan perbaikan telah dikirim ke aplikasi Nahkoda.
              </p>
            </div>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-white border border-[#FECACA] text-[#B91C1C] text-[11.5px] font-semibold shrink-0">
            Menunggu Pengajuan Ulang
          </span>
        </section>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1. Alasan Penolakan & Catatan Admin */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  Alasan Penolakan &amp; Catatan Admin
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[11px] font-semibold">
                  Perlu Perbaikan
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-[12px] bg-[#FFF5F5] border border-[#FECACA] p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#991B1B]">
                    Alasan Utama Penolakan
                  </p>
                  <p className="text-[14px] font-bold text-[#0F172A] mt-1">
                    {reason}
                  </p>
                </div>

                <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#64748B]">
                    Detail Pengajuan &amp; Kapal
                  </p>
                  <p className="text-[13px] font-bold text-[#0F172A] mt-1">
                    {permit.id} · {permit.gtNumber} · {permit.zoneKey} ·{" "}
                    {permit.crew.length} Awak
                  </p>
                </div>
              </div>

              <div className="rounded-[12px] bg-[#F8FAFC] border border-[#DCE5F2] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#475569]">
                  Catatan untuk Nahkoda (Terkirim ke Aplikasi)
                </p>
                <p className="text-[12.5px] text-[#0F172A] mt-1.5 leading-relaxed">
                  {note}
                </p>
              </div>
            </section>

            {/* 2. Hasil Pemeriksaan 6 Syarat Keberangkatan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  Hasil Pemeriksaan 6 Syarat Keberangkatan
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-semibold">
                  {passedCount} Terpenuhi
                  {failedCount > 0 ? ` · ${failedCount} Tidak Memenuhi` : ""}
                </span>
              </div>

              <div className="space-y-2">
                {permit.requirements.map((req) => (
                  <div
                    key={req.title}
                    className={`rounded-[10px] border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                      req.passed
                        ? "bg-white border-[#F1F5F9]"
                        : "bg-[#FEF2F2] border-[#FECACA]"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold mt-0.5 shrink-0 ${
                          req.passed
                            ? "bg-[#1463FF] text-white"
                            : "bg-[#DC2626] text-white"
                        }`}
                      >
                        {req.passed ? "✓" : "×"}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-[12.5px] font-bold leading-tight ${
                            req.passed ? "text-[#0F172A]" : "text-[#991B1B]"
                          }`}
                        >
                          {req.title}
                        </p>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            req.passed ? "text-[#64748B]" : "text-[#B91C1C]"
                          }`}
                        >
                          {req.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                        req.passed
                          ? "bg-[#F1F5F9] text-[#475569]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                      }`}
                    >
                      {req.passed ? req.source : "Tidak Memenuhi"}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Tindakan Lanjutan Admin */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Tindakan Lanjutan Admin
                </h2>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Bantu pembaruan berkas kru di Manajemen Akun atau kirim
                  pengingat langsung ke Nahkoda {permit.skipperName}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/manajemen-akun"
                  className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[12px] font-semibold inline-flex items-center transition-colors"
                >
                  Buka Manajemen Akun
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setToast(
                      `Pengingat perbaikan izin ${permit.id} terkirim ke Nahkoda ${permit.skipperName}.`
                    )
                  }
                  className="h-[36px] px-4 rounded-[9px] bg-[#1F2F6B] hover:bg-[#162354] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  Hubungi Nahkoda
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* 1. Pratinjau di Aplikasi Nahkoda */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                    Pratinjau di Aplikasi Nahkoda
                  </h2>
                  <p className="text-[11px] text-[#64748B]">
                    Tampilan status yang dilihat {permit.skipperName}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10.5px] font-semibold shrink-0">
                  Terkirim
                </span>
              </div>

              <div className="flex items-center justify-center">
                <div className="w-[248px] rounded-[30px] bg-[#0B1730] p-2.5 shadow-[0_14px_34px_rgba(11,23,48,0.2)]">
                  <div className="rounded-[22px] bg-[#F2F7FF] overflow-hidden p-3 space-y-2.5">
                    {/* Mini Red Status Card */}
                    <div className="rounded-[16px] bg-gradient-to-br from-[#991B1B] via-[#C81E1E] to-[#EF4444] text-white p-3.5 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-white text-[#DC2626] text-[15px] font-extrabold flex items-center justify-center shrink-0">
                          ×
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold leading-tight">
                            Izin Berlayar Ditolak
                          </p>
                          <p className="text-[10px] text-[#FEE2E2] truncate">
                            {permit.id} · Perlu perbaikan
                          </p>
                        </div>
                      </div>
                      <div className="rounded-[8px] bg-white/15 px-2.5 py-1.5 text-[9.5px] font-semibold text-white text-center">
                        Ditinjau oleh {rejectedBy} · {rejectedAt}
                      </div>
                    </div>

                    {/* Mini Reason Box */}
                    <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-3 space-y-1.5">
                      <p className="text-[11px] font-bold text-[#0F172A]">
                        Alasan dari Admin
                      </p>
                      <div className="rounded-[9px] bg-[#FEF2F2] border border-[#FECACA] p-2.5">
                        <p className="text-[10.5px] font-bold text-[#991B1B]">
                          {reason}
                        </p>
                        <p className="text-[9.5px] text-[#7F1D1D] mt-1 line-clamp-3 leading-snug">
                          {note}
                        </p>
                      </div>
                    </div>

                    {/* Mini Actions */}
                    <div className="space-y-1.5 pt-0.5">
                      <div className="h-[32px] rounded-full bg-[#1F2F6B] text-white text-[10.5px] font-bold flex items-center justify-center">
                        Perbaiki dan Ajukan Ulang
                      </div>
                      <div className="h-[30px] rounded-full bg-white border border-[#CBD5E1] text-[#1F2F6B] text-[10px] font-semibold flex items-center justify-center">
                        Hubungi Admin
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Riwayat Pengajuan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14px] font-bold text-[#0F172A] mb-3.5">
                Riwayat Pengajuan
              </h2>
              <div className="relative space-y-3.5 pl-4">
                <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-[1.5px] bg-[#E2E8F0]" />
                {[
                  {
                    title: "Penugasan dikonfirmasi",
                    detail: `${permit.crew.length} dari ${permit.crew.length} awak hadir · ${permit.scheduleId}`,
                    tone: "blue",
                  },
                  {
                    title: "Pengajuan izin dikirim Nahkoda",
                    detail: `${permit.submittedLabel} · ${permit.skipperName} (${permit.skipperCode})`,
                    tone: "blue",
                  },
                  {
                    title: "Syarat diperiksa sistem",
                    detail: `${passedCount} terpenuhi${failedCount > 0 ? `, ${failedCount} tidak memenuhi` : ""}`,
                    tone: "amber",
                  },
                  {
                    title: `Izin ditolak oleh ${rejectedBy}`,
                    detail: `${rejectedAt} · ${reason}`,
                    tone: "red",
                  },
                ].map((step) => (
                  <div key={step.title} className="relative">
                    <span
                      className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        step.tone === "red"
                          ? "bg-[#DC2626]"
                          : step.tone === "amber"
                            ? "bg-[#F59E0B]"
                            : "bg-[#1463FF]"
                      }`}
                    />
                    <p
                      className={`text-[12px] font-bold leading-snug ${
                        step.tone === "red"
                          ? "text-[#B91C1C]"
                          : "text-[#0F172A]"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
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

export default function PermitRejectedPage() {
  return (
    <Suspense
      fallback={
        <AdminShell title="Izin Berlayar" activeHref="/izin-berlayar">
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail penolakan izin berlayar...
          </div>
        </AdminShell>
      }
    >
      <PermitRejectedContent />
    </Suspense>
  );
}
