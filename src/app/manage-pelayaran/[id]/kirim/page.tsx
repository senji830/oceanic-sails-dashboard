"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";
import {
  EMAIL_RECIPIENTS_DRAFT,
  INITIAL_SCHEDULES,
} from "@/components/schedule-data";
import {
  ScheduleRouteMap,
  TrawlerBoatSvg,
} from "@/components/schedule-route-map";

function KirimPenugasanContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const scheduleId = decodeURIComponent(params?.id ?? "JDW-0046");
  const schedule =
    INITIAL_SCHEDULES.find((s) => s.id === scheduleId) ?? INITIAL_SCHEDULES[0];

  const [previewRole, setPreviewRole] = useState<"nahkoda" | "kru">("nahkoda");
  const [includeMap, setIncludeMap] = useState<boolean>(true);
  const [autoRemind, setAutoRemind] = useState<boolean>(true);
  const [subject, setSubject] = useState<string>(
    `Penugasan Pelayaran · ${schedule.shipName} · ${schedule.dateHeading}`
  );
  const [deadline, setDeadline] = useState<string>("Selasa, 15 Des 2026 · 18.00");
  const [showFullLetter, setShowFullLetter] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!showFullLetter) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowFullLetter(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showFullLetter]);

  const previewRecipient =
    previewRole === "nahkoda"
      ? { name: "Joko Prasetyo", roleLine: `Nahkoda ${schedule.shipName} · ID 555-006`, roleTitle: "Nahkoda" }
      : { name: "Agus Setiawan", roleLine: `Juru Mesin ${schedule.shipName} · ID 333-011`, roleTitle: "Kru (Juru Mesin)" };

  function handleSendAll() {
    setToast(
      `Surat penugasan ${schedule.id} berhasil dikirim ke 7 penerima terverifikasi.`
    );
    window.setTimeout(() => {
      router.push(`/manage-pelayaran/${schedule.id}`);
    }, 1200);
  }

  return (
    <>
      <AdminShell
        title="Manage Pelayaran"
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
                href={`/manage-pelayaran/${schedule.id}`}
                title="Kembali"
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
                  Manage Pelayaran / Buat Jadwal / Kirim
                </p>
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Kirim Penugasan
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/manage-pelayaran"
                className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold"
              >
                Kirim Nanti
              </Link>
              <button
                type="button"
                onClick={handleSendAll}
                className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
              >
                Kirim ke 7 Penerima
              </button>
            </div>
          </div>

          {/* 2-Column Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-4 items-start">
            {/* LEFT COLUMN: Penerima + Pengaturan Email */}
            <div className="space-y-4">
              {/* Penerima */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Penerima
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      7 orang · semua alamat email terverifikasi
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                    7 siap dikirim
                  </span>
                </div>

                <div className="divide-y divide-[#F1F5F9]">
                  {EMAIL_RECIPIENTS_DRAFT.map((r) => (
                    <div
                      key={r.email}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-[160px]">
                        <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {r.initials}
                        </span>
                        <div>
                          <p className="text-[12.5px] font-bold text-[#0F172A] leading-tight">
                            {r.name}
                          </p>
                          <p className="text-[10.5px] text-[#94A3B8]">{r.role}</p>
                        </div>
                      </div>
                      <span className="text-[11.5px] text-[#64748B] truncate hidden sm:inline">
                        {r.email}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[10.5px] font-semibold shrink-0">
                        Terverifikasi
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Pengaturan Email */}
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div>
                  <h2 className="text-[14px] font-bold text-[#0F172A]">
                    Pengaturan Email
                  </h2>
                  <p className="text-[11px] text-[#64748B]">
                    Isi email sudah terisi otomatis dari jadwal
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                    Pengirim
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="Admin Pelabuhan Cilacap · no-reply@oceanicsails.id"
                    className="w-full h-[36px] px-3 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#334155]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                    Subjek
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-[36px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                      Batas konfirmasi
                    </label>
                    <select
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full h-[36px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                    >
                      <option>Selasa, 15 Des 2026 · 18.00</option>
                      <option>Selasa, 15 Des 2026 · 21.00</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                      Lampiran
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`Surat-Penugasan-${schedule.id}.pdf`}
                      className="w-full h-[36px] px-3 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#334155]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setIncludeMap((v) => !v)}
                    className="flex items-center gap-2 text-left cursor-pointer"
                  >
                    <span
                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                        includeMap ? "bg-[#1463FF]" : "bg-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform ${
                          includeMap ? "translate-x-3.5" : "translate-x-0"
                        }`}
                      />
                    </span>
                    <span className="text-[11px] text-[#334155] font-medium">
                      Sertakan peta rute dan zona di email
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoRemind((v) => !v)}
                    className="flex items-center gap-2 text-left cursor-pointer"
                  >
                    <span
                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                        autoRemind ? "bg-[#1463FF]" : "bg-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform ${
                          autoRemind ? "translate-x-3.5" : "translate-x-0"
                        }`}
                      />
                    </span>
                    <span className="text-[11px] text-[#334155] font-medium">
                      Kirim pengingat otomatis 6 jam sebelum batas
                    </span>
                  </button>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: Pratinjau Email */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Pratinjau Email
                </h2>
                <div className="inline-flex rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewRole("nahkoda")}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                      previewRole === "nahkoda"
                        ? "bg-[#EEF4FF] text-[#1463FF]"
                        : "text-[#64748B]"
                    }`}
                  >
                    Versi Nahkoda
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewRole("kru")}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                      previewRole === "kru"
                        ? "bg-[#EEF4FF] text-[#1463FF]"
                        : "text-[#64748B]"
                    }`}
                  >
                    Versi Kru
                  </button>
                </div>
              </div>

              {/* Email Card Preview */}
              <div className="relative rounded-[14px] border border-[#E5EAF2] overflow-hidden bg-white shadow-sm">
                {/* Branded Blue Header */}
                <div className="bg-gradient-to-r from-[#082461] via-[#1245B5] to-[#2563EB] text-white p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <OceanicEmblem white size={28} />
                      <OceanicWordmark white width={64} height={26} />
                    </div>
                    <div className="text-right text-[9.5px] text-[#BFDBFE]">
                      <p className="font-bold tracking-wider uppercase">
                        SURAT PENUGASAN
                      </p>
                      <p>No. 045/PPN/DES/2026</p>
                    </div>
                  </div>
                  <h3 className="text-[19px] font-bold mt-4 leading-tight">
                    Penugasan Pelayaran
                  </h3>
                  <p className="text-[11.5px] text-[#DBEAFE] mt-0.5">
                    {schedule.shipName} · {schedule.dateHeading}
                  </p>
                </div>

                {/* Email Body */}
                <div className="p-5 space-y-4">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0F172A]">
                      Yth. {previewRecipient.name}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {previewRecipient.roleLine}
                    </p>
                    <p className="text-[11.5px] text-[#475569] mt-2 leading-relaxed">
                      Berdasarkan jadwal {schedule.id}, Admin Pelabuhan Cilacap
                      menugaskan Anda sebagai {previewRecipient.roleTitle} untuk
                      pelayaran berikut. Mohon periksa detailnya, lalu beri
                      konfirmasi sebelum batas waktu.
                    </p>
                  </div>

                  {/* Ship Detail Strip */}
                  <div className="rounded-[11px] bg-[#F8FAFC] border border-[#EDF2F7] p-3.5 grid grid-cols-[110px_1fr] gap-3 items-center">
                    <div className="h-16 rounded-[8px] bg-[#EEF4FF] flex items-center justify-center">
                      <TrawlerBoatSvg className="w-24 h-12" />
                    </div>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-[11px]">
                      <div>
                        <p className="text-[9.5px] text-[#94A3B8]">Kapal</p>
                        <p className="font-bold text-[#0F172A]">{schedule.shipName}</p>
                      </div>
                      <div>
                        <p className="text-[9.5px] text-[#94A3B8]">Nomor GT</p>
                        <p className="font-bold text-[#0F172A]">
                          {schedule.gtNumber} · {schedule.pier}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9.5px] text-[#94A3B8]">Berangkat</p>
                        <p className="font-bold text-[#0F172A]">
                          Rab, 16 Des 2026 · 05.00
                        </p>
                      </div>
                      <div>
                        <p className="text-[9.5px] text-[#94A3B8]">Perkiraan kembali</p>
                        <p className="font-bold text-[#0F172A]">
                          Kam, 17 Des 2026 · 14.00
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Rute dan Zona */}
                  {includeMap && (
                    <div className="space-y-2">
                      <p className="text-[11.5px] font-bold text-[#0F172A]">
                        Rute dan Zona
                      </p>
                      <div className="h-[118px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                        <ScheduleRouteMap
                          zoneKey={schedule.zoneKey}
                          waypointCount={4}
                          compact
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-[10px]">
                        {[
                          { t: "05.00", l: "1 · Dermaga Cilacap" },
                          { t: "06.10", l: "2 · Alur keluar" },
                          { t: "07.20", l: "3 · Titik 3" },
                          { t: "08.30", l: "4 · Titik tangkap" },
                        ].map((w) => (
                          <div key={w.t}>
                            <p className="font-bold text-[#0F172A]">{w.t}</p>
                            <p className="text-[#94A3B8] truncate">{w.l}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Susunan Awak */}
                  <div className="space-y-2">
                    <p className="text-[11.5px] font-bold text-[#0F172A]">
                      Susunan Awak
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {EMAIL_RECIPIENTS_DRAFT.map((a, idx) => (
                        <div
                          key={a.email}
                          className={`rounded-[8px] px-2.5 py-1.5 flex items-center gap-2 ${
                            idx === 0 ? "bg-[#EEF4FF]" : "bg-[#FAFBFD]"
                          }`}
                        >
                          <span className="w-6 h-6 rounded-full bg-white text-[#1463FF] text-[9.5px] font-bold flex items-center justify-center shrink-0">
                            {a.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#0F172A] truncate">
                              {a.name}
                            </p>
                            <p className="text-[9.5px] text-[#64748B] truncate">
                              {a.role}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Fade + Lihat surat lengkap CTA */}
                <div className="bg-gradient-to-t from-white via-white/95 to-transparent pt-6 pb-4 px-5 flex justify-center border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => setShowFullLetter(true)}
                    className="px-4 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[12px] font-semibold shadow-sm transition-all cursor-pointer"
                  >
                    Lihat surat lengkap
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </AdminShell>

      {/* ================= FULL EMAIL LETTER PREVIEW MODAL ================= */}
      {showFullLetter && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 flex justify-center items-start"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFullLetter(false);
          }}
        >
          <div className="animate-modal-in w-full max-w-[660px] space-y-3 my-4">
            {/* Top Modal Header */}
            <div className="flex items-center justify-between text-white text-[12px]">
              <span className="font-medium text-white/90">
                Pratinjau email penugasan · {previewRole === "nahkoda" ? "versi Nahkoda" : "versi Kru"}
              </span>
              <button
                type="button"
                onClick={() => setShowFullLetter(false)}
                className="px-3 py-1 rounded-[8px] bg-white/15 hover:bg-white/25 text-white font-semibold cursor-pointer"
              >
                Tutup ✕
              </button>
            </div>

            {/* Email Client Meta Card */}
            <div className="rounded-[12px] bg-white border border-[#E5EAF2] px-4 py-3 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                  OS
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    {subject}
                  </p>
                  <p className="text-[10.5px] text-[#64748B]">
                    Oceanic Sails · no-reply@oceanicsails.id → Kepada: {previewRecipient.name}
                  </p>
                </div>
              </div>
              <span className="text-[10.5px] text-[#94A3B8]">Rab 16.42</span>
            </div>

            {/* Full Branded Email Letter */}
            <div className="rounded-[16px] bg-white border border-[#E5EAF2] overflow-hidden shadow-xl">
              <div className="bg-gradient-to-r from-[#082461] via-[#1245B5] to-[#2563EB] text-white p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <OceanicEmblem white size={32} />
                    <OceanicWordmark white width={74} height={30} />
                  </div>
                  <div className="text-right text-[10px] text-[#BFDBFE]">
                    <p className="font-bold tracking-wider uppercase">SURAT PENUGASAN</p>
                    <p>No. 045/PPN/DES/2026</p>
                  </div>
                </div>
                <h2 className="text-[22px] font-bold mt-5">Penugasan Pelayaran</h2>
                <p className="text-[12px] text-[#DBEAFE] mt-0.5">
                  {schedule.shipName} · {schedule.dateHeading}
                </p>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <p className="text-[14.5px] font-bold text-[#0F172A]">
                    Yth. {previewRecipient.name}
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">{previewRecipient.roleLine}</p>
                  <p className="text-[12px] text-[#475569] mt-2 leading-relaxed">
                    Berdasarkan jadwal {schedule.id}, Admin Pelabuhan Cilacap menugaskan Anda sebagai {previewRecipient.roleTitle} untuk pelayaran berikut. Mohon periksa detailnya, lalu beri konfirmasi sebelum batas waktu.
                  </p>
                </div>

                {/* Vessel Info Box */}
                <div className="rounded-[12px] bg-[#F8FAFC] border border-[#EDF2F7] p-4 grid grid-cols-1 sm:grid-cols-[135px_1fr] gap-4 items-center">
                  <div className="h-20 rounded-[9px] bg-[#EEF4FF] flex items-center justify-center">
                    <TrawlerBoatSvg className="w-28 h-14" />
                  </div>
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[11.5px]">
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Kapal</p>
                      <p className="font-bold text-[#0F172A]">{schedule.shipName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Nomor GT</p>
                      <p className="font-bold text-[#0F172A]">{schedule.gtNumber} · {schedule.pier}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Berangkat</p>
                      <p className="font-bold text-[#0F172A]">Rab, 16 Des 2026 · 05.00</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Perkiraan kembali</p>
                      <p className="font-bold text-[#0F172A]">Kam, 17 Des 2026 · 14.00</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Zona tangkap</p>
                      <p className="font-bold text-[#0F172A]">Zona A · Selatan Cilacap</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A3B8]">Jenis pelayaran</p>
                      <p className="font-bold text-[#0F172A]">Penangkapan</p>
                    </div>
                  </div>
                </div>

                {/* Route Map */}
                <div className="space-y-2">
                  <p className="text-[12px] font-bold text-[#0F172A]">Rute dan Zona</p>
                  <div className="h-[155px] rounded-[11px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                    <ScheduleRouteMap zoneKey={schedule.zoneKey} waypointCount={4} compact />
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[10.5px]">
                    {[
                      { t: "05.00", l: "1 · Dermaga Cilacap" },
                      { t: "06.10", l: "2 · Alur keluar" },
                      { t: "07.20", l: "3 · Titik 3" },
                      { t: "08.30", l: "4 · Titik tangkap" },
                    ].map((w) => (
                      <div key={w.t}>
                        <p className="font-bold text-[#0F172A]">{w.t}</p>
                        <p className="text-[#94A3B8]">{w.l}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-1.5">
                  <p className="text-[12px] font-bold text-[#0F172A]">
                    Yang Perlu Disiapkan
                  </p>
                  {[
                    "Bawa dokumen asli: Buku Pelaut dan Sertifikat Keahlian.",
                    "Pastikan BBM dan perbekalan siap sebelum 05.00. Cek di aplikasi.",
                    "Tekan tombol SOS selama 3 detik jika terjadi keadaan darurat.",
                    "Laporkan hasil tangkapan lewat aplikasi setelah kembali ke pelabuhan.",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-[11.5px] text-[#334155]">
                      <span className="w-4 h-4 rounded-full bg-[#1463FF] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                        ✓
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                {/* Confirm CTA Box */}
                <div className="rounded-[12px] bg-[#F8FAFC] border border-[#EDF2F7] p-4 text-center space-y-2.5">
                  <p className="text-[10.5px] text-[#64748B]">Mohon konfirmasi sebelum</p>
                  <p className="text-[14px] font-bold text-[#0F172A]">
                    {deadline} WIB
                  </p>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <span className="px-6 py-2 rounded-[8px] bg-[#1463FF] text-white text-[12px] font-semibold">
                      Terima
                    </span>
                    <span className="px-6 py-2 rounded-[8px] bg-white border border-[#DCE4F0] text-[#334155] text-[12px] font-semibold">
                      Tolak
                    </span>
                  </div>
                </div>

                {/* PDF Attachment */}
                <div className="rounded-[10px] border border-[#E5EAF2] px-3.5 py-2.5 flex items-center justify-between text-[11.5px]">
                  <div>
                    <p className="font-bold text-[#0F172A]">
                      Surat-Penugasan-{schedule.id}.pdf
                    </p>
                    <p className="text-[10px] text-[#94A3B8]">
                      PDF · 145 KB · memuat tanda tangan dan kode verifikasi
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="text-[#1463FF] font-semibold hover:underline cursor-pointer"
                  >
                    Unduh
                  </button>
                </div>

                {/* Signature + QR Verification */}
                <div className="pt-3 border-t border-[#F1F5F9] flex items-end justify-between gap-4">
                  <div className="text-[11.5px]">
                    <p className="text-[#94A3B8]">Hormat kami,</p>
                    <p className="font-bold text-[#0F172A] mt-2">Admin Sari</p>
                    <p className="text-[10.5px] text-[#64748B]">
                      Admin Pelabuhan Perikanan Cilacap
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 rounded-[8px] border border-[#CBD5E1] p-1.5 bg-white grid grid-cols-5 grid-rows-5 gap-0.5">
                      {[1,1,1,0,1, 1,0,1,1,0, 1,1,0,1,1, 0,1,1,0,1, 1,0,1,1,1].map((cell, i) => (
                        <span
                          key={i}
                          className={cell ? "bg-[#0F172A] rounded-[1px]" : "bg-transparent"}
                        />
                      ))}
                    </div>
                    <p className="text-[9px] font-bold text-[#64748B] mt-1">
                      OS-045-7F3A
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function KirimPenugasanPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Manage Pelayaran"
          activeHref="/manage-pelayaran"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat halaman kirim penugasan...
          </div>
        </AdminShell>
      }
    >
      <KirimPenugasanContent />
    </Suspense>
  );
}
